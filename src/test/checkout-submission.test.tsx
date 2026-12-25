import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelmetProvider } from "react-helmet-async";
import Checkout from "@/pages/Checkout";

const mocks = vi.hoisted(() => ({
  placeOrder: vi.fn(),
  invoke: vi.fn(),
  clear: vi.fn(),
  paused: false,
  user: { id: "checkout-test-user" },
}));

vi.mock("@/lib/order-launch", () => ({ get NEW_ORDERS_PAUSED() { return mocks.paused; } }));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: mocks.user, loading: false }) }));
vi.mock("@/contexts/CartContext", () => ({
  useCart: () => ({
    items: [{ productId: "bpc-157::5mg", name: "BPC-157 – 5mg", price: 20, quantity: 1, image: "" }],
    total: 20, clear: mocks.clear, restore: vi.fn(), updateQty: vi.fn(), removeItem: vi.fn(),
  }),
}));
vi.mock("@/components/CartReminderConsent", () => ({ default: () => null }));
vi.mock("@/data/products", () => ({ products: [] }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: mocks.placeOrder,
    from: (table: string) => {
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: {
        points: 0, full_name: "Test Shopper", address_line1: "123 Test Street",
        city: "Austin", state: "TX", postal_code: "78701", country: "United States",
      } }) }) }) };
    },
    functions: { invoke: mocks.invoke },
  },
}));

function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

async function checkoutForm() {
  render(<HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter><Checkout /></MemoryRouter></QueryClientProvider></HelmetProvider>);
  await waitFor(() => expect(screen.getByDisplayValue("Test Shopper")).toBeInTheDocument());
  fireEvent.click(screen.getByRole("checkbox"));
  const form = screen.getByRole("button", { name: "Place Order" }).closest("form");
  if (!form) throw new Error("Checkout form not found");
  return form;
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.clearAllMocks();
  mocks.paused = false;
  mocks.placeOrder.mockResolvedValue({ data: { id: "test-order", points_earned: 400 }, error: null });
  mocks.invoke.mockResolvedValue({ error: null });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("checkout submission protection", () => {
  it("triggers one order receipt after saving without waiting for email delivery", async () => {
    const email = deferred<{ error: null }>();
    mocks.invoke.mockImplementation((name: string) => name === "send-order-confirmation-email" ? email.promise : Promise.resolve({ error: null }));
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.clear).toHaveBeenCalledTimes(1));
    expect(mocks.invoke.mock.calls.filter(([name]) => name === "send-order-confirmation-email")).toEqual([["send-order-confirmation-email", { body: { orderId: "test-order" } }]]);
    expect(screen.queryByRole("button", { name: "Place Order" })).not.toBeInTheDocument();
    await act(async () => { email.resolve({ error: null }); });
  });
  it("creates only one order when the form is submitted repeatedly before saving finishes", async () => {
    const saving = deferred<{ data: { id: string; points_earned: number }; error: null }>();
    mocks.placeOrder.mockReturnValue(saving.promise);
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.placeOrder).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Placing order..." })).toBeDisabled();
    fireEvent.submit(form);
    expect(mocks.placeOrder).toHaveBeenCalledTimes(1);
    await act(async () => { saving.resolve({ data: { id: "test-order", points_earned: 400 }, error: null }); });
    expect(mocks.clear).toHaveBeenCalledTimes(1);
  });

  it("completes checkout without waiting for the cart-reminder service", async () => {
    const marketing = deferred<{ error: null }>();
    mocks.invoke.mockImplementation((name: string) => name === "marketing-cart" ? marketing.promise : Promise.resolve({ error: null }));
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("marketing-cart", { body: { action: "completed", orderId: "test-order" } }));
    expect(mocks.clear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Place Order" })).not.toBeInTheDocument();
    expect(mocks.placeOrder).toHaveBeenCalledTimes(1);
    await act(async () => { marketing.resolve({ error: null }); });
  });

  it("allows retry after an order save error", async () => {
    mocks.placeOrder.mockResolvedValueOnce({ data: null, error: { message: "Save failed" } });
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole("button", { name: "Place Order" })).toBeEnabled());
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.clear).toHaveBeenCalledTimes(1));
    expect(mocks.placeOrder).toHaveBeenCalledTimes(2);
  });

  it("keeps the cart intact when live stock rejects the requested quantity", async () => {
    mocks.placeOrder.mockResolvedValueOnce({ data: null, error: { message: "Stock changed: BPC-157 is unavailable" } });
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole("button", { name: "Place Order" })).toBeEnabled());
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(mocks.placeOrder).toHaveBeenCalledWith("place_checked_order", expect.objectContaining({ item_data: [{ product_id: "bpc-157::5mg", product_name: "BPC-157 – 5mg", unit_price: 20, quantity: 1 }] }));
  });
});

describe("launch order pause", () => {
  it("blocks forced submissions without clearing carts or sending notifications", async () => {
    mocks.paused = true;
    render(<HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter><Checkout /></MemoryRouter></QueryClientProvider></HelmetProvider>);
    await waitFor(() => expect(screen.getByDisplayValue("Test Shopper")).toBeInTheDocument());
    const button = screen.getByRole("button", { name: "Orders temporarily paused" });
    expect(button).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.submit(button.closest("form")!);
    expect(mocks.placeOrder).not.toHaveBeenCalled();
    expect(mocks.clear).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
});
