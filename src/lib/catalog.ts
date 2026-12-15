import type { Product } from "@/data/products";

/** Total milligrams in a size label such as "10mg" or "5mg/5mg"; null when it has no mg amount. */
export const labelMg = (label: string): number | null => {
  const parts = [...label.matchAll(/(\d+(?:\.\d+)?)\s*mg/gi)].map((m) => Number(m[1]));
  if (!parts.length) return null;
  const total = parts.reduce((a, b) => a + b, 0);
  return total > 0 ? total : null;
};

/** Price per mg for one size, or null when it cannot be computed. */
export const pricePerMg = (label: string, price: number): number | null => {
  const mg = labelMg(label);
  if (!mg || price <= 0) return null;
  return price / mg;
};

/** Best (lowest) price per mg across a product's sellable sizes. */
export const bestPricePerMg = (p: Product): number | null => {
  const vals = (p.variants ?? [])
    .filter((v) => !v.outOfStock)
    .map((v) => pricePerMg(v.label, v.price))
    .filter((n): n is number => n !== null);
  return vals.length ? Math.min(...vals) : null;
};

/** Lowest sellable price, falling back to the base price. */
export const lowestPrice = (p: Product): number => {
  const prices = (p.variants ?? []).filter((v) => !v.outOfStock).map((v) => v.price);
  return prices.length ? Math.min(...prices) : p.price;
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Matches a search query against a product's name, category and sizes, ignoring spaces and dashes. */
export const matchesQuery = (p: Product, q: string): boolean => {
  const n = norm(q);
  if (!n) return true;
  return [p.name, p.category, ...(p.variants ?? []).map((v) => v.label)].some((f) => norm(f).includes(n));
};

export const formatPerMg = (n: number) => `$${n < 1 ? n.toFixed(2) : n.toFixed(2).replace(/\.00$/, "")}/mg`;
