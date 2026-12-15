import { describe, it, expect } from "vitest";
import { labelMg, pricePerMg, matchesQuery, bestPricePerMg } from "./catalog";
import { products } from "@/data/products";

describe("catalog helpers", () => {
  it("adds both amounts in blend sizes", () => expect(labelMg("5mg/5mg")).toBe(10));
  it("computes price per mg", () => expect(pricePerMg("10mg", 30)).toBe(3));
  it("ignores unpriced sizes", () => expect(pricePerMg("300mg", 0)).toBeNull());
  it("skips out-of-stock sizes for best value", () => {
    const tb = products.find((p) => p.id === "tb-500")!;
    expect(bestPricePerMg(tb)).toBe(5); // 5mg $25; 10mg is out of stock
  });
  it("search ignores dashes and spaces", () => {
    const bpc = products.find((p) => p.id === "bpc-157")!;
    expect(matchesQuery(bpc, "bpc157")).toBe(true);
    expect(matchesQuery(bpc, "selank")).toBe(false);
  });
});
