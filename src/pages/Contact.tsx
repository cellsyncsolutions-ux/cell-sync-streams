import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMetadata from "@/components/PageMetadata";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";

const TOPICS: [string, string, string][] = [
  ["general", "General question", "Pregunta general"],
  ["order", "An order", "Un pedido"],
  ["shipping", "Shipping", "Envío"],
  ["test-results", "Test results", "Resultados de pruebas"],
  ["wholesale", "Wholesale", "Mayoreo"],
  ["other", "Something else", "Otro tema"],
];

const Contact = () => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const tx = (en: string, sp: string) => (es ? sp : en);
  const [topic, setTopic] = useState("general");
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
      orderRef: String(f.get("orderRef") ?? "").trim(),
      message: String(f.get("message") ?? "").trim(),
      website: String(f.get("website") ?? ""),
      topic,
      lang: es ? "es" : "en",
    };
    if (!body.name || !/^\S+@\S+\.\S+$/.test(body.email) || body.message.length < 5) {
      toast.error(tx("Please add your name, a valid email and a message.", "Agrega tu nombre, un correo válido y un mensaje."));
      return;
    }
    inFlight.current = true;
    setSending(true);
    const { data, error } = await supabase.functions.invoke("contact-submit", { body });
    inFlight.current = false;
    setSending(false);
    if (error || !data?.ok) {
      toast.error(tx("We couldn't send your message. Please try again, or email support@cellsyncsolutions.com.", "No pudimos enviar tu mensaje. Inténtalo de nuevo o escribe a support@cellsyncsolutions.com."));
      return;
    }
    setSent(true);
  };

  return (
    <main className="min-h-screen bg-background">
      <PageMetadata title={tx("Contact us", "Contáctanos")} description="Send Cell Sync Solutions a message about an order, shipping, test results or wholesale. Research use only; we cannot give usage advice." path="/contact" />
      <Navbar />
      <div className="container max-w-2xl py-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">{tx("Contact us", "Contáctanos")}</h1>
        <p className="text-muted-foreground mb-2">
          {tx("Send us a message and our team will reply by email.", "Envíanos un mensaje y nuestro equipo responderá por correo.")}
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          {tx("All products are for research use only. We cannot provide instructions or advice on any form of use.", "Todos los productos son solo para uso en investigación. No podemos dar instrucciones ni consejos sobre ninguna forma de uso.")}
        </p>

        {sent ? (
          <div role="status" className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-xl font-bold mb-2">{tx("Message sent", "Mensaje enviado")}</h2>
            <p className="text-muted-foreground mb-4">{tx("Thank you. We'll reply to the email address you gave.", "Gracias. Responderemos al correo que indicaste.")}</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setSent(false)}>{tx("Send another message", "Enviar otro mensaje")}</Button>
              <Button asChild variant="hero"><Link to="/#shop">{tx("Back to the shop", "Volver a la tienda")}</Link></Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-card p-6" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="contact-name">{tx("Name", "Nombre")}</Label>
                <Input id="contact-name" name="name" autoComplete="name" required maxLength={100} />
              </div>
              <div>
                <Label htmlFor="contact-email">{tx("Email", "Correo electrónico")}</Label>
                <Input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={255} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="contact-topic">{tx("Topic", "Tema")}</Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger id="contact-topic"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TOPICS.map(([value, en, sp]) => <SelectItem key={value} value={value}>{es ? sp : en}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="contact-order">{tx("Order number (optional)", "Número de pedido (opcional)")}</Label>
                <Input id="contact-order" name="orderRef" maxLength={40} />
              </div>
            </div>
            <div>
              <Label htmlFor="contact-message">{tx("Message", "Mensaje")}</Label>
              <Textarea id="contact-message" name="message" rows={6} required maxLength={4000} />
            </div>
            {/* Hidden from people; bots tend to fill it in. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <Button type="submit" variant="hero" disabled={sending}>{sending ? tx("Sending…", "Enviando…") : tx("Send message", "Enviar mensaje")}</Button>
            <p className="text-xs text-muted-foreground">
              {tx("We use your details only to answer your message. See our ", "Usamos tus datos solo para responder tu mensaje. Consulta nuestra ")}
              <Link to="/privacy" className="underline">{tx("Privacy Policy", "Política de privacidad")}</Link>.
            </p>
          </form>
        )}

        <p className="mt-6 text-sm text-muted-foreground">
          {tx("Prefer email? Write to ", "¿Prefieres el correo? Escribe a ")}
          <a href="mailto:support@cellsyncsolutions.com" className="underline">support@cellsyncsolutions.com</a>.
        </p>
      </div>
      <Footer />
    </main>
  );
};

export default Contact;
