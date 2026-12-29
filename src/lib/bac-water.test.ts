import { describe, expect, it } from "vitest";
import { cartTotal, chargeLines, isWaterAddOnLine, normalizeWater, normalizeWaterProductId, resolveWater } from "./bac-water";
import { distinctProducts } from "./bundle";

const l = (productId: string, price: number, quantity = 1, water?: "3ml" | "10ml") => ({ productId, name: productId, price, quantity, water });

describe("BAC Water with peptides", () => {
  it("the 3ml is free with every single peptide vial", () => {
    const items = [l("bpc-157::5mg", 20, 3, "3ml")];
    expect(cartTotal(items)).toBe(60);
    expect(chargeLines(items)[1]).toMatchObject({ productId: "bac-water::3ml", price: 0, quantity: 3 });
  });
  it("the 10ml adds $5.50 per peptide vial", () => {
    expect(cartTotal([l("bpc-157::5mg", 20, 2, "10ml")])).toBe(51);
  });
  it("bought on its own it costs $5 (3ml) and $10 (10ml), with no extra water", () => {
    const items = [l("bac-water::3ml", 5), l("bac-water::10ml", 10)];
    expect(cartTotal(items)).toBe(15);
    expect(chargeLines(items)).toHaveLength(2);
  });
  it("defaults to the free 3ml, and to none when the pick is out of stock", () => {
    expect(resolveWater(undefined, () => true)).toBe("3ml");
    expect(resolveWater("10ml", (s) => s === "3ml")).toBeUndefined();
    expect(resolveWater("none", () => true)).toBeUndefined();
  });
  it("never counts toward the 4 different products of the bundle deal", () => {
    const items = [l("a::5mg", 20, 1, "3ml"), l("b::5mg", 20, 1, "3ml"), l("c::5mg", 20, 1, "10ml"), l("bac-water::3ml", 5)];
    expect(distinctProducts(chargeLines(items))).toBe(3);
  });
  it("tells included water apart from water bought on its own on a past order", () => {
    expect(isWaterAddOnLine("bac-water::3ml", 0)).toBe(true);
    expect(isWaterAddOnLine("bac-water::10ml", 5.5)).toBe(true);
    expect(isWaterAddOnLine("bac-water::3ml", 5)).toBe(false);
    expect(isWaterAddOnLine("bpc-157::5mg", 0)).toBe(false);
  });
  it("carries a saved 7ml choice forward as 10ml", () => {
    expect(normalizeWater("7ml")).toBe("10ml");
    expect(normalizeWaterProductId("bac-water::7ml")).toBe("bac-water::10ml");
    expect(isWaterAddOnLine("bac-water::7ml", 5.5)).toBe(true);
  });
});
