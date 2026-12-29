/** Bundle deal: a cart with at least BUNDLE_MIN different products gets BUNDLE_PERCENT off merchandise. */
import { isBacWater } from "./bac-water";

export const BUNDLE_MIN = 4;
export const BUNDLE_PERCENT = 15;

type Line = { productId: string; price: number; quantity: number };

/** Different products in the cart; sizes of the same product count once, and BAC Water never counts. */
export const distinctProducts = (items: Line[]) => new Set(items.filter((i) => i.quantity > 0 && !isBacWater(i.productId)).map((i) => i.productId.split("::")[0])).size;

export const bundleQualifies = (items: Line[]) => distinctProducts(items) >= BUNDLE_MIN;

export const bundleDiscount = (items: Line[]) => {
  if (!bundleQualifies(items)) return 0;
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return Math.round(subtotal * BUNDLE_PERCENT) / 100;
};

/** Bundle and coupon don't stack: the larger saving applies. */
export const bestDeal = (items: Line[], couponPercent: number | null) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const bundle = bundleDiscount(items);
  const coupon = couponPercent ? Math.round(subtotal * couponPercent) / 100 : 0;
  return bundle > coupon ? { kind: "bundle" as const, amount: bundle } : coupon > 0 ? { kind: "coupon" as const, amount: coupon } : { kind: "none" as const, amount: 0 };
};
