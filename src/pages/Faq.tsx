import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMetadata from "@/components/PageMetadata";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useLanguage } from "@/i18n/LanguageContext";

type QA = { q: [string, string]; a: [string, string] };
const faqs: QA[] = [
  { q: ["Can I place an order right now?", "¿Puedo hacer un pedido ahora?"], a: ["New orders are temporarily paused while we prepare payment options. You can browse, save items in your cart, and we'll reopen ordering soon.", "Los pedidos nuevos están temporalmente pausados mientras preparamos las opciones de pago. Puedes explorar y guardar productos en tu carrito; pronto reabriremos los pedidos."] },
  { q: ["How fast do orders ship?", "¿Qué tan rápido se envían los pedidos?"], a: ["Orders ship within 24 hours or the next business day from the USA. Shipping options and prices are shown at checkout based on your ZIP code.", "Los pedidos se envían en 24 horas o el siguiente día hábil desde EE. UU. Las opciones y precios de envío se muestran al pagar según tu código postal."] },
  { q: ["Is shipping free?", "¿El envío es gratis?"], a: ["USPS Ground Advantage is free on merchandise totals of $200 or more.", "USPS Ground Advantage es gratis en compras de $200 o más."] },
  { q: ["Where can I see test results?", "¿Dónde veo los resultados de pruebas?"], a: ["Every published document is on our Test Results page and on each product page, with batch number and test date when available.", "Cada documento publicado está en nuestra página de Resultados de pruebas y en la página de cada producto, con número de lote y fecha cuando están disponibles."] },
  { q: ["How do rewards work?", "¿Cómo funcionan las recompensas?"], a: ["You earn 20 points per dollar spent on merchandise, plus a bonus for every full $100 in an order. See the Rewards page for details.", "Ganas 20 puntos por cada dólar en productos, más un bono por cada $100 completos en un pedido. Consulta la página de Recompensas."] },
  { q: ["Can you tell me how to use a product?", "¿Pueden decirme cómo usar un producto?"], a: ["No. All products are for research use only. We cannot provide instructions or advice on any form of use.", "No. Todos los productos son solo para investigación. No podemos dar instrucciones ni consejos sobre ninguna forma de uso."] },
  { q: ["What is your refund policy?", "¿Cuál es su política de reembolso?"], a: ["Please read our Refund Policy for the full terms.", "Lee nuestra Política de reembolso para conocer los términos completos."] },
  { q: ["How do I contact you?", "¿Cómo los contacto?"], a: ["Use our Contact page or email support@cellsyncsolutions.com and our team will reply.", "Usa nuestra página de Contacto o escribe a support@cellsyncsolutions.com y nuestro equipo responderá."] },
];

const Faq = () => {
  const { lang } = useLanguage();
  const i = lang === "es" ? 1 : 0;
  return (
    <main className="min-h-screen bg-background">
      <PageMetadata title={i ? "Preguntas frecuentes" : "FAQ"} description="Answers about ordering, shipping, test results, and rewards at Cell Sync Solutions. Research use only." path="/faq" />
      <Navbar />
      <div className="container py-12 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-8">{i ? "Preguntas frecuentes" : "Frequently asked questions"}</h1>
        <Accordion type="single" collapsible className="rounded-lg border border-border bg-card px-5">
          {faqs.map((f, n) => (
            <AccordionItem key={n} value={`q${n}`}>
              <AccordionTrigger className="text-left">{f.q[i]}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {f.a[i]}
                {n === 3 && <> <Link className="underline" to="/test-results">{i ? "Ver resultados" : "View test results"}</Link></>}
                {(n === 1 || n === 2) && <> <Link className="underline" to="/shipping-policy">{i ? "Política de envíos" : "Shipping Policy"}</Link></>}
                {n === 4 && <> <Link className="underline" to="/rewards">{i ? "Recompensas" : "Rewards"}</Link></>}
                {n === 6 && <> <Link className="underline" to="/refund-policy">{i ? "Política de reembolso" : "Refund Policy"}</Link></>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      <Footer />
    </main>
  );
};

export default Faq;
