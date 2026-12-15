import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const AdminPromo = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [form, setForm] = useState({ id: "", message_en: "", message_es: "", link_path: "", ends_at: "", active: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/auth", { replace: true }); return; }
    supabase.from("user_roles").select("role").eq("user_id", user.id).then(({ data }) => setIsAdmin(!!data?.some((r) => r.role === "admin")));
  }, [user, loading, navigate]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-site-promo"],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("site_promos").select("*").order("updated_at", { ascending: false }).limit(1);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  useEffect(() => {
    if (data) setForm({ id: data.id, message_en: data.message_en, message_es: data.message_es ?? "", link_path: data.link_path ?? "", ends_at: toLocal(data.ends_at), active: data.active });
  }, [data]);

  const save = async () => {
    if (!form.message_en.trim()) { toast.error("Add an English message"); return; }
    const link = form.link_path.trim();
    if (link && (!link.startsWith("/") || link.startsWith("//"))) { toast.error("Link must be a page on this site, starting with /"); return; }
    setSaving(true);
    const row = {
      message_en: form.message_en.trim(),
      message_es: form.message_es.trim() || null,
      link_path: link || null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      active: form.active,
      updated_at: new Date().toISOString(),
    };
    const { error } = form.id
      ? await supabase.from("site_promos").update(row).eq("id", form.id)
      : await supabase.from("site_promos").insert(row);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(form.active ? "Deal banner is live" : "Deal banner saved (hidden)");
    qc.invalidateQueries({ queryKey: ["admin-site-promo"] });
    qc.invalidateQueries({ queryKey: ["site-promo"] });
  };

  if (loading || isAdmin === null || (isAdmin && isLoading)) return <p className="p-8">Loading…</p>;
  if (!isAdmin) return <div className="p-8"><p className="mb-4">Admins only.</p><Link to="/" className="underline">Home</Link></div>;

  return (
    <main className="container max-w-2xl py-10">
      <Link to="/admin" className="text-sm text-muted-foreground hover:underline">← Admin</Link>
      <h1 className="text-3xl font-extrabold mt-2 mb-2">Deals banner</h1>
      <p className="text-sm text-muted-foreground mb-6">Shows at the very top of every page. Add an end time to show a countdown; it hides itself when time runs out.</p>
      <div className="space-y-5 rounded-lg border border-border bg-card p-6">
        <div><Label htmlFor="promo-en">Message (English)</Label><Input id="promo-en" maxLength={140} value={form.message_en} onChange={(e) => setForm({ ...form, message_en: e.target.value })} placeholder="Holiday sale: free shipping over $150" /></div>
        <div><Label htmlFor="promo-es">Message (Spanish, optional)</Label><Input id="promo-es" maxLength={140} value={form.message_es} onChange={(e) => setForm({ ...form, message_es: e.target.value })} /></div>
        <div><Label htmlFor="promo-link">Link (optional, e.g. /#shop or /product/bpc-157)</Label><Input id="promo-link" value={form.link_path} onChange={(e) => setForm({ ...form, link_path: e.target.value })} /></div>
        <div><Label htmlFor="promo-end">Ends at (optional)</Label><Input id="promo-end" type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} /></div>
        <div className="flex items-center gap-3"><Switch id="promo-active" checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /><Label htmlFor="promo-active">Show banner on the website</Label></div>
        <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
      </div>
    </main>
  );
};

export default AdminPromo;
