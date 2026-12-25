import AdminNav from "@/components/AdminNav";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Trash2, Plus, Copy, BarChart3, Mail, FileText, DollarSign } from "lucide-react";

type Affiliate = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  commission_rate: number;
  active: boolean;
  invited_at: string | null;
};

type Application = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  audience: string | null;
  message: string | null;
  created_at: string;
};

type Stats = { orders: number; revenue: number; earned: number; pending: number; paid: number; hasAccount: boolean };
const NO_STATS: Stats = { orders: 0, revenue: 0, earned: 0, pending: 0, paid: 0, hasAccount: false };
const today = () => new Date().toISOString().slice(0, 10);

type Coupon = {
  id: string;
  code: string;
  affiliate_id: string | null;
  discount_percent: number;
  max_uses: number | null;
  times_used: number;
  expires_at: string | null;
  active: boolean;
  first_order_only: boolean;
};

const AdminAffiliates = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orderStats, setOrderStats] = useState<Record<string, Stats>>({});
  const [applications, setApplications] = useState<Application[]>([]);
  const [working, setWorking] = useState<string | null>(null);
  const [payFor, setPayFor] = useState<string | null>(null);
  const [payout, setPayout] = useState({ amount: "", paid_at: today(), method: "", note: "" });
  const [query, setQuery] = useState("");

  const [newAff, setNewAff] = useState({ name: "", email: "", phone: "", commission_rate: 10 });
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    affiliate_id: "",
    discount_percent: 10,
    max_uses: "",
    expires_at: "",
    first_order_only: false,
  });

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/auth", { replace: true });
      return;
    }
    (async () => {
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      setIsAdmin(!!roles?.some((r) => r.role === "admin"));
    })();
  }, [user, loading, navigate]);

  const load = async () => {
    setBusy(true);
    const [a, c, o, ap] = await Promise.all([
      supabase.from("affiliates").select("*").order("created_at", { ascending: false }),
      supabase.from("coupons").select("*").order("created_at", { ascending: false }),
      supabase.rpc("affiliate_dashboard", {}),
      supabase.from("affiliate_applications").select("id, name, email, phone, audience, message, created_at").eq("status", "pending").order("created_at", { ascending: false }).limit(100),
    ]);
    setBusy(false);
    if (a.error) return toast.error(a.error.message);
    if (c.error) return toast.error(c.error.message);
    if (o.error) toast.error(`Couldn't load sales totals: ${o.error.message}`);
    if (ap.error) toast.error(`Couldn't load applications: ${ap.error.message}`);
    setApplications((ap.data ?? []) as Application[]);
    setAffiliates((a.data ?? []) as Affiliate[]);
    setCoupons((c.data ?? []) as Coupon[]);
    // Totals come from the same server calculation the affiliates see:
    // product sales after discounts, no shipping, canceled/refunded excluded.
    const stats: Record<string, Stats> = {};
    const rows = ((o.data as { affiliates?: { id: string; orders: number; net_sales: number; commission_earned: number; commission_pending: number; commission_paid: number; has_account: boolean | null }[] } | null)?.affiliates) ?? [];
    rows.forEach((r) => {
      stats[r.id] = { orders: Number(r.orders), revenue: Number(r.net_sales), earned: Number(r.commission_earned), pending: Number(r.commission_pending), paid: Number(r.commission_paid ?? 0), hasAccount: !!r.has_account };
    });
    setOrderStats(stats);
  };

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const addAffiliate = async () => {
    if (!newAff.name.trim()) return toast.error("Name is required");
    const { error } = await supabase.from("affiliates").insert({
      name: newAff.name.trim(),
      email: newAff.email.trim() || null,
      phone: newAff.phone.trim() || null,
      commission_rate: Number(newAff.commission_rate) || 0,
    });
    if (error) return toast.error(error.message);
    setNewAff({ name: "", email: "", phone: "", commission_rate: 10 });
    toast.success("Affiliate added");
    load();
  };

  const updateAffiliate = async (id: string, patch: Partial<Affiliate>) => {
    setAffiliates((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    const { error } = await supabase.from("affiliates").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    if (patch.active === false) {
      const off = coupons.filter((c) => c.affiliate_id === id && c.active).length;
      toast.success(off ? `Affiliate turned off — ${off} coupon code${off === 1 ? "" : "s"} turned off too` : "Affiliate turned off");
      load();
    } else if (patch.active === true) {
      toast.success("Affiliate turned on — switch their coupon codes back on below");
    }
  };

  const sendInvite = async (a: Affiliate) => {
    if (!a.email) return toast.error("Add an email address for this affiliate first");
    if (!confirm(`Email ${a.name} (${a.email}) a link to their dashboard?`)) return;
    setWorking(`invite-${a.id}`);
    const { data, error } = await supabase.functions.invoke("affiliate-invite", { body: { affiliateId: a.id } });
    setWorking(null);
    if (error) return toast.error("Couldn't send the invitation. Please try again.");
    if (!data?.sent) {
      return toast.error(
        data?.reason === "inactive" ? "Turn this affiliate on before inviting them"
          : data?.reason === "no_email" ? "This affiliate's email address isn't valid"
          : data?.reason === "recipient_suppressed" ? "This address has unsubscribed or bounced, so the email wasn't sent"
          : "The invitation wasn't sent",
      );
    }
    toast.success(`Invitation sent to ${a.email}`);
    load();
  };

  const sendStatement = async (a: Affiliate) => {
    if (!a.email) return toast.error("Add an email address for this affiliate first");
    if (!confirm(`Email ${a.name} their summary for last month?`)) return;
    setWorking(`statement-${a.id}`);
    const { data, error } = await supabase.functions.invoke("affiliate-statement", { body: { affiliateId: a.id } });
    setWorking(null);
    if (error) return toast.error("Couldn't send the summary. Please try again.");
    if (!data?.sent) return toast.error(data?.reason === "recipient_suppressed" ? "This address has unsubscribed or bounced, so the email wasn't sent" : "The summary wasn't sent");
    toast.success(`Summary for ${data.month} sent to ${a.email}`);
  };

  const recordPayout = async (a: Affiliate) => {
    const amount = Math.round(Number(payout.amount) * 100) / 100;
    if (!(amount > 0)) return toast.error("Enter the amount you paid");
    if (!payout.paid_at) return toast.error("Choose the date you paid");
    const balance = Math.max(0, (orderStats[a.id]?.earned ?? 0) - (orderStats[a.id]?.paid ?? 0));
    if (amount > balance + 0.005 && !confirm(`$${amount.toFixed(2)} is more than the $${balance.toFixed(2)} currently owed to ${a.name}. Record it anyway?`)) return;
    setWorking(`pay-${a.id}`);
    const { error } = await supabase.from("affiliate_payouts").insert({
      affiliate_id: a.id, amount, paid_at: payout.paid_at,
      method: payout.method.trim() || null, note: payout.note.trim() || null, created_by: user?.id ?? null,
    });
    setWorking(null);
    if (error) return toast.error(error.message);
    toast.success(`Recorded $${amount.toFixed(2)} paid to ${a.name}`);
    setPayFor(null);
    setPayout({ amount: "", paid_at: today(), method: "", note: "" });
    load();
  };

  // Approving adds the applicant as an affiliate at 10%; you still create their code and send the invitation.
  const approveApplication = async (app: Application) => {
    setWorking(`app-${app.id}`);
    const existing = affiliates.find((a) => (a.email ?? "").trim().toLowerCase() === app.email.trim().toLowerCase());
    let affiliateId = existing?.id ?? null;
    if (!affiliateId) {
      const { data, error } = await supabase.from("affiliates")
        .insert({ name: app.name, email: app.email, phone: app.phone, commission_rate: 10, notes: app.audience ? `Applied online. Shares at: ${app.audience}`.slice(0, 500) : "Applied online." })
        .select("id").single();
      if (error || !data) { setWorking(null); return toast.error(error?.message ?? "Couldn't add the affiliate"); }
      affiliateId = data.id;
    }
    const { error } = await supabase.from("affiliate_applications").update({ status: "approved", affiliate_id: affiliateId, reviewed_at: new Date().toISOString() }).eq("id", app.id);
    setWorking(null);
    if (error) return toast.error(error.message);
    toast.success(existing ? `${app.name} is already an affiliate — application closed` : `${app.name} added as an affiliate. Create their code, then send the invitation.`);
    load();
  };

  const declineApplication = async (app: Application) => {
    if (!confirm(`Decline the application from ${app.name}? They are not emailed.`)) return;
    const { error } = await supabase.from("affiliate_applications").update({ status: "declined", reviewed_at: new Date().toISOString() }).eq("id", app.id);
    if (error) return toast.error(error.message);
    toast.success("Application declined");
    load();
  };

  const removeAffiliate = async (id: string) => {
    const target = affiliates.find((a) => a.id === id);
    if (!confirm(`Remove ${target?.name ?? "this affiliate"}? Their payment history is removed too, and their codes stop crediting anyone.`)) return;
    const { error } = await supabase.from("affiliates").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Affiliate removed");
    load();
  };

  const addCoupon = async () => {
    const code = newCoupon.code.trim().toUpperCase();
    if (!code) return toast.error("Coupon code is required");
    const pct = Number(newCoupon.discount_percent);
    if (!(pct > 0 && pct <= 100)) return toast.error("Discount must be between 1 and 100");
    const { error } = await supabase.from("coupons").insert({
      code,
      affiliate_id: newCoupon.affiliate_id || null,
      discount_percent: pct,
      max_uses: newCoupon.max_uses ? Number(newCoupon.max_uses) : null,
      expires_at: newCoupon.expires_at ? new Date(newCoupon.expires_at).toISOString() : null,
      first_order_only: newCoupon.first_order_only,
    });
    if (error) return toast.error(error.message);
    setNewCoupon({ code: "", affiliate_id: "", discount_percent: 10, max_uses: "", expires_at: "", first_order_only: false });
    toast.success("Coupon created");
    load();
  };

  const updateCoupon = async (id: string, patch: Partial<Coupon>) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    const { error } = await supabase.from("coupons").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  };

  const removeCoupon = async (id: string) => {
    if (!confirm("Delete this coupon code? Customers will no longer be able to use it.")) return;
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Coupon deleted");
    load();
  };

  const filteredAffiliates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return affiliates;
    return affiliates.filter((a) => `${a.name} ${a.email ?? ""}`.toLowerCase().includes(q));
  }, [affiliates, query]);

  if (loading || isAdmin === null) {
    return <main className="min-h-screen grid place-items-center">Loading…</main>;
  }
  if (!isAdmin) {
    return (
      <main className="min-h-screen grid place-items-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Admins only</h1>
          <p className="text-muted-foreground mb-6">Your account doesn't have admin access.</p>
          <Link to="/" className="text-primary hover:underline">← Back to home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container py-8 md:py-10">
        <AdminNav title="Affiliates & coupons" />
        <div className="flex flex-wrap items-start justify-between gap-4 mt-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Affiliates & Coupons</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage partners and the discount codes customers enter at checkout.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="hero">
              <Link to="/affiliate"><BarChart3 className="h-4 w-4 mr-1" aria-hidden="true" /> Affiliate dashboard</Link>
            </Button>
            <Button variant="outline" onClick={load} disabled={busy}>Refresh</Button>
          </div>
        </div>

        {applications.length > 0 && (
          <section className="rounded-lg border border-primary/40 bg-card p-5 mb-8" aria-labelledby="applications-heading">
            <h2 id="applications-heading" className="font-bold mb-1">New applications ({applications.length})</h2>
            <p className="text-xs text-muted-foreground mb-4">Sent from the "Become an affiliate" page. Approving adds them as an affiliate at 10% commission.</p>
            <ul className="space-y-3">
              {applications.map((app) => (
                <li key={app.id} className="rounded-md border border-border p-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold break-words">{app.name}</p>
                      <p className="text-xs text-muted-foreground break-all">{app.email}{app.phone ? ` · ${app.phone}` : ""} · {new Date(app.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="hero" disabled={working === `app-${app.id}`} onClick={() => approveApplication(app)}>Approve</Button>
                      <Button size="sm" variant="outline" onClick={() => declineApplication(app)}>Decline</Button>
                    </div>
                  </div>
                  {app.audience && <p className="mt-2 text-sm whitespace-pre-wrap break-words"><span className="font-semibold">Shares at:</span> {app.audience}</p>}
                  {app.message && <p className="mt-1 text-sm whitespace-pre-wrap break-words text-muted-foreground">{app.message}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Add affiliate */}
        <section className="rounded-lg border border-border bg-card p-5 mb-8">
          <h2 className="font-bold mb-4">Add affiliate</h2>
          <div className="grid gap-3 md:grid-cols-5">
            <div className="md:col-span-2">
              <Label htmlFor="aff-name">Name</Label>
              <Input id="aff-name" value={newAff.name} onChange={(e) => setNewAff({ ...newAff, name: e.target.value })} maxLength={100} />
            </div>
            <div>
              <Label htmlFor="aff-email">Email</Label>
              <Input id="aff-email" value={newAff.email} onChange={(e) => setNewAff({ ...newAff, email: e.target.value })} maxLength={150} />
            </div>
            <div>
              <Label htmlFor="aff-phone">Phone</Label>
              <Input id="aff-phone" value={newAff.phone} onChange={(e) => setNewAff({ ...newAff, phone: e.target.value })} maxLength={40} />
            </div>
            <div>
              <Label htmlFor="aff-rate">Commission %</Label>
              <Input
                id="aff-rate"
                type="number"
                min={0}
                max={100}
                value={newAff.commission_rate}
                onChange={(e) => setNewAff({ ...newAff, commission_rate: Number(e.target.value) })}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Affiliates open their own dashboard by signing in to the site with this email address.
          </p>
          <Button variant="hero" className="mt-4" onClick={addAffiliate}>
            <Plus className="h-4 w-4 mr-1" /> Add affiliate
          </Button>
        </section>

        <Input
          aria-label="Search affiliates"
          placeholder="Search affiliates…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-xs mb-4"
        />

        {/* Affiliates list */}
        <section className="space-y-3 mb-10">
          {filteredAffiliates.length === 0 && (
            <p className="text-muted-foreground text-sm">No affiliates yet.</p>
          )}
          {filteredAffiliates.map((a) => {
            const stats = orderStats[a.id] ?? NO_STATS;
            const codes = coupons.filter((c) => c.affiliate_id === a.id);
            const balance = Math.max(0, stats.earned - stats.paid);
            return (
              <div key={a.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold break-words">{a.name}</p>
                    <p className="text-xs text-muted-foreground break-all">{a.email || "No email"} · {a.phone || "No phone"}</p>
                    <p className="text-xs mt-1">
                      {stats.hasAccount
                        ? <span className="font-semibold">Has an account — can open their dashboard</span>
                        : <span className="text-destructive font-semibold">No account yet — can't see their dashboard</span>}
                      {a.invited_at && <span className="text-muted-foreground"> · invited {new Date(a.invited_at).toLocaleDateString()}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Label htmlFor={`rate-${a.id}`} className="text-xs">Commission %</Label>
                    <Input
                      id={`rate-${a.id}`}
                      type="number"
                      min={0}
                      max={100}
                      className="w-20 h-8"
                      value={a.commission_rate}
                      onChange={(e) => updateAffiliate(a.id, { commission_rate: Number(e.target.value) })}
                    />
                    <Label htmlFor={`active-${a.id}`} className="text-xs">Active</Label>
                    <Switch id={`active-${a.id}`} checked={a.active} onCheckedChange={(v) => updateAffiliate(a.id, { active: v })} />
                    <Button size="sm" variant="ghost" aria-label={`Remove affiliate ${a.name}`} onClick={() => removeAffiliate(a.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-5">
                  <div><dt className="text-xs text-muted-foreground">Orders</dt><dd className="font-semibold">{stats.orders}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Product sales</dt><dd className="font-semibold">${stats.revenue.toFixed(2)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Commission earned</dt><dd className="font-semibold">${stats.earned.toFixed(2)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Paid</dt><dd className="font-semibold">${stats.paid.toFixed(2)}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Balance owed</dt><dd className="font-extrabold">${balance.toFixed(2)}</dd></div>
                </dl>
                {stats.pending > 0 && <p className="text-xs text-muted-foreground mt-1">${stats.pending.toFixed(2)} more is on orders that aren't paid yet.</p>}

                {codes.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {codes.map((c) => (
                      <span key={c.id} className={`text-xs rounded bg-secondary px-2 py-1 font-mono ${c.active ? "" : "line-through text-muted-foreground"}`}>
                        {c.code} · {c.discount_percent}%{c.active ? "" : " (off)"}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline"><Link to={`/affiliate?affiliate=${a.id}`}><BarChart3 className="h-4 w-4 mr-1" aria-hidden="true" />View dashboard</Link></Button>
                  <Button size="sm" variant="outline" onClick={() => { setPayFor(payFor === a.id ? null : a.id); setPayout({ amount: balance > 0 ? balance.toFixed(2) : "", paid_at: today(), method: "", note: "" }); }} aria-expanded={payFor === a.id}>
                    <DollarSign className="h-4 w-4 mr-1" aria-hidden="true" />Record payment
                  </Button>
                  <Button size="sm" variant="outline" disabled={working === `invite-${a.id}`} onClick={() => sendInvite(a)}>
                    <Mail className="h-4 w-4 mr-1" aria-hidden="true" />{working === `invite-${a.id}` ? "Sending…" : a.invited_at ? "Send invite again" : "Send invite"}
                  </Button>
                  <Button size="sm" variant="outline" disabled={working === `statement-${a.id}`} onClick={() => sendStatement(a)}>
                    <FileText className="h-4 w-4 mr-1" aria-hidden="true" />{working === `statement-${a.id}` ? "Sending…" : "Email last month's summary"}
                  </Button>
                </div>

                {payFor === a.id && (
                  <div className="mt-3 rounded-md border border-border p-3">
                    <p className="text-sm font-semibold mb-2">Record a payment to {a.name}</p>
                    <div className="grid gap-3 sm:grid-cols-4">
                      <div>
                        <Label htmlFor={`pay-amount-${a.id}`}>Amount ($)</Label>
                        <Input id={`pay-amount-${a.id}`} type="number" min={0.01} step="0.01" value={payout.amount} onChange={(e) => setPayout({ ...payout, amount: e.target.value })} />
                      </div>
                      <div>
                        <Label htmlFor={`pay-date-${a.id}`}>Date paid</Label>
                        <Input id={`pay-date-${a.id}`} type="date" value={payout.paid_at} onChange={(e) => setPayout({ ...payout, paid_at: e.target.value })} />
                      </div>
                      <div>
                        <Label htmlFor={`pay-method-${a.id}`}>How (optional)</Label>
                        <Input id={`pay-method-${a.id}`} placeholder="Zelle, check…" maxLength={60} value={payout.method} onChange={(e) => setPayout({ ...payout, method: e.target.value })} />
                      </div>
                      <div>
                        <Label htmlFor={`pay-note-${a.id}`}>Note (optional)</Label>
                        <Input id={`pay-note-${a.id}`} maxLength={300} value={payout.note} onChange={(e) => setPayout({ ...payout, note: e.target.value })} />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">This only records a payment you already made; it doesn't send money. {a.name} sees it on their dashboard.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" variant="hero" disabled={working === `pay-${a.id}`} onClick={() => recordPayout(a)}>Save payment</Button>
                      <Button size="sm" variant="ghost" onClick={() => setPayFor(null)}>Cancel</Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Coupons */}
        <section className="rounded-lg border border-border bg-card p-5 mb-6">
          <h2 className="font-bold mb-4">Create coupon code</h2>
          <div className="grid gap-3 md:grid-cols-5">
            <div>
              <Label htmlFor="coupon-code">Code</Label>
              <Input
                id="coupon-code"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                maxLength={32}
                placeholder="PARTNER10"
              />
            </div>
            <div>
              <Label htmlFor="coupon-affiliate">Affiliate</Label>
              <select
                id="coupon-affiliate"
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={newCoupon.affiliate_id}
                onChange={(e) => setNewCoupon({ ...newCoupon, affiliate_id: e.target.value })}
              >
                <option value="">— none —</option>
                {affiliates.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="coupon-discount">Discount %</Label>
              <Input
                id="coupon-discount"
                type="number"
                min={1}
                max={100}
                value={newCoupon.discount_percent}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount_percent: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="coupon-max">Max uses</Label>
              <Input
                id="coupon-max"
                type="number"
                min={1}
                placeholder="unlimited"
                value={newCoupon.max_uses}
                onChange={(e) => setNewCoupon({ ...newCoupon, max_uses: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="coupon-expires">Expires</Label>
              <Input
                id="coupon-expires"
                type="date"
                value={newCoupon.expires_at}
                onChange={(e) => setNewCoupon({ ...newCoupon, expires_at: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Switch id="coupon-first" checked={newCoupon.first_order_only} onCheckedChange={(v) => setNewCoupon({ ...newCoupon, first_order_only: v })} />
            <Label htmlFor="coupon-first">First order only — a customer who has ordered before can't use it</Label>
          </div>
          <Button variant="hero" className="mt-4" onClick={addCoupon}>
            <Plus className="h-4 w-4 mr-1" /> Create coupon
          </Button>
        </section>

        <div className="relative rounded-lg border border-border overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-secondary/60">
              <tr className="text-left">
                <th className="p-3">Code</th>
                <th className="p-3">Affiliate</th>
                <th className="p-3">Discount</th>
                <th className="p-3">Uses</th>
                <th className="p-3">Expires</th>
                <th className="p-3">First order only</th>
                <th className="p-3">Active</th>
                <th className="p-3"><span className="sr-only">Delete</span></th>
              </tr>
            </thead>
            <tbody>
              {coupons.length === 0 && (
                <tr><td className="p-4 text-muted-foreground" colSpan={8}>No coupons yet.</td></tr>
              )}
              {coupons.map((c) => (
                <tr key={c.id} className="border-t border-border">
                  <td className="p-3 font-mono font-bold">
                    <button
                      className="inline-flex items-center gap-1 hover:text-primary"
                      aria-label={`Copy code ${c.code}`}
                      onClick={() => {
                        navigator.clipboard.writeText(c.code);
                        toast.success("Code copied");
                      }}
                    >
                      {c.code} <Copy className="h-3 w-3" />
                    </button>
                  </td>
                  <td className="p-3">{affiliates.find((a) => a.id === c.affiliate_id)?.name ?? "—"}</td>
                  <td className="p-3">
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      aria-label={`Discount percent for ${c.code}`}
                      className="w-20 h-8"
                      value={c.discount_percent}
                      onChange={(e) => updateCoupon(c.id, { discount_percent: Number(e.target.value) })}
                    />
                  </td>
                  <td className="p-3">{c.times_used}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                  <td className="p-3">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "—"}</td>
                  <td className="p-3">
                    <Switch aria-label={`${c.code} first order only`} checked={c.first_order_only} onCheckedChange={(v) => updateCoupon(c.id, { first_order_only: v })} />
                  </td>
                  <td className="p-3">
                    <Switch aria-label={`${c.code} active`} checked={c.active} onCheckedChange={(v) => updateCoupon(c.id, { active: v })} />
                  </td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="ghost" aria-label={`Delete coupon ${c.code}`} onClick={() => removeCoupon(c.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default AdminAffiliates;
