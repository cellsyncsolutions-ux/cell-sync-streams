import type { Product } from "@/data/products";

export type ReorderLine = { product: Product; variant?: { label: string; price: number }; quantity: number };

/**
 * Turns a past order's lines into cart lines at today's catalog prices.
 * Saved lines are "<product>::<size>"; anything no longer sold, priced or in stock is skipped.
 */
export function reorderLines(
  orderItems: { product_id: string; quantity: number }[],
  catalog: Product[],
  inStock: (productId: string, variantLabel: string) => boolean = () => true,
): { lines: ReorderLine[]; skipped: number } {
  const lines: ReorderLine[] = [];
  let skipped = 0;
  for (const item of orderItems) {
    const [productId, label = ""] = String(item.product_id ?? "").split("::");
    const product = catalog.find((p) => p.id === productId);
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    if (!product) { skipped++; continue; }
    if (product.variants?.length) {
      const variant = product.variants.find((v) => v.label === label);
      if (!variant || variant.outOfStock || !(variant.price > 0) || !inStock(productId, label)) { skipped++; continue; }
      lines.push({ product, variant: { label: variant.label, price: variant.price }, quantity });
    } else {
      if (!(product.price > 0) || !inStock(productId, "")) { skipped++; continue; }
      lines.push({ product, quantity });
    }
  }
  return { lines, skipped };
}
