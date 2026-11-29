import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Checkout from "@/pages/Checkout";

const mocks = vi.hoisted(() => ({
  insertOrder: vi.fn(),
  insertItems: vi.fn(),
  invoke: vi.fn(),
  clear: vi.fn(),
  user: { id: "checkout-test-user" },
}));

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
    from: (table: string) => {
      if (table === "orders") return { insert: mocks.insertOrder };
      if (table === "order_items") return { insert: mocks.insertItems };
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
  render(<MemoryRouter><Checkout /></MemoryRouter>);
  await waitFor(() => expect(screen.getByDisplayValue("Test Shopper")).toBeInTheDocument());
  fireEvent.click(screen.getByRole("checkbox"));
  const form = screen.getByRole("button", { name: "Place Order" }).closest("form");
  if (!form) throw new Error("Checkout form not found");
  return form;
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.clearAllMocks();
  mocks.insertOrder.mockReturnValue({ select: () => ({ single: async () => ({ data: { id: "test-order", points_earned: 400 }, error: null }) }) });
  mocks.insertItems.mockResolvedValue({ error: null });
  mocks.invoke.mockResolvedValue({ error: null });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("checkout submission protection", () => {
  it("creates only one order when the form is submitted repeatedly before saving finishes", async () => {
    const saving = deferred<{ error: null }>();
    mocks.insertItems.mockReturnValue(saving.promise);
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.insertItems).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Placing order..." })).toBeDisabled();
    fireEvent.submit(form);
    expect(mocks.insertOrder).toHaveBeenCalledTimes(1);
    await act(async () => { saving.resolve({ error: null }); });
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
    expect(mocks.insertOrder).toHaveBeenCalledTimes(1);
    await act(async () => { marketing.resolve({ error: null }); });
  });

  it("allows retry after an order save error", async () => {
    mocks.insertOrder.mockReturnValueOnce({ select: () => ({ single: async () => ({ data: null, error: { message: "Save failed" } }) }) });
    const form = await checkoutForm();
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole("button", { name: "Place Order" })).toBeEnabled());
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.clear).toHaveBeenCalledTimes(1));
    expect(mocks.insertOrder).toHaveBeenCalledTimes(2);
  });
});