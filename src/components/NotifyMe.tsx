import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";

const NotifyMe = ({ productId, variant }: { productId: string; variant?: string }) => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean) || clean.length > 254) {
      toast.error(es ? "Ingresa un correo válido" : "Please enter a valid email");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("back_in_stock_requests").insert({ product_id: productId, variant: variant ?? "", email: clean });
    setBusy(false);
    // A duplicate means they're already on the list — treat as success.
    if (error && error.code !== "23505") {
      toast.error(es ? "No se pudo guardar. Inténtalo de nuevo." : "Couldn't save that. Please try again.");
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <p className="mt-4 rounded-md border border-border bg-secondary px-4 py-3 text-sm">
        {es ? "¡Listo! Te enviaremos un correo cuando esté disponible." : "You're on the list — we'll email you when it's available."}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-lg border border-border bg-card p-4">
      <label htmlFor="notify-email" className="block text-sm font-semibold mb-2">
        {es ? "Avísame cuando esté disponible" : "Notify me when available"}
      </label>
      <div className="flex gap-2">
        <Input id="notify-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
        <Button type="submit" disabled={busy}>{es ? "Avisarme" : "Notify me"}</Button>
      </div>
    </form>
  );
};

export default NotifyMe;
