import { useEffect, useRef, useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const CartReminderConsent = () => {
  const { user } = useAuth();
  const { items } = useCart();
  const { lang } = useLanguage();
  const es = lang === "es";
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const lastSent = useRef("");
  const payload = JSON.stringify(items.map(({ productId, name, price, quantity, water }) => ({ productId, name, price, quantity, ...(water ? { water } : {}) })));

  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase.from("marketing_carts").select("consent_at").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (active) setEnabled(Boolean(data?.consent_at));
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!enabled || !user || payload === lastSent.current) return;
    const timer = window.setTimeout(async () => {
      const { error } = await supabase.functions.invoke("marketing-cart", { body: { action: "track", items: JSON.parse(payload) } });
      if (!error) lastSent.current = payload;
      else console.error("Could not update cart reminder", error instanceof FunctionsHttpError ? await error.context.text() : error.message);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [enabled, payload, user]);

  const enable = async () => {
    setBusy(true);
    const { error } = await supabase.functions.invoke("marketing-cart", { body: { action: "opt_in", items: JSON.parse(payload) } });
    setBusy(false);
    if (error) {
      console.error("Cart reminder opt-in failed", error instanceof FunctionsHttpError ? await error.context.text() : error.message);
      toast.error(es ? "No se pudo activar el recordatorio. Puedes seguir comprando." : "Couldn't enable reminders. You can still check out.");
      return;
    }
    lastSent.current = payload;
    setEnabled(true);
  };

  if (enabled) return <p className="text-xs text-muted-foreground">{es ? "Recordatorios por correo activados. Puedes cancelar la suscripción en cualquier correo de marketing." : "Email cart reminders enabled. Unsubscribe in any marketing email."}</p>;
  if (!items.length) return null;
  return (
    <div className="flex items-start gap-3">
      <Checkbox id="cart-reminder-consent" checked={false} disabled={busy} onCheckedChange={(checked) => { if (checked) void enable(); }} />
      <Label htmlFor="cart-reminder-consent" className="text-sm font-normal leading-5">
        {es ? "Envíenme recordatorios de mi carrito por correo (opcional). Puedo cancelar la suscripción en cualquier momento." : "Email me reminders about my cart (optional). I can unsubscribe at any time."}
      </Label>
    </div>
  );
};

export default CartReminderConsent;