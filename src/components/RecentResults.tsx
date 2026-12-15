import { Link } from "react-router-dom";
import { FileCheck2 } from "lucide-react";
import { useTestResults } from "@/hooks/useTestResults";
import { products } from "@/data/products";
import { useLanguage } from "@/i18n/LanguageContext";

/** Scrolling strip of the latest published test results (only real uploaded documents). */
const RecentResults = () => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const { data } = useTestResults();
  const items = (data ?? []).slice(0, 12).map((r) => ({ ...r, name: products.find((p) => p.id === r.product_id)?.name ?? r.title }));
  if (!items.length) return null;
  const fmtDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(es ? "es-US" : "en-US", { month: "short", day: "numeric", year: "numeric" });
  const Row = ({ hidden }: { hidden?: boolean }) => (
    <ul className="flex shrink-0 gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((r) => (
        <li key={r.id + (hidden ? "-dup" : "")} className="flex items-center gap-2 whitespace-nowrap text-sm">
          <FileCheck2 className="h-4 w-4 text-primary" />
          <Link to={`/product/${r.product_id}#test-results`} tabIndex={hidden ? -1 : undefined} className="font-semibold hover:underline">{r.name}</Link>
          {r.batch_number && <span className="text-muted-foreground">· {es ? "Lote" : "Batch"} {r.batch_number}</span>}
          {r.test_date && <span className="text-muted-foreground">· {fmtDate(r.test_date)}</span>}
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={es ? "Resultados de pruebas recientes" : "Recent test results"} className="border-b border-border bg-card py-3 overflow-hidden">
      <div className="flex w-max animate-marquee motion-reduce:animate-none hover:[animation-play-state:paused]">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
};

export default RecentResults;
