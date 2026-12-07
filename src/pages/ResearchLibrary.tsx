import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import PageMetadata from "@/components/PageMetadata";
import { useLanguage } from "@/i18n/LanguageContext";

const LIBRARY_URL = "https://peptide-res-73eea6b2.vibepreview.com";
const DISCLAIMER = {
  en: "Educational content is provided through an independent research resource. Products sold on this website are strictly for Research Use Only.",
  es: "El contenido educativo se ofrece a través de un recurso de investigación independiente. Los productos vendidos en este sitio son estrictamente solo para uso en investigación.",
};

const ResearchLibrary = () => {
  const { lang } = useLanguage();
  const tx = (en: string, sp: string) => (lang === "es" ? sp : en);
  return (
  <main className="min-h-screen bg-background">
    <PageMetadata title="Peptide Research Library" description="Peptide reference literature and research resources from Cell Sync Solutions. Educational information only; products are for research use only." path="/research-library" />
    <Navbar />
    <section className="container py-20 md:py-28 max-w-3xl">
      <p className="text-xs text-muted-foreground mb-4">
        <Link to="/" className="hover:text-primary">{tx("Home", "Inicio")}</Link> / {tx("Research Library", "Biblioteca de investigación")}
      </p>
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6">
        <BookOpen className="h-3.5 w-3.5 text-primary" />
        {tx("Research Library", "Biblioteca de investigación")}
      </div>
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
        {tx("Peptide Research Library", "Biblioteca de investigación de péptidos")}
      </h1>
      <p className="text-lg text-muted-foreground leading-relaxed mb-4">
        {tx("Access an independent, continuously updated educational resource covering peptide science, research methodologies, and reference literature. The library is hosted externally and curated to support qualified researchers exploring the current state of peptide investigation.", "Accede a un recurso educativo independiente y actualizado continuamente sobre la ciencia de los péptidos, metodologías de investigación y literatura de referencia. La biblioteca está alojada externamente y curada para apoyar a investigadores calificados que exploran el estado actual de la investigación de péptidos.")}
      </p>
      <p className="text-base text-muted-foreground leading-relaxed mb-8">
        {tx("Click below to open the Peptide Research Library in a new tab.", "Haz clic abajo para abrir la Biblioteca de investigación de péptidos en una pestaña nueva.")}
      </p>

      <Button asChild variant="hero" size="lg" className="gap-2 font-bold">
        <a href={LIBRARY_URL} target="_blank" rel="noopener noreferrer">
          {tx("View Research Library", "Ver biblioteca de investigación")} <ArrowRight className="h-4 w-4" />
        </a>
      </Button>

      <p className="mt-6 text-xs text-muted-foreground italic max-w-2xl">
        {DISCLAIMER[lang === "es" ? "es" : "en"]}
      </p>
    </section>
    <Footer />
  </main>
  );
};

export default ResearchLibrary;