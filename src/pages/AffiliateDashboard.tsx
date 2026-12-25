import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Copy, QrCode, RefreshCw } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import AdminNav from "@/components/AdminNav";
import { referralLink } from "@/lib/referral";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomerText } from "@/i18n/customerText";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { downloadCsv } from "@/lib/csv";

type AffiliateRow = {
  id: string;
  name: string;
  email: string | null;
  active: boolean;
  commission_rate: number;
  orders: number;
  void_orders: number;
  net_sales: number;
  commission_earned: number;
  commission_pending: number;
  commission_paid: number;
  last_order_at: string | null;
  active_codes: number;
};
type Totals = Pick<AffiliateRow, "orders" | "void_orders" | "net_sales" | "commission_earned" | "commission_pending" | "commission_paid">;
type Payout = { id: string; affiliate_name: string; amount: number; paid_at: string; method: string | null; note: string | null };
type Code = {
  id: string;
  code: string;
  affiliate_name: string;
  discount_percent: number;
  times_used: number;
  max_uses: number | null;
  expires_at: string | null;
  active: boolean;
  first_order_only?: boolean;
};
type RecentOrder = {
  ref: string;
  created_at: string;
  coupon_code: string | null;
  affiliate_name: string;
  net: number;
  rate: number;
  commission: number;
  state: "earned" | "pending" | "void";
};
export type AffiliateDashboardData = {
  is_admin: boolean;
  scope: "all" | "one" | "none";
  own_affiliate_id?: string | null;
  affiliates?: AffiliateRow[];
  totals?: Totals;
  monthly?: { month: string; orders: number; net_sales: number; commission: number }[];
  codes?: Code[];
  recent?: RecentOrder[];
  payouts?: Payout[];
};

const money = (n: number | null | undefined) => `$${Number(n ?? 0).toFixed(2)}`;
const ALL = "all";

const fetchDashboard = async (affiliateId: string | null) => {
  const { data, error } = await supabase.rpc("affiliate_dashboard", affiliateId ? { _affiliate_id: affiliateId } : {});
  if (error) throw error;
  return data as unknown as AffiliateDashboardData;
};

const AffiliateDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { tx, es } = useCustomerText();
  const [params, setParams] = useSearchParams();
  const selected = params.get("affiliate");
  const [qrFor, setQrFor] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?redirect=/affiliate", { replace: true });
  }, [loading, user, navigate]);

  // The unfiltered view tells us who the caller is and, for the owner, lists every affiliate.
  const overview = useQuery({
    queryKey: ["affiliate-dashboard", user?.id, null],
    queryFn: () => fetchDashboard(null),
    enabled: !!user,
  });
  const isAdmin = !!overview.data?.is_admin;
  const one = useQuery({
    queryKey: ["affiliate-dashboard", user?.id, selected],
    queryFn: () => fetchDashboard(selected),
    enabled: !!user && isAdmin && !!selected,
  });

  const active = isAdmin && selected ? one : overview;
  const data = active.data;
  const locale = es ? "es-US" : "en-US";
  const monthLabel = (m: string) =>
    new Date(`${m}-01T12:00:00`).toLocaleDateString(locale, { month: "short", year: "2-digit" });
  const stateLabel = (s: RecentOrder["state"]) =>
    s === "earned" ? tx("Earned", "Ganada") : s === "pending" ? tx("Awaiting payment", "Pago pendiente") : tx("Canceled / refunded", "Cancelado / reembolsado");

  const refresh = () => {
    overview.refetch();
    if (selected) one.refetch();
  };

  const exportCsv = () => {
    if (!data?.recent) return;
    downloadCsv("affiliate-orders.csv", [
      ["Order", "Date", "Affiliate", "Code", "Product sales", "Commission %", "Commission", "Status"],
      ...data.recent.map((r) => [r.ref, new Date(r.created_at).toLocaleDateString("en-US"), r.affiliate_name, r.coupon_code, Number(r.net).toFixed(2), r.rate, Number(r.commission).toFixed(2), r.state]),
    ]);
  };

  const shell = (children: React.ReactNode) => (
    <main className="min-h-screen bg-background">
      <Helmet>
        <title>{tx("Affiliate dashboard", "Panel de afiliados")} | Cell Sync Solutions</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="container py-8 md:py-10">{children}</div>
    </main>
  );

  if (loading || !user || overview.isLoading) {
    return shell(<p role="status" className="text-muted-foreground">{tx("Loading…", "Cargando…")}</p>);
  }
  if (active.isError || !data) {
    return shell(
      <div role="alert">
        <h1 className="text-2xl font-bold mb-2">{tx("We couldn't load the dashboard", "No pudimos cargar el panel")}</h1>
        <p className="text-muted-foreground mb-4">{tx("Please try again in a moment.", "Inténtalo de nuevo en un momento.")}</p>
        <Button variant="outline" onClick={refresh}>{tx("Try again", "Reintentar")}</Button>
      </div>,
    );
  }
  if (data.scope === "none") {
    return shell(
      <div className="max-w-xl">
        <h1 className="text-2xl font-extrabold mb-2">{tx("Affiliate dashboard", "Panel de afiliados")}</h1>
        <p className="text-muted-foreground mb-2">
          {tx(
            "This account isn't linked to an affiliate yet. The dashboard opens for the email address we have on file for you.",
            "Esta cuenta aún no está vinculada a un afiliado. El panel se abre con el correo electrónico que tenemos registrado para ti.",
          )}
        </p>
        <p className="text-sm text-muted-foreground mb-6">
          {tx("Signed in as", "Sesión iniciada como")} <span className="font-medium text-foreground">{user.email}</span>
        </p>
        <p className="mb-4"><Link to="/become-an-affiliate" className="font-semibold text-primary hover:underline">{tx("Apply to become an affiliate →", "Solicita ser afiliado →")}</Link></p>
        <Link to="/" className="text-primary hover:underline">← {tx("Back to home", "Volver al inicio")}</Link>
      </div>,
    );
  }

  const totals = data.totals!;
  const affiliates = data.affiliates ?? [];
  const single = data.scope === "one" ? affiliates[0] : null;
  const hasOrders = (data.recent?.length ?? 0) > 0;
  const allAffiliates = overview.data?.affiliates ?? [];

  const paid = Number(totals.commission_paid ?? 0);
  const balance = Math.max(0, Number(totals.commission_earned) - paid);
  const stats = [
    { label: tx("Orders with your codes", "Pedidos con tus códigos"), adminLabel: "Affiliate orders", value: String(totals.orders) },
    { label: tx("Product sales", "Ventas de productos"), adminLabel: "Product sales", value: money(totals.net_sales) },
    { label: tx("Commission earned", "Comisión ganada"), adminLabel: "Commission earned", value: money(totals.commission_earned) },
    { label: tx("Paid to you", "Pagado a ti"), adminLabel: "Paid out", value: money(paid) },
    { label: tx("Balance owed to you", "Saldo que se te debe"), adminLabel: "Balance owed", value: money(balance), strong: true },
    { label: tx("On orders not paid yet", "En pedidos aún no pagados"), adminLabel: "On unpaid orders", value: money(totals.commission_pending) },
  ];
  const copy = async (value: string, done: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(done);
    } catch {
      toast.error(tx("Couldn't copy — select it and copy it manually.", "No se pudo copiar: selecciónalo y cópialo manualmente."));
    }
  };

  return shell(
    <>
      {isAdmin ? <AdminNav title="Affiliate dashboard" /> : (
        <Link to="/account" className="text-sm text-muted-foreground hover:text-primary">← {tx("My account", "Mi cuenta")}</Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4 mt-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {isAdmin ? "Affiliate dashboard" : tx("Affiliate dashboard", "Panel de afiliados")}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {single
              ? `${single.name} · ${Number(single.commission_rate)}% ${tx("commission", "de comisión")}`
              : "Results for every affiliate."}
            {single && !single.active && (
              <span className="ml-2 rounded bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                {tx("Inactive — codes are turned off", "Inactivo: los códigos están desactivados")}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <Select
              value={selected ?? ALL}
              onValueChange={(v) =>
                setParams((prev) => {
                  const next = new URLSearchParams(prev);
                  if (v === ALL) next.delete("affiliate");
                  else next.set("affiliate", v);
                  return next;
                })
              }
            >
              <SelectTrigger className="w-52" aria-label="Choose affiliate">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All affiliates</SelectItem>
                {allAffiliates.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button variant="outline" onClick={refresh} disabled={active.isFetching} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />{tx("Refresh", "Actualizar")}
          </Button>
        </div>
      </div>

      <section aria-label={tx("Summary", "Resumen")} className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
        {stats.map((s) => (
          <div key={s.adminLabel} className={`rounded-lg border bg-card p-4 ${s.strong ? "border-primary" : "border-border"}`}>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{isAdmin ? s.adminLabel : s.label}</p>
            <p className="text-2xl font-extrabold mt-1">{s.value}</p>
          </div>
        ))}
      </section>
      <p className="text-xs text-muted-foreground mb-8">
        {tx(
          "Commission is based on product sales after discounts. Shipping is not included, and canceled or refunded orders earn nothing. Each order keeps the commission rate that applied when it was placed.",
          "La comisión se basa en las ventas de productos después de descuentos. El envío no se incluye y los pedidos cancelados o reembolsados no generan comisión. Cada pedido conserva el porcentaje vigente cuando se realizó.",
        )}
        {totals.void_orders > 0 && ` ${totals.void_orders} ${tx("canceled or refunded order(s) not counted.", "pedido(s) cancelado(s) o reembolsado(s) no contado(s).")}`}
      </p>

      <section className="rounded-lg border border-border bg-card p-5 mb-8">
        <h2 className="font-bold mb-4">{tx("Commission by month", "Comisión por mes")}</h2>
        {hasOrders ? (
          <div className="h-56" role="img" aria-label={tx("Bar chart of commission for the last 12 months", "Gráfico de barras de comisión de los últimos 12 meses")}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(data.monthly ?? []).map((m) => ({ ...m, label: monthLabel(m.month), commission: Number(m.commission) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} width={48} />
                <Tooltip formatter={(v: number) => [money(v), tx("Commission", "Comisión")]} />
                <Bar dataKey="commission" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {tx(
              "No orders have used these codes yet. Results appear here as soon as a customer checks out with one.",
              "Aún no hay pedidos con estos códigos. Los resultados aparecerán aquí en cuanto un cliente compre con uno.",
            )}
          </p>
        )}
      </section>

      {isAdmin && data.scope === "all" && (
        <section className="mb-8">
          <h2 className="font-bold mb-3">Affiliates</h2>
          <div className="relative rounded-lg border border-border overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-secondary/60 text-left">
                <tr>
                  <th className="p-3">Affiliate</th>
                  <th className="p-3">Rate</th>
                  <th className="p-3">Orders</th>
                  <th className="p-3">Product sales</th>
                  <th className="p-3">Earned</th>
                  <th className="p-3">Paid</th>
                  <th className="p-3">Balance owed</th>
                  <th className="p-3">On unpaid orders</th>
                  <th className="p-3">Last order</th>
                </tr>
              </thead>
              <tbody>
                {affiliates.length === 0 && (
                  <tr><td className="p-4 text-muted-foreground" colSpan={9}>No affiliates yet.</td></tr>
                )}
                {affiliates.map((a) => (
                  <tr key={a.id} className="border-t border-border">
                    <td className="p-3">
                      <Link to={`/affiliate?affiliate=${a.id}`} className="font-bold hover:underline">{a.name}</Link>
                      {!a.active && <span className="ml-2 text-xs text-destructive">inactive</span>}
                      <p className="text-xs text-muted-foreground">{a.email || "No email — can't sign in"}</p>
                    </td>
                    <td className="p-3">{Number(a.commission_rate)}%</td>
                    <td className="p-3">{a.orders}</td>
                    <td className="p-3">{money(a.net_sales)}</td>
                    <td className="p-3">{money(a.commission_earned)}</td>
                    <td className="p-3">{money(a.commission_paid)}</td>
                    <td className="p-3 font-semibold">{money(Math.max(0, Number(a.commission_earned) - Number(a.commission_paid ?? 0)))}</td>
                    <td className="p-3">{money(a.commission_pending)}</td>
                    <td className="p-3">{a.last_order_at ? new Date(a.last_order_at).toLocaleDateString(locale) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="font-bold mb-3">{isAdmin ? "Coupon codes" : tx("Your codes", "Tus códigos")}</h2>
        {(data.codes ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">{tx("No codes have been set up yet.", "Aún no se han configurado códigos.")}</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.codes!.map((c) => (
              <li key={c.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-lg break-all">{c.code}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 shrink-0"
                    aria-label={`${tx("Copy code", "Copiar código")} ${c.code}`}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(c.code);
                        toast.success(tx("Code copied", "Código copiado"));
                      } catch {
                        toast.error(tx("Couldn't copy — select the code and copy it manually.", "No se pudo copiar: selecciona el código y cópialo manualmente."));
                      }
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />{tx("Copy", "Copiar")}
                  </Button>
                </div>
                <p className="text-sm mt-2">
                  {Number(c.discount_percent)}% {tx("off for customers", "de descuento para clientes")}
                  {data.scope === "all" && <span className="text-muted-foreground"> · {c.affiliate_name}</span>}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {tx("Used", "Usado")} {c.times_used}{c.max_uses ? ` / ${c.max_uses}` : ""} {tx("times", "veces")}
                  {c.expires_at && ` · ${tx("expires", "vence")} ${new Date(c.expires_at).toLocaleDateString(locale)}`}
                </p>
                {c.first_order_only && <p className="text-xs text-muted-foreground mt-1">{tx("For a customer's first order only", "Solo para el primer pedido de un cliente")}</p>}
                <p className={`text-xs font-semibold mt-2 ${c.active ? "text-foreground" : "text-destructive"}`}>
                  {c.active ? tx("Active", "Activo") : tx("Turned off", "Desactivado")}
                </p>
                {c.active && (
                  <div className="mt-3 border-t border-border pt-3">
                    <p className="text-xs font-semibold mb-1">{tx("Share link — applies this code at checkout", "Enlace para compartir: aplica este código al pagar")}</p>
                    <p className="text-xs break-all font-mono text-muted-foreground">{referralLink(c.code)}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" className="gap-1" onClick={() => copy(referralLink(c.code), tx("Link copied", "Enlace copiado"))} aria-label={`${tx("Copy link for", "Copiar enlace de")} ${c.code}`}>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />{tx("Copy link", "Copiar enlace")}
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1" aria-expanded={qrFor === c.id} onClick={() => setQrFor(qrFor === c.id ? null : c.id)} aria-label={`${tx("QR code for", "Código QR de")} ${c.code}`}>
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />{qrFor === c.id ? tx("Hide QR code", "Ocultar código QR") : tx("Show QR code", "Mostrar código QR")}
                      </Button>
                    </div>
                    {qrFor === c.id && (
                      <div className="mt-3">
                        <div className="inline-block rounded-md bg-white p-3">
                          <QRCodeCanvas id={`qr-${c.id}`} value={referralLink(c.code)} size={160} level="M" aria-label={`${tx("QR code for", "Código QR de")} ${c.code}`} />
                        </div>
                        <div>
                          <Button size="sm" variant="ghost" className="mt-1" onClick={() => {
                            const canvas = document.getElementById(`qr-${c.id}`) as HTMLCanvasElement | null;
                            if (!canvas) return;
                            const link = document.createElement("a");
                            link.href = canvas.toDataURL("image/png");
                            link.download = `cell-sync-${c.code}-qr.png`;
                            link.click();
                          }}>{tx("Download QR code", "Descargar código QR")}</Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-8">
        <h2 className="font-bold mb-3">{isAdmin ? "Payments made" : tx("Payments to you", "Pagos que recibiste")}</h2>
        {(data.payouts ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">{tx("No payments recorded yet.", "Aún no hay pagos registrados.")}</p>
        ) : (
          <div className="relative rounded-lg border border-border overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-secondary/60 text-left">
                <tr>
                  <th className="p-3">{tx("Date", "Fecha")}</th>
                  {data.scope === "all" && <th className="p-3">Affiliate</th>}
                  <th className="p-3">{tx("Amount", "Importe")}</th>
                  <th className="p-3">{tx("How", "Método")}</th>
                  <th className="p-3">{tx("Note", "Nota")}</th>
                </tr>
              </thead>
              <tbody>
                {data.payouts!.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="p-3">{new Date(`${p.paid_at}T12:00:00`).toLocaleDateString(locale)}</td>
                    {data.scope === "all" && <td className="p-3">{p.affiliate_name}</td>}
                    <td className="p-3 font-semibold">{money(p.amount)}</td>
                    <td className="p-3">{p.method || "—"}</td>
                    <td className="p-3 break-words">{p.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {isAdmin && <p className="text-xs text-muted-foreground mt-2">Record payments from <Link to="/admin/affiliates" className="underline">Affiliates &amp; coupons</Link>.</p>}
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-bold">{tx("Recent orders", "Pedidos recientes")}</h2>
          {isAdmin && hasOrders && <Button size="sm" variant="outline" onClick={exportCsv}>Export CSV</Button>}
        </div>
        <div className="relative rounded-lg border border-border overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-secondary/60 text-left">
              <tr>
                <th className="p-3">{tx("Order", "Pedido")}</th>
                <th className="p-3">{tx("Date", "Fecha")}</th>
                {data.scope === "all" && <th className="p-3">Affiliate</th>}
                <th className="p-3">{tx("Code", "Código")}</th>
                <th className="p-3">{tx("Product sales", "Ventas de productos")}</th>
                <th className="p-3">{tx("Commission", "Comisión")}</th>
                <th className="p-3">{tx("Status", "Estado")}</th>
              </tr>
            </thead>
            <tbody>
              {!hasOrders && (
                <tr><td className="p-4 text-muted-foreground" colSpan={7}>{tx("No orders yet.", "Aún no hay pedidos.")}</td></tr>
              )}
              {(data.recent ?? []).map((r) => (
                <tr key={r.ref + r.created_at} className="border-t border-border">
                  <td className="p-3 font-mono">#{r.ref}</td>
                  <td className="p-3">{new Date(r.created_at).toLocaleDateString(locale)}</td>
                  {data.scope === "all" && <td className="p-3">{r.affiliate_name}</td>}
                  <td className="p-3 font-mono">{r.coupon_code ?? "—"}</td>
                  <td className="p-3">{money(r.net)}</td>
                  <td className={`p-3 ${r.state === "void" ? "line-through text-muted-foreground" : "font-semibold"}`}>
                    {money(r.commission)} <span className="font-normal text-xs text-muted-foreground no-underline">({Number(r.rate)}%)</span>
                  </td>
                  <td className="p-3">{stateLabel(r.state)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {tx("Showing the 25 most recent orders. Customer details are never shown here.", "Se muestran los 25 pedidos más recientes. Nunca se muestran datos de clientes.")}
        </p>
      </section>
    </>,
  );
};

export default AffiliateDashboard;
