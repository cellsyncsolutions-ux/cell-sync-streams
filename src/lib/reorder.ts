import type { Product } from "@/data/products";

export type ReorderLine = { product: Product; variant?: { label: string; price: number }; quantity: number };

/**
 * Turns a past order's lines into cart lines at today's catalog prices.
 * Saved lines are "<product>::<size>"; anything no longer sold, priced or in stock is skipped.
 * `unitsLeft` says how many more of a size the cart can take; quantities above it are lowered.
 */
export function reorderLines(
  orderItems: { product_id: string; quantity: number }[],
  catalog: Product[],
  unitsLeft: (productId: string, variantLabel: string) => number = () => Infinity,
): { lines: ReorderLine[]; skipped: number; lowered: number } {
  const lines: ReorderLine[] = [];
  let skipped = 0;
  let lowered = 0;
  const taken = new Map<string, number>();
  // Units this order may still add for a size, counting earlier lines of the same size.
  const room = (productId: string, label: string, wanted: number) => {
    const key = `${productId}::${label}`;
    const left = Math.max(0, Math.floor(unitsLeft(productId, label)) - (taken.get(key) ?? 0));
    const give = Math.min(wanted, left);
    taken.set(key, (taken.get(key) ?? 0) + give);
    return give;
  };
  for (const item of orderItems) {
    const [productId, label = ""] = String(item.product_id ?? "").split("::");
    const product = catalog.find((p) => p.id === productId);
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    if (!product) { skipped++; continue; }
    if (product.variants?.length) {
      const variant = product.variants.find((v) => v.label === label);
      if (!variant || variant.outOfStock || !(variant.price > 0)) { skipped++; continue; }
      const give = room(productId, label, quantity);
      if (!give) { skipped++; continue; }
      if (give < quantity) lowered++;
      lines.push({ product, variant: { label: variant.label, price: variant.price }, quantity: give });
    } else {
      if (!(product.price > 0)) { skipped++; continue; }
      const give = room(productId, "", quantity);
      if (!give) { skipped++; continue; }
      if (give < quantity) lowered++;
      lines.push({ product, quantity: give });
    }
  }
  return { lines, skipped, lowered };
}
