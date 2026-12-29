import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Product } from "@/data/products";
import { cartTotal, isBacWater, lineId, normalizeWater, normalizeWaterProductId, type WaterSize } from "@/lib/bac-water";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  /** BAC Water that comes with each unit of this line. */
  water?: WaterSize;
};

type CartCtx = {
  items: CartItem[];
  addItem: (p: Product, variant?: { label: string; price: number }, water?: WaterSize) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  restore: (items: CartItem[]) => void;
  total: number;
  count: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "css_cart_v1";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.flatMap((item) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return [];
        const productId = normalizeWaterProductId(item.productId);
        const { water: savedWater, ...rest } = item;
        const water = normalizeWater(savedWater);
        return [{
          ...rest,
          productId,
          name: productId !== item.productId && typeof item.name === "string" ? item.name.replace("7ml", "10ml") : item.name,
          ...(water ? { water } : {}),
        }];
      });
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (p: Product, variant?: { label: string; price: number }, water?: WaterSize) =>
    setItems((prev) => {
      const id = variant ? `${p.id}::${variant.label}` : p.id;
      const name = variant ? `${p.name} – ${variant.label}` : p.name;
      const price = variant ? variant.price : p.price;
      const line: CartItem = { productId: id, name, price, image: p.image, quantity: 1, ...(water && !isBacWater(id) ? { water } : {}) };
      const key = lineId(line);
      if (prev.some((i) => lineId(i) === key)) return prev.map((i) => (lineId(i) === key ? { ...i, quantity: i.quantity + 1 } : i));
      return [...prev, line];
    });

  const removeItem = (id: string) => setItems((prev) => prev.filter((i) => lineId(i) !== id));
  const updateQty = (id: string, qty: number) =>
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => lineId(i) !== id) : prev.map((i) => (lineId(i) === id ? { ...i, quantity: qty } : i))
    );
  const clear = () => setItems([]);
  const restore = (next: CartItem[]) => setItems(next);

  const total = cartTotal(items);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return <Ctx.Provider value={{ items, addItem, removeItem, updateQty, clear, restore, total, count }}>{children}</Ctx.Provider>;
};

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};