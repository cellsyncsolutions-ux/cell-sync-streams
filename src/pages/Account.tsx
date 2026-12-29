import { useCustomerText } from "@/i18n/customerText";
import { BAC_WATER_ID, isBacWater, isWaterAddOnLine } from "@/lib/bac-water";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Award, Package, User as UserIcon, LogOut } from "lucide-react";
import logo from "@/assets/logo-mark.png";
import { trackingUrl } from "@/lib/tracking";
import { Helmet } from "react-helmet-async";
import { useCart } from "@/contexts/CartContext";
import { products } from "@/data/products";
import { reorderLines } from "@/lib/reorder";

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
  points: number;
};

type OrderItem = {
  id: string;
  product_id: string;
  product_name: string;
  variant: string | null;
  quantity: number;
  unit_price: number;
};

type StatusEntry = {
  id: string;
  status: string;
  created_at: string;
};

type Order = {
  id: string;
  created_at: string;
  total: number;
  status: string;
  points_earned: number;
  points_redeemed: number;
  discount: number;
  subtotal: number;
  tracking_carrier: string | null;
  tracking_number: string | null;
  points_reversed: boolean;
  refund_status: string;
  refund_requested_at: string | null;
  refund_processed_at: string | null;
  refund_reason: string | null;
  order_items: OrderItem[];
  order_status_history: StatusEntry[];
};

const Account = () => {
  const { user, loading, signOut } = useAuth();
  const { text: c, tx, es } = useCustomerText();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [saving, setSaving] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const { addItem, items } = useCart();
  const [isAffiliate, setIsAffiliate] = useState(false);

  useEffect(() => {
    if (!user) return;
    let live = true;
    supabase.rpc("my_affiliate_id").then(({ data }) => { if (live) setIsAffiliate(!!data); });
    return () => { live = false; };
  }, [user]);

  useEffect(() => {
    if (!loading && !user) navigate("/auth", { replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: prof } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      setProfile(prof as Profile | null);
      const { data: ords } = await supabase
        .from("orders")
        .select("id, created_at, total, status, points_earned, points_redeemed, discount, subtotal, tracking_carrier, tracking_number, points_reversed, refund_status, refund_requested_at, refund_processed_at, refund_reason, order_items(id, product_id, product_name, variant, quantity, unit_price), order_status_history(id, status, created_at)")
        .order("created_at", { ascending: false });
      setOrders((ords as unknown as Order[]) || []);
    })();
  }, [user]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;
    const form = new FormData(e.currentTarget);
    setSaving(true);
    const updates = {
      full_name: String(form.get("full_name") || "").slice(0, 100),
      address_line1: String(form.get("address_line1") || "").slice(0, 200),
      address_line2: String(form.get("address_line2") || "").slice(0, 200),
      city: String(form.get("city") || "").slice(0, 100),
      state: String(form.get("state") || "").slice(0, 100),
      postal_code: String(form.get("postal_code") || "").slice(0, 20),
      country: String(form.get("country") || "").slice(0, 100),
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from("profiles").update(updates).eq("id", profile.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(c("Profile saved"));
    setProfile({ ...profile, ...updates });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleCancel = async (orderId: string) => {
    if (!user) return;
    if (!confirm(c("Cancel this order? Any redeemed points will be returned to your balance."))) return;
    setCancelingId(orderId);
    const { error } = await supabase
      .from("orders")
      .update({ status: "canceled" })
      .eq("id", orderId);
    if (error) {
      toast.error(error.message);
      setCancelingId(null);
      return;
    }
    toast.success(c("Order canceled. Points refunded if applicable."));
    // Refresh orders + profile
    const [{ data: ords }, { data: prof }] = await Promise.all([
      supabase
        .from("orders")
        .select("id, created_at, total, status, points_earned, points_redeemed, discount, subtotal, tracking_carrier, tracking_number, points_reversed, refund_status, refund_requested_at, refund_processed_at, refund_reason, order_items(id, product_id, product_name, variant, quantity, unit_price), order_status_history(id, status, created_at)")
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    ]);
    setOrders((ords as unknown as Order[]) || []);
    if (prof) setProfile(prof as Profile);
    setCancelingId(null);
  };

  const refreshOrders = async () => {
    const { data: ords } = await supabase
      .from("orders")
      .select("id, created_at, total, status, points_earned, points_redeemed, discount, subtotal, tracking_carrier, tracking_number, points_reversed, refund_status, refund_requested_at, refund_processed_at, refund_reason, order_items(id, product_id, product_name, variant, quantity, unit_price), order_status_history(id, status, created_at)")
      .order("created_at", { ascending: false });
    setOrders((ords as unknown as Order[]) || []);
  };

  // Puts a past order back in the cart at today's prices; anything unavailable is left out.
  const handleReorder = async (order: Order) => {
    setReorderingId(order.id);
    const { data: stock, error } = await supabase.from("product_inventory").select("product_id, variant, quantity, available");
    setReorderingId(null);
    if (error) {
      toast.error(tx("We couldn't check stock. Please try again.", "No pudimos comprobar las existencias. Inténtalo de nuevo."));
      return;
    }
    // Units a size can still take: stock on hand minus what is already in the cart.
    const unitsLeft = (productId: string, variant: string) => {
      const row = (stock ?? []).find((s) => s.product_id === productId && s.variant === variant);
      if (!row || !row.available) return 0;
      const cartId = variant ? `${productId}::${variant}` : productId;
      return row.quantity - items.filter((i) => i.productId === cartId).reduce((s, i) => s + i.quantity, 0);
    };
    // Water that came with a peptide isn't re-added on its own: each peptide brings its free 3ml again.
    const bought = (order.order_items ?? []).filter((i) => !isWaterAddOnLine(i.product_id, Number(i.unit_price)));
    const freeWater = unitsLeft(BAC_WATER_ID, "3ml") > 0 ? "3ml" as const : undefined;
    const { lines, skipped, lowered } = reorderLines(bought, products, unitsLeft);
    lines.forEach((line) => { for (let n = 0; n < line.quantity; n++) addItem(line.product, line.variant, isBacWater(line.product.id) ? undefined : freeWater); });
    if (!lines.length) {
      toast.error(tx("None of these items can be added right now. They're unavailable or already in your cart.", "Ninguno de estos artículos se puede añadir ahora. No están disponibles o ya están en tu carrito."));
      return;
    }
    const notes = [
      skipped ? tx(`${skipped} unavailable item(s) were left out.`, `Se omitieron ${skipped} artículo(s) no disponibles.`) : "",
      lowered ? tx("Some quantities were lowered to what's in stock.", "Algunas cantidades se redujeron a lo que hay en existencia.") : "",
    ].filter(Boolean).join(" ");
    toast.success(`${tx("Added to your cart at today's prices.", "Añadido a tu carrito con los precios de hoy.")}${notes ? ` ${notes}` : ""}`);
  };

  const handleRequestRefund = async (orderId: string) => {
    const reason = prompt(c("Why are you requesting a refund? (optional)")) ?? "";
    setRefundingId(orderId);
    const { error } = await supabase
      .from("orders")
      .update({ refund_status: "requested", refund_reason: reason.slice(0, 500) || null })
      .eq("id", orderId);
    setRefundingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(c("Refund request submitted. We'll review it shortly."));
    refreshOrders();
  };

  if (loading || !user || !profile) {
    return <main className="min-h-screen flex items-center justify-center text-muted-foreground">{c("Loading...")}</main>;
  }

  return (
    <main className="min-h-screen bg-background">
      <Helmet><title>{tx("My account", "Mi cuenta")} | Cell Sync Solutions</title><meta name="robots" content="noindex" /></Helmet>
      <header className="bg-navy text-navy-foreground">
        <div className="container flex min-h-20 flex-wrap items-center justify-between gap-3 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="Cell Sync Solutions" className="h-10 w-10" />
            <span className="font-extrabold text-primary">CELL SYNC SOLUTIONS</span>
          </Link>
          <Button variant="outline" size="sm" onClick={handleSignOut} className="gap-2 shrink-0 text-foreground">
            <LogOut className="h-4 w-4" />{c("Sign out")}</Button>
        </div>
      </header>

      <div className="container py-10">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 bg-card border border-border rounded-lg p-6">
            <h1 className="text-2xl font-extrabold tracking-tight mb-1">{tx("Welcome back,", "Bienvenido de nuevo,")} {profile.full_name || tx("researcher", "investigador")}</h1>
            <p className="text-muted-foreground text-sm">{profile.email}</p>
            {isAffiliate && (
              <Link to="/affiliate" className="inline-block mt-3 text-sm font-semibold text-primary hover:underline">
                {tx("Open your affiliate dashboard →", "Abrir tu panel de afiliado →")}
              </Link>
            )}
          </div>
          <div className="bg-gradient-to-br from-primary to-primary/70 text-primary-foreground rounded-lg p-6 flex items-center gap-4">
            <Award className="h-10 w-10" />
            <div>
              <p className="text-xs uppercase tracking-wider opacity-80">{c("Reward points")}</p>
              <p className="text-3xl font-extrabold">{profile.points}</p>
              <p className="text-xs opacity-80">{c("20 pts per $1 spent")}</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders" className="gap-2"><Package className="h-4 w-4" />{c("Orders")}</TabsTrigger>
            <TabsTrigger value="profile" className="gap-2"><UserIcon className="h-4 w-4" />{c("Profile")}</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            {orders.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-10 text-center text-muted-foreground">{c("No orders yet.")}{" "}<Link to="/#shop" className="text-primary hover:underline">{c("Browse the catalog")}</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <div key={o.id} className="bg-card border border-border rounded-lg p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-border">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">{c("Order")}</p>
                        <p className="font-mono text-sm">#{o.id.slice(0, 8)}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">{c("Date")}</p>
                        <p className="text-sm">{new Date(o.created_at).toLocaleDateString(es ? "es-US" : "en-US")}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">{c("Status")}</p>
                        <span className="inline-block text-xs font-bold uppercase bg-secondary text-secondary-foreground px-2 py-0.5 rounded">{c(o.status)}</span>
                        {o.refund_status && o.refund_status !== "none" && (
                          <span
                            className={`ml-2 inline-block text-xs font-bold uppercase px-2 py-0.5 rounded ${
                              o.refund_status === "approved" || o.refund_status === "processed"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : o.refund_status === "denied"
                                ? "bg-destructive/15 text-destructive"
                                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            }`}
                          >
                            {tx("Refund:", "Reembolso:")} {c(o.refund_status)}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">{c("Points earned")}</p>
                        <p className={`font-bold ${o.points_reversed ? "text-muted-foreground line-through" : "text-primary"}`}>
                          +{o.points_earned}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">{c("Total")}</p>
                        <p className="font-extrabold text-lg">${Number(o.total).toFixed(2)}</p>
                      </div>
                    </div>
                    {o.tracking_number && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <p className="break-all">{o.tracking_carrier} · {o.tracking_number}</p>
                      {trackingUrl(o.tracking_carrier, o.tracking_number) && <Button asChild variant="outline" size="sm"><a href={trackingUrl(o.tracking_carrier, o.tracking_number) ?? undefined} target="_blank" rel="noopener noreferrer">{c("Track shipment")}</a></Button>}
                    </div>}
                    <ul className="space-y-1 text-sm">
                      {o.order_items?.map((it) => (
                        <li key={it.id} className="flex justify-between">
                          <span>{it.product_name} × {it.quantity}</span>
                          <span className="text-muted-foreground">${(Number(it.unit_price) * it.quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">
                        {o.points_reversed
                          ? c("Points from this order were reversed")
                          : tx(`You earned ${o.points_earned.toLocaleString(es ? "es-US" : "en-US")} points on this order`, `Ganaste ${o.points_earned.toLocaleString("es-US")} puntos en este pedido`)}
                      </span>
                      <Link to="/rewards" className="font-semibold text-primary hover:underline">
                        {tx(`Points balance: ${profile.points.toLocaleString(es ? "es-US" : "en-US")} ($${(profile.points / 100).toFixed(2)} off)`, `Saldo de puntos: ${profile.points.toLocaleString("es-US")} ($${(profile.points / 100).toFixed(2)} de descuento)`)}
                      </Link>
                    </div>
                    {Number(o.points_redeemed) > 0 && (
                      <div className="mt-3 pt-3 border-t border-border text-sm flex justify-between text-primary">
                        <span className={o.points_reversed ? "line-through text-muted-foreground" : ""}>
                          {tx(`Redeemed ${o.points_redeemed} pts`, `Canjeaste ${o.points_redeemed} puntos`)}
                        </span>
                        <span className={o.points_reversed ? "line-through text-muted-foreground" : ""}>
                          −${Number(o.discount).toFixed(2)}
                        </span>
                      </div>
                    )}
                    {o.points_reversed && (
                      <div className="mt-3 pt-3 border-t border-border text-sm space-y-1">
                        {Number(o.points_redeemed) > 0 && (
                          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                            <span>{tx(`Refunded ${o.points_redeemed} pts to balance`, `Se devolvieron ${o.points_redeemed} puntos al saldo`)}</span>
                            <span>+{o.points_redeemed}</span>
                          </div>
                        )}
                        {Number(o.points_earned) > 0 && (
                          <div className="flex justify-between text-destructive">
                            <span>{tx(`Removed ${o.points_earned} earned pts from balance`, `Se retiraron ${o.points_earned} puntos ganados del saldo`)}</span>
                            <span>−{o.points_earned}</span>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="mt-3 pt-3 border-t border-border flex justify-end">
                      <Button variant="outline" size="sm" disabled={reorderingId === o.id} onClick={() => handleReorder(o)}>
                        {reorderingId === o.id ? tx("Adding…", "Añadiendo…") : tx("Order again", "Pedir de nuevo")}
                      </Button>
                    </div>
                    {o.status === "pending" && (
                      <div className="mt-3 pt-3 border-t border-border flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={cancelingId === o.id}
                          onClick={() => handleCancel(o.id)}
                        >
                          {cancelingId === o.id ? c("Canceling...") : c("Cancel order")}
                        </Button>
                      </div>
                    )}
                    {["paid", "shipped", "delivered", "completed"].includes(o.status) &&
                      (!o.refund_status || o.refund_status === "none") && (
                        <div className="mt-3 pt-3 border-t border-border flex justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={refundingId === o.id}
                            onClick={() => handleRequestRefund(o.id)}
                          >
                            {refundingId === o.id ? c("Submitting...") : c("Request refund")}
                          </Button>
                        </div>
                      )}
                    {o.refund_status && o.refund_status !== "none" && (
                      <div className="mt-3 pt-3 border-t border-border text-sm space-y-1">
                        {o.refund_requested_at && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>{c("Refund requested")}</span>
                            <span>{new Date(o.refund_requested_at).toLocaleString(es ? "es-US" : "en-US")}</span>
                          </div>
                        )}
                        {o.refund_processed_at && (
                          <div className="flex justify-between text-muted-foreground">
                            <span>{c("Refund processed")}</span>
                            <span>{new Date(o.refund_processed_at).toLocaleString(es ? "es-US" : "en-US")}</span>
                          </div>
                        )}
                        {o.refund_reason && (
                          <div className="text-muted-foreground">
                            <span className="font-bold">{c("Reason:")}</span>
                            <span>{o.refund_reason}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {o.order_status_history && o.order_status_history.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">{c("Status history")}</p>
                        <ol className="relative border-l border-border ml-2 space-y-3">
                          {[...o.order_status_history]
                            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
                            .map((h, idx, arr) => {
                              const isLatest = idx === arr.length - 1;
                              return (
                                <li key={h.id} className="ml-4">
                                  <span
                                    className={`absolute -left-[5px] w-2.5 h-2.5 rounded-full ${
                                      isLatest ? "bg-primary" : "bg-muted-foreground/40"
                                    }`}
                                  />
                                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                                    <span className="font-bold capitalize">{c(h.status)}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {new Date(h.created_at).toLocaleString(es ? "es-US" : "en-US")}
                                    </span>
                                  </div>
                                </li>
                              );
                            })}
                        </ol>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <form onSubmit={handleSave} className="bg-card border border-border rounded-lg p-6 space-y-4 max-w-2xl">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name">{c("Full Name")}</Label>
                  <Input id="full_name" name="full_name" defaultValue={profile.full_name || ""} maxLength={100} />
                </div>
              </div>
              <div>
                <Label htmlFor="address_line1">{c("Address Line 1")}</Label>
                <Input id="address_line1" name="address_line1" defaultValue={profile.address_line1 || ""} maxLength={200} />
              </div>
              <div>
                <Label htmlFor="address_line2">{c("Address Line 2")}</Label>
                <Input id="address_line2" name="address_line2" defaultValue={profile.address_line2 || ""} maxLength={200} />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">{c("City")}</Label>
                  <Input id="city" name="city" defaultValue={profile.city || ""} maxLength={100} />
                </div>
                <div>
                  <Label htmlFor="state">{c("State")}</Label>
                  <Input id="state" name="state" defaultValue={profile.state || ""} maxLength={100} />
                </div>
                <div>
                  <Label htmlFor="postal_code">{c("Postal Code")}</Label>
                  <Input id="postal_code" name="postal_code" defaultValue={profile.postal_code || ""} maxLength={20} />
                </div>
              </div>
              <div>
                <Label htmlFor="country">{c("Country")}</Label>
                <Input id="country" name="country" defaultValue={profile.country || ""} maxLength={100} />
              </div>
              <Button type="submit" variant="hero" disabled={saving}>{saving ? c("Saving...") : c("Save Profile")}</Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
};

export default Account;