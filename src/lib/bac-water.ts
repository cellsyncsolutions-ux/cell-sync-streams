/**
 * BAC Water rules: one vial comes with every peptide vial added to the cart.
 * The 3ml is free, the 10ml is an upcharge; bought on its own it sells at its catalog price.
 */
export const BAC_WATER_ID = "bac-water";
export type WaterSize = "3ml" | "10ml";
export type WaterChoice = WaterSize | "none";
export const WATER_SIZES: WaterSize[] = ["3ml", "10ml"];
export const WATER_ADDON_PRICE: Record<WaterSize, number> = { "3ml": 0, "10ml": 5.5 };

type Line = { productId: string; name: string; price: number; quantity: number; water?: WaterSize };

export const isBacWater = (productId: string) => productId.split("::")[0] === BAC_WATER_ID;
export const isWaterSize = (v: unknown): v is WaterSize => v === "3ml" || v === "10ml";

/** Saved carts from before the size correction may still say 7ml. */
export const normalizeWater = (v: unknown): WaterSize | undefined => {
  if (v === "7ml") return "10ml";
  return isWaterSize(v) ? v : undefined;
};

export const normalizeWaterProductId = (productId: string) =>
  productId === `${BAC_WATER_ID}::7ml` ? `${BAC_WATER_ID}::10ml` : productId;

/** Cart lines are told apart by product, size and the water that comes with them. */
export const lineId = (i: { productId: string; water?: WaterSize }) => (i.water ? `${i.productId}+${i.water}` : i.productId);

/** What one unit of a cart line costs, water upcharge included. */
export const unitPrice = (i: { price: number; water?: WaterSize }) => i.price + (i.water ? WATER_ADDON_PRICE[i.water] : 0);

/** The water a peptide is added with: the shopper's pick (the free 3ml unless they chose otherwise) when it is in stock, else none. */
export const resolveWater = (choice: WaterChoice | undefined, inStock: (s: WaterSize) => boolean): WaterSize | undefined => {
  const pick = choice ?? "3ml";
  return pick !== "none" && inStock(pick) ? pick : undefined;
};

/** A saved order line that was the water included with a peptide, not water bought on its own. */
export const isWaterAddOnLine = (productId: string, paid: number) => {
  const size = normalizeWater(productId.split("::")[1]);
  return isBacWater(productId) && size !== undefined && Number(paid) === WATER_ADDON_PRICE[size];
};

/** Every line an order is charged and packed for: the cart lines plus one water line per included size. */
export const chargeLines = (items: Line[]) => {
  const out = items.map(({ productId, name, price, quantity }) => ({ productId, name, price, quantity }));
  for (const size of WATER_SIZES) {
    const quantity = items.filter((i) => i.water === size && !isBacWater(i.productId)).reduce((s, i) => s + i.quantity, 0);
    if (quantity > 0) out.push({
      productId: `${BAC_WATER_ID}::${size}`,
      name: `BAC Water – ${size} (${size === "3ml" ? "free with peptide" : "add-on"})`,
      price: WATER_ADDON_PRICE[size],
      quantity,
    });
  }
  return out;
};

export const cartTotal = (items: Line[]) => chargeLines(items).reduce((s, i) => s + i.price * i.quantity, 0);
