import { Link } from "react-router-dom";
import { FlaskConical, MapPin, Clock, Truck, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

const TrustStrip = () => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const items = [
    { icon: FlaskConical, label: es ? "Probado por terceros" : "Third-party tested" },
    { icon: MapPin, label: es ? "Enviado desde EE. UU." : "Ships from the USA" },
    { icon: ShieldCheck, label: es ? "Pureza verificada ≥99%" : "≥99% verified purity" },
    { icon: Clock, label: es ? "Envío en 24 h o el siguiente día hábil" : "Ships in 24h or next business day" },
    { icon: Truck, label: es ? "Envío gratis desde $200" : "Free shipping over $200" },
  ];
  return (
    <section aria-label={es ? "Por qué confiar en nosotros" : "Why shop with us"} className="border-y border-border bg-secondary/60">
      <div className="container py-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <ul className="grid grid-cols-2 md:flex md:flex-wrap gap-x-8 gap-y-3">
          {items.map((i) => (
            <li key={i.label} className="flex items-center gap-2 text-sm font-semibold">
              <i.icon className="h-4 w-4 text-primary shrink-0" />
              {i.label}
            </li>
          ))}
        </ul>
        <Link to="/test-results" className="text-sm font-semibold text-primary hover:underline">
          {es ? "Ver resultados de pruebas →" : "See our test results →"}
        </Link>
      </div>
    </section>
  );
};

export default TrustStrip;
