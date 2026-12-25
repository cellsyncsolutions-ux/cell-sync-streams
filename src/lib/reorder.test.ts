import { describe, expect, it } from "vitest";
import { reorderLines } from "./reorder";
import type { Product } from "@/data/products";

const catalog: Product[] = [
  { id: "a", name: "A", category: "Peptides", price: 20, image: "", variants: [{ label: "5mg", price: 22 }, { label: "10mg", price: 40, outOfStock: true }] },
  { id: "b", name: "B", category: "Blends", price: 30, image: "" },
];

describe("reordering a past order", () => {
  it("uses today's price, not the price that was paid", () => {
    const { lines, skipped } = reorderLines([{ product_id: "a::5mg", quantity: 2 }], catalog);
    expect(skipped).toBe(0);
    expect(lines).toEqual([{ product: catalog[0], variant: { label: "5mg", price: 22 }, quantity: 2 }]);
  });
  it("skips sizes that are out of stock, gone from the catalog, or unavailable in inventory", () => {
    const { lines, skipped } = reorderLines(
      [{ product_id: "a::10mg", quantity: 1 }, { product_id: "gone::5mg", quantity: 1 }, { product_id: "a::50mg", quantity: 1 }, { product_id: "b", quantity: 1 }],
      catalog,
      (id) => id !== "b",
    );
    expect(lines).toEqual([]);
    expect(skipped).toBe(4);
  });
  it("keeps products without sizes", () => {
    expect(reorderLines([{ product_id: "b", quantity: 3 }], catalog).lines).toEqual([{ product: catalog[1], quantity: 3 }]);
  });
});
