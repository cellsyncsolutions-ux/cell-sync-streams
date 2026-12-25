import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HelmetProvider } from "react-helmet-async";
import Auth from "@/pages/Auth";

const mocks = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signInWithPassword: mocks.signIn, signUp: mocks.signUp } } }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

function Destination() {
  const location = useLocation();
  return <p>{location.pathname}{location.search}</p>;
}
function openAuth() {
  render(<HelmetProvider><MemoryRouter initialEntries={["/auth?redirect=%2Fcheckout%3Fpoints%3D1000%26recover%3D1"]}>
    <Routes><Route path="/auth" element={<Auth />} /><Route path="*" element={<Destination />} /></Routes>
  </MemoryRouter></HelmetProvider>);
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.signIn.mockResolvedValue({ error: null });
  mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
});
afterEach(cleanup);

describe("account return flow", () => {
  it("returns successful sign-in to the original checkout and preserves its parameters", async () => {
    openAuth();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    await waitFor(() => expect(screen.getByText("/checkout?points=1000&recover=1")).toBeInTheDocument());
  });
  it("keeps confirmation-required signups on the sign-in page instead of bouncing to a protected page", async () => {
    openAuth();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Create Account" }), { button: 0, ctrlKey: false });
    fireEvent.change(screen.getByLabelText("Full Name"), { target: { value: "Test Shopper" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Check your email to confirm your account"));
    expect(screen.getByRole("tab", { name: "Sign In" })).toBeInTheDocument();
    expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({ options: expect.objectContaining({
      emailRedirectTo: `${window.location.origin}/auth?redirect=%2Fcheckout%3Fpoints%3D1000%26recover%3D1`,
    }) }));
  });
});