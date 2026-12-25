import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";

const NotFound = () => {
  const location = useLocation();
  const { lang } = useLanguage();
  const tx = (en: string, es: string) => (lang === "es" ? es : en);

  useEffect(() => {
    console.warn("Page not found:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="min-h-screen bg-background">
      <Helmet>
        <title>{tx("Page not found", "Página no encontrada")} | Cell Sync Solutions</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <Navbar />
      <section className="container max-w-2xl py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3">404</p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">{tx("We can't find that page", "No encontramos esa página")}</h1>
        <p className="text-muted-foreground mb-8">
          {tx("The link may be old or mistyped. These will get you back on track.", "El enlace puede ser antiguo o estar mal escrito. Estas opciones te ayudarán a continuar.")}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="hero"><Link to="/#shop">{tx("Browse the shop", "Ver la tienda")}</Link></Button>
          <Button asChild variant="outline"><Link to="/test-results">{tx("Test results", "Resultados de pruebas")}</Link></Button>
          <Button asChild variant="outline"><Link to="/faq">FAQ</Link></Button>
          <Button asChild variant="outline"><Link to="/contact">{tx("Contact us", "Contáctanos")}</Link></Button>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default NotFound;
