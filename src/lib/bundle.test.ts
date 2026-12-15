import { describe, it, expect } from "vitest";
import { bundleDiscount, bestDeal, distinctProducts } from "./bundle";

const l = (id: string, price: number, quantity = 1) => ({ productId: id, price, quantity });

describe("bundle: any 4 products, 15% off", () => {
  it("3 products get no bundle discount", () => expect(bundleDiscount([l("a::5mg", 20), l("b::5mg", 20), l("c::5mg", 20)])).toBe(0));
  it("4 different products get 15% off", () => expect(bundleDiscount([l("a::5mg", 25), l("b::5mg", 25), l("c::5mg", 25), l("d::5mg", 25)])).toBe(15));
  it("two sizes of one product count once", () => expect(distinctProducts([l("a::5mg", 20), l("a::10mg", 30), l("b::5mg", 20), l("c::5mg", 20)])).toBe(3));
  it("larger saving wins over a coupon", () => {
    const items = [l("a", 25), l("b", 25), l("c", 25), l("d", 25)];
    expect(bestDeal(items, 10)).toEqual({ kind: "bundle", amount: 15 });
    expect(bestDeal(items, 20)).toEqual({ kind: "coupon", amount: 20 });
  });
});
