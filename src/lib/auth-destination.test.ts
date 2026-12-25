import { describe, expect, it } from "vitest";
import { authDestination } from "./auth-destination";

describe("customer sign-in destination", () => {
  it("returns to checkout with rewards and cart recovery parameters intact", () => {
    expect(authDestination("/checkout?points=1000&recover=1")).toBe("/checkout?points=1000&recover=1");
  });
  it("keeps normal account navigation when no return was requested", () => {
    expect(authDestination(null)).toBe("/account");
  });
  it("rejects external and malformed redirects", () => {
    for (const value of ["https://example.com", "//example.com", "/\\example.com", "/checkout\n", "/%2f%2fexample.com", "/auth", "/admin"]) {
      expect(authDestination(value)).toBe("/account");
    }
  });
});
describe("affiliate sign-in return", () => {
  it("returns affiliates to their dashboard after sign-in", () => {
    expect(authDestination("/affiliate")).toBe("/affiliate");
  });
});
