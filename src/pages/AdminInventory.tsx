import AdminNav from "@/components/AdminNav";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { downloadCsv } from "@/lib/csv";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { products } from "@/data/products";
import { toast } from "sonner";

type Row = {
  id?: string;
  product_id: string;
  product_name: string;
  variant: string;
  quantity: number;
  low_stock_threshold: number;
  available: boolean;
  price: number;
  unit_cost: number | null;
};

const buildSkus = (): Row[] => {
  const rows: Row[] = [];
  products.forEach((p) => {
    if (p.variants?.length) {
      p.variants.forEach((v) =>
        rows.push({ product_id: p.id, product_name: p.name, variant: v.label, quantity: 0, low_stock_threshold: 5, available: true, price: v.price, unit_cost: null })
      );
    } else {
      rows.push({ product_id: p.id, product_name: p.name, variant: "", quantity: 0, low_stock_threshold: 5, available: true, price: p.price, unit_cost: null });
    }
  });
  return rows;
};

const AdminInventory = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);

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
    const { data, error } = await supabase
      .from("product_inventory")
      .select("id, product_id, product_name, variant, quantity, low_stock_threshold, available");
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    const { data: costs } = await supabase.from("product_costs").select("product_id, variant, unit_cost");
    const costMap = new Map((costs ?? []).map((c) => [`${c.product_id}::${c.variant}`, Number(c.unit_cost)]));
    const saved = new Map((data ?? []).map((r) => [`${r.product_id}::${r.variant}`, r]));
    const merged = buildSkus().map((sku) => {
      const hit = saved.get(`${sku.product_id}::${sku.variant}`);
      const k = `${sku.product_id}::${sku.variant}`;
      const base = hit ? { ...sku, ...hit, price: sku.price } : sku;
      return { ...base, unit_cost: costMap.has(k) ? costMap.get(k)! : null };
    });
    setRows(merged);
  };

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const setField = (key: string, field: "quantity" | "low_stock_threshold" | "unit_cost", value: number | null) => {
    setRows((prev) =>
      prev.map((r) => (`${r.product_id}::${r.variant}` === key ? { ...r, [field]: value } : r))
    );
  };

  const payload = (r: Row) => ({
    product_id: r.product_id,
    product_name: r.product_name,
    variant: r.variant,
    quantity: Math.max(0, Math.floor(r.quantity || 0)),
    low_stock_threshold: Math.max(0, Math.floor(r.low_stock_threshold || 0)),
    available: r.available !== false,
  });

  const costPayload = (r: Row) => ({ product_id: r.product_id, variant: r.variant, unit_cost: Math.max(0, Number(r.unit_cost) || 0), updated_at: new Date().toISOString() });
  const saveCosts = async (list: Row[]) => {
    const withCost = list.filter((r) => r.unit_cost !== null && !Number.isNaN(r.unit_cost));
    const cleared = list.filter((r) => r.unit_cost === null || Number.isNaN(r.unit_cost));
    for (const r of cleared) {
      const { error } = await supabase.from("product_costs").delete().eq("product_id", r.product_id).eq("variant", r.variant);
      if (error) return error;
    }
    if (!withCost.length) return null;
    const { error } = await supabase.from("product_costs").upsert(withCost.map(costPayload), { onConflict: "product_id,variant" });
    return error;
  };

  const saveRow = async (row: Row) => {
    const { error: e1 } = await supabase
      .from("product_inventory")
      .upsert(payload(row), { onConflict: "product_id,variant" });
    const error = e1 ?? (await saveCosts([row]));
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Saved ${row.product_name}${row.variant ? ` — ${row.variant}` : ""}`);
    if (row.available !== false && row.quantity > 0) notifyWaiting(row);
    load();
  };

  const toggleAvailable = async (row: Row) => {
    const next = { ...row, available: !(row.available !== false) };
    setRows((prev) =>
      prev.map((r) =>
        `${r.product_id}::${r.variant}` === `${row.product_id}::${row.variant}` ? next : r
      )
    );
    const { error } = await supabase
      .from("product_inventory")
      .upsert(payload(next), { onConflict: "product_id,variant" });
    if (error) {
      toast.error(error.message);
      load();
      return;
    }
    toast.success(
      `${row.product_name}${row.variant ? ` — ${row.variant}` : ""} is now ${next.available ? "available" : "temporarily unavailable"}`
    );
    if (next.available && row.quantity > 0) notifyWaiting(row);
  };

  // Emails shoppers who asked to hear when this item is back.
  const notifyWaiting = async (row: Row) => {
    const { data, error } = await supabase.functions.invoke("notify-back-in-stock", {
      body: { productId: row.product_id, variant: row.variant, productName: row.product_name },
    });
    if (error) {
      toast.error("Couldn't send back-in-stock emails");
      return;
    }
    if (data?.notified) toast.success(`Emailed ${data.notified} waiting shopper${data.notified === 1 ? "" : "s"}`);
  };

  const exportCsv = () =>
    downloadCsv(`inventory-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Product", "Dosage", "On hand", "Low-stock level", "Available", "Price", "Cost", "Profit"],
      ...rows.map((r) => [r.product_name, r.variant, r.quantity, r.low_stock_threshold, r.available !== false ? "Yes" : "No",
        r.price || "", r.unit_cost ?? "", r.unit_cost != null && r.price > 0 ? (r.price - r.unit_cost).toFixed(2) : ""]),
    ]);

  const saveAll = async () => {
    setBusy(true);
    const { error: e1 } = await supabase
      .from("product_inventory")
      .upsert(rows.map(payload), { onConflict: "product_id,variant" });
    const error = e1 ?? (await saveCosts(rows));
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("All inventory counts saved");
    load();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (lowOnly && r.quantity > r.low_stock_threshold) return false;
        if (!q) return true;
        return `${r.product_name} ${r.variant} ${r.product_id}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (a.available === false && b.available !== false) return 1;
        if (a.available !== false && b.available === false) return -1;
        return a.product_name.localeCompare(b.product_name);
      });
  }, [rows, query, lowOnly]);


  const totals = useMemo(() => {
    const units = rows.reduce((s, r) => s + (r.quantity || 0), 0);
    const low = rows.filter((r) => r.quantity <= r.low_stock_threshold).length;
    const out = rows.filter((r) => r.quantity === 0).length;
    const unavailable = rows.filter((r) => r.available === false).length;
    return { units, low, out, unavailable, skus: rows.length };
  }, [rows]);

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
        <AdminNav title="Inventory" />
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Inventory</h1>
            <p className="text-muted-foreground text-sm mt-1 print:hidden">
              Exact unit counts per product and dosage. Update the number when new stock arrives.
            </p>
            <p className="hidden print:block text-xs text-muted-foreground mt-1">
              Printed {new Date().toLocaleString()}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" onClick={load} disabled={busy}>Refresh</Button>
            <Button variant="outline" onClick={() => window.print()}>Print</Button>
            <Button variant="outline" onClick={exportCsv}>Download spreadsheet</Button>
            <Button variant="hero" onClick={saveAll} disabled={busy}>Save all</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6 print:hidden">
          {[
            { label: "SKUs tracked", value: totals.skus },
            { label: "Total units", value: totals.units },
            { label: "Low stock", value: totals.low },
            { label: "Out of stock", value: totals.out },
            { label: "Unavailable", value: totals.unavailable },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-bold mt-1">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 items-center mb-4 print:hidden">
          <Input
            aria-label="Search product or dosage"
            placeholder="Search product or dosage…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-xs"
          />
          <Button variant={lowOnly ? "hero" : "outline"} size="sm" onClick={() => setLowOnly((v) => !v)}>
            Low stock only
          </Button>
          <span className="text-xs text-muted-foreground">{filtered.length} of {rows.length} shown</span>
        </div>

        <div className="relative rounded-lg border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="p-3 font-semibold">Product</th>
                <th className="p-3 font-semibold">Dosage</th>
                <th className="p-3 font-semibold">On hand</th>
                <th className="p-3 font-semibold">Low at</th>
                <th className="p-3 font-semibold">Price</th>
                <th className="p-3 font-semibold">Cost</th>
                <th className="p-3 font-semibold">Profit / margin</th>
                <th className="p-3 font-semibold">Status</th>
                <th className="p-3 print:hidden" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const key = `${r.product_id}::${r.variant}`;
                const status = r.quantity === 0 ? "Out" : r.quantity <= r.low_stock_threshold ? "Low" : "In stock";
                return (
                  <tr key={key} className="border-t border-border">
                    <td className="p-3 font-medium">{r.product_name}</td>
                    <td className="p-3 text-muted-foreground">{r.variant || "—"}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1 print:hidden">
                        <Button size="sm" variant="outline" className="px-2" aria-label={`Remove 10 from ${r.product_name} ${r.variant}`} onClick={() => setField(key, "quantity", Math.max(0, r.quantity - 10))}>−10</Button>
                        <Button size="sm" variant="outline" className="px-2" aria-label={`Remove 1 from ${r.product_name} ${r.variant}`} onClick={() => setField(key, "quantity", Math.max(0, r.quantity - 1))}>−</Button>
                        <Input
                          type="number"
                          min={0}
                          aria-label={`On hand for ${r.product_name} ${r.variant}`}
                          value={r.quantity}
                          onChange={(e) => setField(key, "quantity", Number(e.target.value))}
                          className="w-20 text-center"
                        />
                        <Button size="sm" variant="outline" className="px-2" aria-label={`Add 1 to ${r.product_name} ${r.variant}`} onClick={() => setField(key, "quantity", r.quantity + 1)}>+</Button>
                        <Button size="sm" variant="outline" className="px-2" aria-label={`Add 10 to ${r.product_name} ${r.variant}`} onClick={() => setField(key, "quantity", r.quantity + 10)}>+10</Button>
                      </div>
                      <span className="hidden print:inline font-medium">{r.quantity}</span>

                    </td>
                    <td className="p-3">
                      <Input
                        type="number"
                        min={0}
                        aria-label={`Low stock level for ${r.product_name} ${r.variant}`}
                        value={r.low_stock_threshold}
                        onChange={(e) => setField(key, "low_stock_threshold", Number(e.target.value))}
                        className="w-16 text-center print:hidden"
                      />
                      <span className="hidden print:inline">{r.low_stock_threshold}</span>
                    </td>
                    <td className="p-3">{r.price > 0 ? `$${r.price.toFixed(2)}` : "—"}</td>
                    <td className="p-3">
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        aria-label={`Unit cost for ${r.product_name} ${r.variant}`}
                        value={r.unit_cost ?? ""}
                        onChange={(e) => setField(key, "unit_cost", e.target.value === "" ? null : Number(e.target.value))}
                        className="w-24 text-center print:hidden"
                      />
                      <span className="hidden print:inline">{r.unit_cost != null ? `$${r.unit_cost.toFixed(2)}` : "—"}</span>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {r.unit_cost != null && r.price > 0 ? (() => {
                        const profit = r.price - r.unit_cost;
                        const margin = (profit / r.price) * 100;
                        return (
                          <span className={profit < 0 ? "text-destructive font-semibold" : "font-medium"}>
                            ${profit.toFixed(2)} <span className="text-muted-foreground">({margin.toFixed(1)}%)</span>
                          </span>
                        );
                      })() : <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="p-3">
                      {r.available === false ? (
                        <span className="text-destructive font-semibold">Unavailable</span>
                      ) : (
                        <span
                          className={
                            status === "Out"
                              ? "text-destructive font-semibold"
                              : status === "Low"
                              ? "text-primary font-semibold"
                              : "text-muted-foreground"
                          }
                        >
                          {status}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right print:hidden">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant={r.available === false ? "hero" : "outline"}
                          onClick={() => toggleAvailable(r)}
                        >
                          {r.available === false ? "Make available" : "Mark unavailable"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => saveRow(r)}>Save</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default AdminInventory;
