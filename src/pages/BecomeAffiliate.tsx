import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { BarChart3, Link2, Tag } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMetadata from "@/components/PageMetadata";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";

const BecomeAffiliate = () => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const tx = (en: string, sp: string) => (es ? sp : en);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const inFlight = useRef(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return;
    const f = new FormData(e.currentTarget);
    const body = {
      name: String(f.get("name") ?? "").trim(),
      email: String(f.get("email") ?? "").trim(),
      phone: String(f.get("phone") ?? "").trim(),
      audience: String(f.get("audience") ?? "").trim(),
      message: String(f.get("message") ?? "").trim(),
      website: String(f.get("website") ?? ""),
    };
    if (!body.name || !/^\S+@\S+\.\S+$/.test(body.email) || body.audience.length < 3) {
      toast.error(tx("Please add your name, a valid email and where you'll share your code.", "Agrega tu nombre, un correo válido y dónde compartirás tu código."));
      return;
    }
    inFlight.current = true;
    setSending(true);
    const { data, error } = await supabase.functions.invoke("affiliate-apply", { body });
    inFlight.current = false;
    setSending(false);
    if (error || !data?.ok) {
      toast.error(tx("We couldn't send your application. Please try again.", "No pudimos enviar tu solicitud. Inténtalo de nuevo."));
      return;
    }
    setSent(true);
  };

  const points = [
    { icon: Tag, title: tx("Your own code", "Tu propio código"), body: tx("Approved affiliates get a personal discount code for their audience.", "Los afiliados aprobados reciben un código de descuento personal para su audiencia.") },
    { icon: Link2, title: tx("A link and QR code", "Un enlace y código QR"), body: tx("Share a link that applies your code automatically at checkout.", "Comparte un enlace que aplica tu código automáticamente al pagar.") },
    { icon: BarChart3, title: tx("Your own dashboard", "Tu propio panel"), body: tx("See orders placed with your code, your commission and your payments.", "Consulta los pedidos con tu código, tu comisión y tus pagos.") },
  ];

  return (
    <main className="min-h-screen bg-background">
      <PageMetadata title={tx("Become an affiliate", "Hazte afiliado")} description="Apply to the Cell Sync Solutions affiliate program: a personal code, a share link and a dashboard for your commission. Research use only." path="/become-an-affiliate" />
      <Navbar />
      <div className="container max-w-3xl py-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">{tx("Become an affiliate", "Hazte afiliado")}</h1>
        <p className="text-muted-foreground mb-8">
          {tx("Earn commission on product sales made with your code. Apply below and we'll review your application.", "Gana comisión por las ventas de productos hechas con tu código. Envía tu solicitud y la revisaremos.")}
        </p>

        <ul className="grid gap-3 sm:grid-cols-3 mb-8">
          {points.map((p) => (
            <li key={p.title} className="rounded-lg border border-border bg-card p-4">
              <p.icon className="h-5 w-5 text-primary mb-2" aria-hidden="true" />
              <h2 className="font-bold mb-1">{p.title}</h2>
              <p className="text-sm text-muted-foreground">{p.body}</p>
            </li>
          ))}
        </ul>

        <div className="rounded-lg border border-border bg-secondary p-4 text-sm mb-8">
          <p className="font-semibold mb-1">{tx("How commission works", "Cómo funciona la comisión")}</p>
          <p className="text-muted-foreground">
            {tx(
              "Commission is based on product sales after discounts. Shipping is not included, canceled or refunded orders earn nothing, and your own orders earn no commission. Your rate is confirmed when you're approved.",
              "La comisión se basa en las ventas de productos después de descuentos. El envío no se incluye, los pedidos cancelados o reembolsados no generan comisión y tus propios pedidos tampoco. Tu porcentaje se confirma cuando te aprobamos.",
            )}
          </p>
          <p className="text-muted-foreground mt-2">
            {tx(
              "All products are for research use only. Affiliates may not make health, treatment or usage claims.",
              "Todos los productos son solo para uso en investigación. Los afiliados no pueden hacer afirmaciones de salud, tratamiento o uso.",
            )}
          </p>
        </div>

        {sent ? (
          <div role="status" className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-xl font-bold mb-2">{tx("Application received", "Solicitud recibida")}</h2>
            <p className="text-muted-foreground mb-4">{tx("Thank you. We'll review it and reply to the email address you gave.", "Gracias. La revisaremos y responderemos al correo que indicaste.")}</p>
            <Button asChild variant="hero"><Link to="/">{tx("Back to home", "Volver al inicio")}</Link></Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-card p-6" noValidate>
            <h2 className="text-xl font-bold">{tx("Apply", "Solicitar")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="apply-name">{tx("Name", "Nombre")}</Label>
                <Input id="apply-name" name="name" autoComplete="name" required maxLength={100} />
              </div>
              <div>
                <Label htmlFor="apply-email">{tx("Email", "Correo electrónico")}</Label>
                <Input id="apply-email" name="email" type="email" autoComplete="email" required maxLength={255} />
              </div>
            </div>
            <div>
              <Label htmlFor="apply-phone">{tx("Phone (optional)", "Teléfono (opcional)")}</Label>
              <Input id="apply-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} />
            </div>
            <div>
              <Label htmlFor="apply-audience">{tx("Where will you share your code?", "¿Dónde compartirás tu código?")}</Label>
              <Textarea id="apply-audience" name="audience" rows={3} required maxLength={500} />
            </div>
            <div>
              <Label htmlFor="apply-message">{tx("Anything else? (optional)", "¿Algo más? (opcional)")}</Label>
              <Textarea id="apply-message" name="message" rows={3} maxLength={2000} />
            </div>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="apply-website">Website</label>
              <input id="apply-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <Button type="submit" variant="hero" disabled={sending}>{sending ? tx("Sending…", "Enviando…") : tx("Send application", "Enviar solicitud")}</Button>
            <p className="text-xs text-muted-foreground">
              {tx("Already an affiliate? ", "¿Ya eres afiliado? ")}
              <Link to="/affiliate" className="underline">{tx("Open your dashboard", "Abre tu panel")}</Link>.
            </p>
          </form>
        )}
      </div>
      <Footer />
    </main>
  );
};

export default BecomeAffiliate;
