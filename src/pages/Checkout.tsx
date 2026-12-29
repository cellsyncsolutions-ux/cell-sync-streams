import { Helmet } from "react-helmet-async";
import { clearReferralCode, readReferralCode } from "@/lib/referral";
import { NEW_ORDERS_PAUSED } from "@/lib/order-launch";
import { useCustomerText } from "@/i18n/customerText";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import logo from "@/assets/logo-mark.png";
import { Trash2, Award, Star, Ticket, Truck } from "lucide-react";
import { getShippingQuotes, FREE_SHIPPING_THRESHOLD, type ShippingMethodId } from "@/lib/shipping";
import CartReminderConsent from "@/components/CartReminderConsent";
import RewardsHelper from "@/components/RewardsHelper";
import { products } from "@/data/products";
import { bestDeal, BUNDLE_MIN, BUNDLE_PERCENT, distinctProducts } from "@/lib/bundle";
import type { CartItem } from "@/contexts/CartContext";
import { chargeLines, isBacWater, lineId, normalizeWater, normalizeWaterProductId, unitPrice, WATER_ADDON_PRICE } from "@/lib/bac-water";


const POINTS_PER_DOLLAR = 100; // 100 pts = $1

const Checkout = () => {
  const { user, loading } = useAuth();
  const { text: c, tx, es } = useCustomerText();
  const { items, total, updateQty, removeItem, clear, restore } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const orderInFlight = useRef(false);
  const [availablePoints, setAvailablePoints] = useState(0);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>("ground");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [coupon, setCoupon] = useState<{ id: string; code: string; discount_percent: number; affiliate_id: string | null } | null>(null);
  const [shipping, setShipping] = useState({
    name: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "United States",
  });

  useEffect(() => {
    if (!user || searchParams.get("recover") !== "1") return;
    let active = true;
    supabase.from("marketing_carts").select("cart_items").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (!active || !Array.isArray(data?.cart_items)) return;
      const recovered: CartItem[] = [];
      for (const raw of data.cart_items) {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
        if (typeof raw.productId !== "string" || typeof raw.quantity !== "number") continue;
        const productId = normalizeWaterProductId(raw.productId);
        const [id, variantLabel] = productId.split("::");
        const product = products.find((p) => p.id === id);
        if (!product) continue;
        const variant = product.variants?.find((v) => v.label === variantLabel);
        if (variantLabel && !variant) continue;
        const water = normalizeWater(raw.water);
        recovered.push({ productId, name: variant ? `${product.name} – ${variant.label}` : product.name,
          price: variant?.price ?? product.price, image: product.image, quantity: Math.max(1, Math.min(999, Math.floor(raw.quantity))),
          ...(water && !isBacWater(id) ? { water } : {}) });
      }
      if (recovered.length) restore(recovered);
    });
    return () => { active = false; };
  }, [user, searchParams]);

  useEffect(() => {
    if (!loading && !user) navigate(`/auth?redirect=${encodeURIComponent(`/checkout${window.location.search}`)}`, { replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setAvailablePoints(data.points || 0);
        // Rewards page can pre-select a redemption amount via ?points=
        const requested = parseInt(searchParams.get("points") || "0", 10);
        if (requested > 0) setPointsToRedeem(Math.min(requested, data.points || 0));
        setShipping({
          name: data.full_name || "",
          address_line1: data.address_line1 || "",
          address_line2: data.address_line2 || "",
          city: data.city || "",
          state: data.state || "",
          postal_code: data.postal_code || "",
          // We only ship domestically; any stored non-US country is normalized
          // so the country selector and shipping quotes stay usable.
          country: "United States",
        });
      }
    });
  }, [user]);

  // Cap redemption to balance and to the order subtotal
  const subtotal = total;
  // Cart lines plus the BAC Water that comes with them: what the order is charged and packed for.
  const lines = chargeLines(items);
  const deal = bestDeal(lines, coupon ? coupon.discount_percent : null);
  const couponUsed = deal.kind === "coupon" ? coupon : null;
  const couponDiscount = deal.amount;
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const maxRedeemableByCart = Math.floor(afterCoupon * POINTS_PER_DOLLAR);
  const maxRedeemable = Math.min(availablePoints, maxRedeemableByCart);
  const safePoints = Math.max(0, Math.min(pointsToRedeem, maxRedeemable));
  const pointsDiscount = safePoints / POINTS_PER_DOLLAR;
  const discount = couponDiscount + pointsDiscount;
  const merchandiseTotal = Math.max(0, subtotal - discount);

  // USPS shipping calculated from the destination ZIP (rate sheet: Aug 2026 USPS rates)
  const isDomestic = /^(|u\.?\s?s\.?|u\.?\s?s\.?a\.?|usa|america|united states.*)$/i.test(shipping.country.trim());
  const quotes = isDomestic ? getShippingQuotes(shipping.postal_code, merchandiseTotal) : [];
  const selectedQuote = quotes.find((q) => q.id === shippingMethod) ?? quotes[0] ?? null;
  const shippingCost = selectedQuote ? selectedQuote.price : 0;
  const finalTotal = merchandiseTotal + shippingCost;


  const applyMax = () => setPointsToRedeem(maxRedeemable);
  const clearRedeem = () => setPointsToRedeem(0);

  // The server decides whether a code can be used by this shopper; it never returns who earns from it.
  const applyCoupon = async (fromLink?: string) => {
    const code = (fromLink ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCheckingCoupon(true);
    const { data, error } = await supabase.rpc("check_my_coupon", { _code: code });
    setCheckingCoupon(false);
    const result = data as { ok?: boolean; reason?: string; code?: string; discount_percent?: number; own_code?: boolean } | null;
    if (error || !result?.ok || !result.code) {
      if (fromLink) clearReferralCode();
      toast.error(
        result?.reason === "limit" ? c("This coupon has reached its usage limit")
          : result?.reason === "first_order_only" ? tx("This coupon is for first orders only", "Este cupón es solo para el primer pedido")
          : c("Invalid or expired coupon code"),
      );
      return;
    }
    const percent = Number(result.discount_percent);
    setCoupon({ id: result.code, code: result.code, discount_percent: percent, affiliate_id: null });
    setCouponInput(result.code);
    setPointsToRedeem(0);
    toast.success(tx(`Coupon ${result.code} applied — ${percent}% off`, `Cupón ${result.code} aplicado: ${percent}% de descuento`));
    if (result.own_code) toast.info(tx("This is your own affiliate code: you get the discount, but no commission on your own order.", "Este es tu propio código de afiliado: recibes el descuento, pero no comisión por tu propio pedido."));
  };

  // A code remembered from an affiliate's share link is applied once, automatically.
  const linkCodeTried = useRef(false);
  useEffect(() => {
    if (!user || linkCodeTried.current) return;
    const code = readReferralCode();
    if (!code) return;
    linkCodeTried.current = true;
    void applyCoupon(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const removeCoupon = () => {
    clearReferralCode();
    setCoupon(null);
    setCouponInput("");
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (NEW_ORDERS_PAUSED) {
      toast.error(tx("New orders are temporarily paused. Your cart is saved.", "Los pedidos nuevos están temporalmente pausados. Tu carrito está guardado."));
      return;
    }
    if (orderInFlight.current || completedOrderId || !user || items.length === 0) return;
    if (!shipping.name || !shipping.address_line1 || !shipping.city || !shipping.country) {
      toast.error(c("Please complete shipping details"));
      return;
    }
    if (!acknowledged) {
      toast.error(c("Please acknowledge the research-use-only statement"));
      return;
    }
    if (!selectedQuote) {
      toast.error(c("Enter a valid U.S. ZIP code to calculate shipping"));
      return;
    }
    orderInFlight.current = true;
    setSubmitting(true);
    try {
    const { data: order, error } = await supabase.rpc("place_checked_order", {
      order_data: {
        subtotal,
        discount,
        points_redeemed: safePoints,
        shipping_cost: shippingCost,
        shipping_method: selectedQuote.name,
        total: finalTotal,
        coupon_code: couponUsed?.code ?? null,
        affiliate_id: couponUsed?.affiliate_id ?? null,

        shipping_name: shipping.name,
        shipping_address_line1: shipping.address_line1,
        shipping_address_line2: shipping.address_line2,
        shipping_city: shipping.city,
        shipping_state: shipping.state,
        shipping_postal_code: shipping.postal_code,
        shipping_country: shipping.country,
      },
      item_data: lines.map((i) => ({
        product_id: i.productId,
        product_name: i.name,
        unit_price: i.price,
        quantity: i.quantity,
      })),
    });

    if (error || !order) {
      orderInFlight.current = false;
      setSubmitting(false);
      toast.error(error?.message || "Could not place order");
      return;
    }

    // A saved order triggers its own receipt; sending never holds up confirmation.
    void supabase.functions.invoke("send-order-confirmation-email", { body: { orderId: order.id } })
      .then(({ error: emailError }) => { if (emailError) console.error("Could not send order confirmation", emailError); })
      .catch((emailError) => console.error("Could not send order confirmation", emailError));
    // Tells the credited affiliate (if any) about the sale; the server picks the recipient.
    void supabase.functions.invoke("affiliate-sale-email", { body: { orderId: order.id } })
      .then(({ error: affiliateError }) => { if (affiliateError) console.error("Could not notify affiliate", affiliateError); })
      .catch((affiliateError) => console.error("Could not notify affiliate", affiliateError));
    clearReferralCode();
    // Marketing stays entirely separate from order emails and never blocks an order.
    void supabase.functions.invoke("marketing-cart", { body: { action: "completed", orderId: order.id } })
      .then(({ error: marketingError }) => {
        if (marketingError) console.error("Could not suppress cart reminder after order", marketingError);
      })
      .catch((marketingError) => console.error("Could not suppress cart reminder after order", marketingError));
    // Fire-and-forget: emails the shop owner if this order left anything low on stock.
    supabase.functions.invoke("low-stock-alert", { body: { orderId: order.id } }).catch(() => {});
    clear();
    const earned = order.points_earned ?? 0;
    toast.success(
      safePoints > 0
        ? tx(`Order placed! Redeemed ${safePoints} pts ($${discount.toFixed(2)} off) · Earned ${earned} pts`, `¡Pedido realizado! Canjeaste ${safePoints} puntos ($${discount.toFixed(2)} de descuento) · Ganaste ${earned} puntos`)
        : tx(`Order placed! You earned ${earned} points`, `¡Pedido realizado! Ganaste ${earned} puntos`)
    );
    setCompletedOrderId(order.id);
    setSubmitting(false);
    } catch (error) {
      orderInFlight.current = false;
      setSubmitting(false);
      toast.error(error instanceof Error ? error.message : "Could not place order. Please try again.");
    }
  };

  const submitReview = async (stars: number) => {
    if (!user || !completedOrderId || submittingReview) return;
    setSubmittingReview(true);
    const { error } = await supabase
      .from("order_reviews")
      .insert({ order_id: completedOrderId, user_id: user.id, rating: stars });
    setSubmittingReview(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(c("Thanks for your review!"));
    navigate("/account");
  };

  if (loading || !user) {
    return <main className="min-h-screen flex items-center justify-center text-muted-foreground">{c("Loading...")}</main>;
  }

  if (completedOrderId) {
    return (
      <main className="min-h-screen bg-background">
        <header className="bg-navy text-navy-foreground">
          <div className="container flex h-20 items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="Cell Sync Solutions" className="h-10 w-10" />
              <span className="font-extrabold text-primary">CELL SYNC SOLUTIONS</span>
            </Link>
          </div>
        </header>
        <div className="container py-20 flex justify-center">
          <div className="bg-card border border-border rounded-lg p-10 max-w-md w-full text-center">
            <Helmet><title>{c("Checkout")} | Cell Sync Solutions</title><meta name="robots" content="noindex" /></Helmet>
        <h1 className="text-2xl font-extrabold tracking-tight mb-2">{c("Order placed!")}</h1>
            <p className="text-muted-foreground mb-6">{c("How was your experience?")}</p>
            <div className="flex justify-center gap-2 mb-6" onMouseLeave={() => setHoverRating(0)}>
              {[1, 2, 3, 4, 5].map((n) => {
                const filled = (hoverRating || rating) >= n;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-label={tx(`${n} star${n > 1 ? "s" : ""}`, `${n} estrella${n > 1 ? "s" : ""}`)}
                    disabled={submittingReview}
                    onMouseEnter={() => setHoverRating(n)}
                    onClick={() => {
                      setRating(n);
                      submitReview(n);
                    }}
                    className="transition-transform hover:scale-110 disabled:opacity-50"
                  >
                    <Star
                      className={`h-10 w-10 ${filled ? "fill-primary text-primary" : "text-muted-foreground"}`}
                    />
                  </button>
                );
              })}
            </div>
            <Button variant="ghost" onClick={() => navigate("/account")} disabled={submittingReview}>{c("Skip")}</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="bg-navy text-navy-foreground">
        <div className="container flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="Cell Sync Solutions" className="h-10 w-10" />
            <span className="font-extrabold text-primary">CELL SYNC SOLUTIONS</span>
          </Link>
        </div>
      </header>

      <div className="container py-10">
        <Helmet><title>{c("Checkout")} | Cell Sync Solutions</title><meta name="robots" content="noindex" /></Helmet>
        <h1 className="text-3xl font-extrabold tracking-tight mb-6">{c("Checkout")}</h1>
        {NEW_ORDERS_PAUSED ? <div role="status" className="mb-6 rounded-lg border border-border bg-secondary p-4 text-sm">
          <p className="font-bold">{tx("New orders are temporarily paused", "Los pedidos nuevos están temporalmente pausados")}</p>
          <p className="mt-1">{tx("We are preparing payment options. You can browse products and keep your cart, but cannot submit an order or make a payment yet.", "Estamos preparando las opciones de pago. Puedes explorar los productos y conservar tu carrito, pero aún no puedes enviar un pedido ni realizar un pago.")}</p>
          <Link to="/#shop" className="inline-flex min-h-11 items-center underline">{c("Continue shopping")}</Link>
        </div> : <div className="mb-6"><CartReminderConsent /></div>}

        {items.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-10 text-center text-muted-foreground">{c("Your cart is empty.")}<Link to="/#shop" className="text-primary hover:underline">{c("Continue shopping")}</Link>
          </div>
        ) : (
          <form onSubmit={placeOrder} className="grid lg:grid-cols-[1fr_380px] gap-8">
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="font-bold mb-4 text-lg">{c("Shipping")}</h2>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="shipping-name">{c("Full Name")}</Label>
                    <Input id="shipping-name" autoComplete="name" value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} maxLength={100} required />
                  </div>
                  <div>
                    <Label htmlFor="shipping-address_line1">{c("Address Line 1")}</Label>
                    <Input id="shipping-address_line1" autoComplete="address-line1" value={shipping.address_line1} onChange={(e) => setShipping({ ...shipping, address_line1: e.target.value })} maxLength={200} required />
                  </div>
                  <div>
                    <Label htmlFor="shipping-address_line2">{c("Address Line 2")}</Label>
                    <Input id="shipping-address_line2" autoComplete="address-line2" value={shipping.address_line2} onChange={(e) => setShipping({ ...shipping, address_line2: e.target.value })} maxLength={200} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <Label htmlFor="shipping-city">{c("City")}</Label>
                      <Input id="shipping-city" autoComplete="address-level2" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} maxLength={100} required />
                    </div>
                    <div>
                      <Label htmlFor="shipping-state">{c("State")}</Label>
                      <Input id="shipping-state" autoComplete="address-level1" value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} maxLength={100} />
                    </div>
                    <div>
                      <Label htmlFor="shipping-postal_code">{c("Postal")}</Label>
                      <Input id="shipping-postal_code" autoComplete="postal-code" inputMode="numeric" value={shipping.postal_code} onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })} maxLength={20} />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="shipping-country">{c("Country")}</Label>
                    <select
                      id="shipping-country" autoComplete="country-name"
                      value={isDomestic ? "United States" : shipping.country}
                      onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      required
                    >
                      <option value="United States">{c("United States")}</option>
                    </select>
                    <p className="text-xs text-muted-foreground mt-1">{c("We currently ship within the United States only.")}</p>
                  </div>
                </div>
              </div>
            </div>

            <aside className="min-w-0 bg-card border border-border rounded-lg p-4 sm:p-6 h-fit">
              <h2 className="font-bold mb-4 text-lg">{c("Order Summary")}</h2>
              <ul className="space-y-3 mb-4">
                {items.map((i) => (
                  <li key={lineId(i)} className="flex items-center gap-3">
                    <img src={i.image} alt={i.name} className="h-14 w-14 object-cover rounded" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{i.name}</p>
                      {i.water && <p className="text-xs text-muted-foreground">+ BAC Water {i.water} ({WATER_ADDON_PRICE[i.water] > 0 ? `+$${WATER_ADDON_PRICE[i.water].toFixed(2)}` : tx("free", "gratis")})</p>}
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <Button type="button" variant="outline" size="icon" aria-label={tx(`Decrease ${i.name} quantity`, `Disminuir cantidad de ${i.name}`)} onClick={() => updateQty(lineId(i), i.quantity - 1)} className="h-11 w-11 shrink-0">-</Button>
                        <span className="text-sm w-6 text-center">{i.quantity}</span>
                        <Button type="button" variant="outline" size="icon" aria-label={tx(`Increase ${i.name} quantity`, `Aumentar cantidad de ${i.name}`)} onClick={() => updateQty(lineId(i), i.quantity + 1)} className="h-11 w-11 shrink-0">+</Button>
                        <Button type="button" variant="ghost" size="icon" aria-label={tx(`Remove ${i.name}`, `Eliminar ${i.name}`)} onClick={() => removeItem(lineId(i))} className="h-11 w-11 shrink-0 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                    <span className="text-sm font-bold">${(unitPrice(i) * i.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-border pt-4 mb-4">
                <div className="bg-secondary/60 rounded-lg p-3 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Ticket className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold">{c("Coupon code")}</span>
                  </div>
                  {coupon ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold">{coupon.code}</span>
                      <span className="text-xs text-primary">{coupon.discount_percent}% {tx("off", "de descuento")}</span>
                      <Button type="button" size="sm" variant="ghost" className="h-8 ml-auto" onClick={removeCoupon}>{c("Remove")}</Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        aria-label={c("Coupon code")} placeholder={tx("Enter code", "Introduce el código")}
                        maxLength={32}
                        className="bg-card"
                      />
                      <Button type="button" size="sm" variant="outline" className="h-10" onClick={() => applyCoupon()} disabled={checkingCoupon}>
                        {checkingCoupon ? "…" : c("Apply")}
                      </Button>
                    </div>
                  )}
                </div>

                <div className="bg-secondary/60 rounded-lg p-3 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold">{c("Redeem points")}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {tx("Balance:", "Saldo:")} <span className="font-bold text-foreground">{availablePoints}</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-2">{tx(`${POINTS_PER_DOLLAR} pts = $1 off`, `${POINTS_PER_DOLLAR} puntos = $1 de descuento`)}</p>
                  {maxRedeemable > 0 ? (
                    <>
                      <Input
                        type="number"
                        aria-label={c("Points to redeem")}
                        min={0}
                        max={maxRedeemable}
                        step={POINTS_PER_DOLLAR}
                        value={pointsToRedeem}
                        onChange={(e) => setPointsToRedeem(Math.max(0, parseInt(e.target.value || "0", 10)))}
                        className="bg-card"
                      />
                      <div className="flex gap-2 mt-2">
                        <Button type="button" size="sm" variant="outline" className="flex-1 h-8" onClick={applyMax}>
                          {tx(`Apply max (${maxRedeemable})`, `Aplicar máximo (${maxRedeemable})`)}
                        </Button>
                        {safePoints > 0 && (
                          <Button type="button" size="sm" variant="ghost" className="h-8" onClick={clearRedeem}>{c("Clear")}</Button>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {availablePoints === 0 ? c("No points yet — earn points by placing orders.") : c("Cart total too low to redeem.")}
                    </p>
                  )}
                </div>

                <RewardsHelper points={availablePoints} cart={{ merchandise: afterCoupon, redeemPoints: safePoints }} />

                <div className="mb-4 border-t border-border pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Truck className="h-4 w-4 text-primary" />
                    <span className="font-semibold text-sm">{c("Shipping (USPS)")}</span>
                  </div>
                  {!isDomestic ? (
                    <p className="text-xs text-muted-foreground">{c("We currently ship within the United States only.")}</p>
                  ) : quotes.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{c("Enter your ZIP code to calculate shipping.")}</p>
                  ) : (
                    <div className="space-y-2">
                      {quotes.map((q) => (
                        <label
                          key={q.id}
                          className={`flex items-center justify-between gap-3 rounded-lg border p-2.5 cursor-pointer text-sm ${
                            selectedQuote?.id === q.id ? "border-primary bg-secondary/50" : "border-border"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="shipping-method"
                              className="accent-primary"
                              checked={selectedQuote?.id === q.id}
                              onChange={() => setShippingMethod(q.id)}
                            />
                            <span>
                              <span className="block font-medium leading-tight">{q.name}</span>
                              <span className="block text-xs text-muted-foreground">{tx(q.eta, q.id === "express" ? "1-2 días, garantizado" : q.id === "priority" ? "1-3 días hábiles" : "2-5 días hábiles")}</span>
                            </span>
                          </span>
                          <span className="font-semibold whitespace-nowrap">
                            {q.free ? c("FREE") : `$${q.price.toFixed(2)}`}
                          </span>
                        </label>
                      ))}
                      {merchandiseTotal < FREE_SHIPPING_THRESHOLD && (
                        <p className="text-xs text-primary">
                          {tx(`Add $${(FREE_SHIPPING_THRESHOLD - merchandiseTotal).toFixed(2)} for free Ground Advantage shipping.`, `Añade $${(FREE_SHIPPING_THRESHOLD - merchandiseTotal).toFixed(2)} para obtener envío gratis Ground Advantage.`)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{c("Subtotal")}</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {deal.kind === "bundle" && (
                    <div className="flex justify-between text-primary">
                      <span>{tx(`Bundle deal (${BUNDLE_PERCENT}%)`, `Oferta de paquete (${BUNDLE_PERCENT}%)`)}</span>
                      <span>−${couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {deal.kind === "bundle" && coupon && (
                    <p className="text-xs text-muted-foreground">{tx(`Coupon ${coupon.code} isn't combined with the bundle deal; the bigger saving is applied.`, `El cupón ${coupon.code} no se combina con la oferta de paquete; se aplica el mayor ahorro.`)}</p>
                  )}
                  {couponUsed && (
                    <div className="flex justify-between text-primary">
                      <span>{tx("Coupon", "Cupón")} {couponUsed.code} ({couponUsed.discount_percent}%)</span>
                      <span>−${couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {deal.kind !== "bundle" && distinctProducts(lines) > 0 && distinctProducts(lines) < BUNDLE_MIN && (
                    <p className="text-xs text-muted-foreground">{tx(`Add ${BUNDLE_MIN - distinctProducts(lines)} more different product(s) for ${BUNDLE_PERCENT}% off.`, `Agrega ${BUNDLE_MIN - distinctProducts(lines)} producto(s) diferente(s) más para ${BUNDLE_PERCENT}% de descuento.`)}</p>
                  )}
                  {safePoints > 0 && (
                    <div className="flex justify-between text-primary">
                      <span>{tx(`Points discount (${safePoints} pts)`, `Descuento por puntos (${safePoints} puntos)`)}</span>
                      <span>−${pointsDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>{c("Shipping")}{selectedQuote ? ` — ${selectedQuote.name}` : ""}</span>
                    <span>{selectedQuote ? (selectedQuote.free ? c("FREE") : `$${shippingCost.toFixed(2)}`) : "—"}</span>
                  </div>

                  <div className="flex justify-between font-extrabold text-lg pt-2 border-t border-border">
                    <span>{c("Total")}</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-primary pt-1">
                    {tx("You'll earn", "Ganarás")} {(Math.floor(merchandiseTotal) * 20 + Math.floor(merchandiseTotal / 100) * 1000).toLocaleString(es ? "es-US" : "en-US")} {tx("points", "puntos")}
                    {Math.floor(merchandiseTotal / 100) > 0 &&
                      tx(` (includes a $${Math.floor(merchandiseTotal / 100) * 10} bonus reward)`, ` (incluye $${Math.floor(merchandiseTotal / 100) * 10} de recompensa adicional)`)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/40 p-3 mb-4">
                <Checkbox
                  id="research-ack"
                  checked={acknowledged}
                  onCheckedChange={(v) => setAcknowledged(v === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="research-ack" className="text-xs leading-relaxed font-normal cursor-pointer">
                  {c("I acknowledge that the products offered by Cell Sync Solutions are supplied exclusively for legitimate research and laboratory purposes and are not intended for human or veterinary use.")}
                </Label>
              </div>

              <Button type="submit" variant="hero" className="w-full" disabled={NEW_ORDERS_PAUSED || submitting || !acknowledged}>
                {NEW_ORDERS_PAUSED ? tx("Orders temporarily paused", "Pedidos temporalmente pausados") : submitting ? c("Placing order...") : c("Place Order")}
              </Button>
              <p className="text-xs text-muted-foreground mt-3 text-center">{tx("No payment is collected here.", "Aquí no se cobra ningún pago.")}</p>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
};

export default Checkout;