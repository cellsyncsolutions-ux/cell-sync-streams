import { describe, expect, it } from "vitest";
import { canTrackCart, marketingMetric } from "../../supabase/functions/_shared/marketing-rules";

describe("separate abandoned-cart marketing", () => {
  it("does not track a cart without marketing consent", () => {
    expect(canTrackCart(false, 2)).toBe(false);
    expect(canTrackCart(true, 2)).toBe(true);
  });
  it("does not start a reminder for an empty cart", () => {
    expect(canTrackCart(true, 0)).toBe(false);
  });
  it("uses distinct checkout, order and cart-clear events for suppression", () => {
    expect(marketingMetric("checkout")).toBe("CSS Checkout Started");
    expect(marketingMetric("completed")).toBe("CSS Order Placed");
    expect(marketingMetric("cleared")).toBe("CSS Cart Cleared");
  });
});