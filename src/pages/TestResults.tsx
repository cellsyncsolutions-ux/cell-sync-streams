import { useSearchParams, Link } from "react-router-dom";
import { FileText, Search } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMetadata from "@/components/PageMetadata";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { products } from "@/data/products";
import { useLanguage } from "@/i18n/LanguageContext";
import { openTestResult, useTestResults } from "@/hooks/useTestResults";

const TestResults = () => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const { data, isLoading, isError, refetch } = useTestResults();
  const nameOf = (id: string) => products.find((p) => p.id === id)?.name ?? id;
  const needle = q.toLowerCase().replace(/[^a-z0-9]/g, "");
  const rows = (data ?? []).filter((r) =>
    !needle || [nameOf(r.product_id), r.title, r.batch_number ?? ""].some((f) => f.toLowerCase().replace(/[^a-z0-9]/g, "").includes(needle))
  );
  const covered = new Set((data ?? []).map((r) => r.product_id));
  const missing = products.filter((p) => !covered.has(p.id));
  const fmtDate = (d: string | null) => d ? new Date(`${d}T00:00:00`).toLocaleDateString(es ? "es-US" : "en-US", { year: "numeric", month: "short", day: "numeric" }) : "—";
  const open = async (path: string) => {
    try { await openTestResult(path); } catch { toast.error(es ? "No se pudo abrir el documento" : "Could not open document"); }
  };

  return (
    <main className="min-h-screen bg-background">
      <PageMetadata title={es ? "Resultados de pruebas" : "Test Results Library"} description="Search published Cell Sync Solutions test-result documents by product or batch number. For research use only." path="/test-results" />
      <Navbar />
      <div className="container py-12 max-w-5xl">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">{es ? "Resultados de pruebas" : "Test results"}</h1>
        <p className="text-muted-foreground mb-8 max-w-2xl">{es ? "Busca por producto o número de lote y abre el documento publicado. Solo mostramos documentos reales cargados por nuestro equipo." : "Search by product or batch number and open the published document. We only show genuine documents uploaded by our team."}</p>
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setParams((prev) => { const n = new URLSearchParams(prev); if (e.target.value) n.set("q", e.target.value); else n.delete("q"); return n; }, { replace: true })}
            placeholder={es ? "Producto o número de lote" : "Product or batch number"}
            aria-label={es ? "Buscar resultados" : "Search test results"}
            className="pl-9"
          />
        </div>
        {isLoading && <p role="status" className="text-sm text-muted-foreground">{es ? "Cargando resultados…" : "Loading results…"}</p>}
        {isError && (
          <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm">
            {es ? "No pudimos cargar los resultados." : "We couldn't load the results."}{" "}
            <Button variant="link" className="p-0 h-auto" onClick={() => refetch()}>{es ? "Reintentar" : "Try again"}</Button>
          </div>
        )}
        {!isLoading && !isError && (
          rows.length === 0 ? (
            <p className="rounded-lg border border-border bg-card p-6 text-sm">{es ? "No hay resultados que coincidan." : "No matching results."}</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
              {rows.map((r) => (
                <li key={r.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${r.product_id}`} className="font-semibold hover:underline">{nameOf(r.product_id)}</Link>
                    <p className="text-sm text-muted-foreground truncate">{r.title}</p>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-6 text-sm sm:w-64">
                    <dt className="text-muted-foreground">{es ? "Lote" : "Batch"}</dt><dd>{r.batch_number || "—"}</dd>
                    <dt className="text-muted-foreground">{es ? "Fecha" : "Tested"}</dt><dd>{fmtDate(r.test_date)}</dd>
                  </dl>
                  <Button variant="outline" size="sm" className="min-h-11" onClick={() => open(r.file_path)}>
                    <FileText className="h-4 w-4 mr-2" />{es ? "Abrir PDF" : "Open PDF"}
                  </Button>
                </li>
              ))}
            </ul>
          )
        )}
        {!isLoading && !isError && missing.length > 0 && !q && (
          <p className="mt-6 text-sm text-muted-foreground">
            {es ? "Aún no hay documentos publicados para: " : "Documents not yet published for: "}
            {missing.map((p) => p.name).join(", ")}.{" "}
            <a className="underline" href="mailto:support@cellsyncsolutions.com">{es ? "Solicitar resultados" : "Request results"}</a>
          </p>
        )}
      </div>
      <Footer />
    </main>
  );
};

export default TestResults;
