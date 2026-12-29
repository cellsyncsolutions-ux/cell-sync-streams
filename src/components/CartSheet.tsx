import { bundleDiscount, distinctProducts, BUNDLE_MIN, BUNDLE_PERCENT } from "@/lib/bundle";
import { useCustomerText } from "@/i18n/customerText";
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { Trash2 } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { chargeLines, lineId, unitPrice, WATER_ADDON_PRICE } from "@/lib/bac-water";

const BundleNote = ({ items, es }: { items: { productId: string; price: number; quantity: number }[]; es: boolean }) => {
  const n = distinctProducts(items);
  const off = bundleDiscount(items);
  return (
    <p className="w-full rounded-md bg-secondary px-3 py-2 text-sm">
      {off > 0
        ? es ? `¡Oferta de paquete! ${BUNDLE_PERCENT}% de descuento (−$${off.toFixed(2)}) al pagar.` : `Bundle deal unlocked: ${BUNDLE_PERCENT}% off (−$${off.toFixed(2)}) at checkout.`
        : es ? `Agrega ${BUNDLE_MIN - n} producto(s) diferente(s) más para ${BUNDLE_PERCENT}% de descuento.` : `Add ${BUNDLE_MIN - n} more different product(s) to get ${BUNDLE_PERCENT}% off.`}
    </p>
  );
};

const CartSheet = ({ children }: { children: ReactNode }) => {
  const { items, total, updateQty, removeItem } = useCart();
  const { text: c, tx, es } = useCustomerText();

  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{c("Your Cart")}</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {items.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">{c("Your cart is empty")}</p>
          ) : (
            <ul className="space-y-4">
              {items.map((i) => (
                <li key={lineId(i)} className="flex gap-3">
                  <img src={i.image} alt={i.name} className="h-16 w-16 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{i.name}</p>
                    {i.water && <p className="text-xs text-muted-foreground">+ BAC Water {i.water} ({WATER_ADDON_PRICE[i.water] > 0 ? `+$${WATER_ADDON_PRICE[i.water].toFixed(2)}` : tx("free", "gratis")})</p>}
                    <p className="text-sm text-primary font-bold">${unitPrice(i).toFixed(2)}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <button aria-label={tx(`Decrease ${i.name} quantity`, `Disminuir cantidad de ${i.name}`)} onClick={() => updateQty(lineId(i), i.quantity - 1)} className="h-11 w-11 shrink-0 rounded border border-border text-sm">-</button>
                      <span className="text-sm w-6 text-center">{i.quantity}</span>
                      <button aria-label={tx(`Increase ${i.name} quantity`, `Aumentar cantidad de ${i.name}`)} onClick={() => updateQty(lineId(i), i.quantity + 1)} className="h-11 w-11 shrink-0 rounded border border-border text-sm">+</button>
                      <button aria-label={tx(`Remove ${i.name}`, `Eliminar ${i.name}`)} onClick={() => removeItem(lineId(i))} className="h-11 w-11 shrink-0 grid place-items-center ml-auto text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="flex-col gap-3 sm:flex-col">
            <div className="w-full">
              <p className="text-sm mb-2">
                {total >= FREE_SHIPPING_THRESHOLD
                  ? es ? "¡Tienes envío gratis Ground Advantage!" : "You've unlocked free Ground Advantage shipping!"
                  : es
                    ? `Te faltan $${(FREE_SHIPPING_THRESHOLD - total).toFixed(2)} para el envío gratis`
                    : `You're $${(FREE_SHIPPING_THRESHOLD - total).toFixed(2)} away from free shipping`}
              </p>
              <div className="h-2 w-full rounded-full bg-secondary overflow-hidden" role="progressbar" aria-label={c("Free shipping progress")} aria-valuemin={0} aria-valuemax={FREE_SHIPPING_THRESHOLD} aria-valuenow={Math.min(total, FREE_SHIPPING_THRESHOLD)}>
                <div className="h-full bg-primary transition-all" style={{ width: `${Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
              </div>
            </div>
            <BundleNote items={chargeLines(items)} es={es} />
            <div className="flex justify-between font-extrabold text-lg w-full">
              <span>{c("Total")}</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <SheetClose asChild>
              <Button asChild variant="hero" className="w-full">
                <Link to="/checkout">{c("Checkout")}</Link>
              </Button>
            </SheetClose>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartSheet;