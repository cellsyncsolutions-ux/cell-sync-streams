import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { products } from "@/data/products";
import ProductCard from "./ProductCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAvailability, isProductAvailable, productStatus, isVariantAvailable } from "@/hooks/useAvailability";
import { useTestResults } from "@/hooks/useTestResults";
import { bestPricePerMg, lowestPrice, matchesQuery } from "@/lib/catalog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { BUNDLE_MIN, BUNDLE_PERCENT } from "@/lib/bundle";
import { BAC_WATER_ID } from "@/lib/bac-water";

const categories = ["All", "Peptides", "Blends", "BAC Water"] as const;

const Shop = () => {
  const { t, lang } = useLanguage();
  const { map, status } = useAvailability();
  const catLabel = (c: string) =>
    c === "All" ? t("cat_all") : c === "Peptides" ? t("cat_peptides") : c === "BAC Water" ? t("cat_bac_water") : t("cat_blends");
  const [params, setParams] = useSearchParams();
  const paramCat = params.get("cat");
  const [localCat, setLocalCat] = useState("All");
  const cat =
    paramCat && (categories as readonly string[]).includes(paramCat) ? paramCat : localCat;
  const setCat = (c: string) => {
    setLocalCat(c);
    if (paramCat !== null) {
      const next = new URLSearchParams(params);
      next.delete("cat");
      setParams(next, { replace: true });
    }
  };
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "default";
  const inStockOnly = params.get("stock") === "1";
  const setParam = (k: string, v: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (v) next.set(k, v); else next.delete(k);
      return next;
    }, { replace: true });
  const setQ = (v: string) => setParam("q", v || null);
  const setSort = (v: string) => setParam("sort", v === "default" ? null : v);
  const { data: results } = useTestResults();
  const withResults = new Set((results ?? []).map((r) => r.product_id));

  const availableOf = (id: string, variants?: { label: string }[]) =>
    isProductAvailable(map, id, (variants ?? []).map((v) => v.label));

  const statusOf = (id: string, variants?: { label: string }[]) =>
    productStatus(status, id, (variants ?? []).map((v) => v.label));

  let list = products.filter((p) => (cat === "All" || p.category === cat) && matchesQuery(p, q));
  if (inStockOnly) list = list.filter((p) => availableOf(p.id, p.variants));
  if (sort === "low") list = [...list].sort((a, b) => lowestPrice(a) - lowestPrice(b));
  if (sort === "high") list = [...list].sort((a, b) => lowestPrice(b) - lowestPrice(a));
  if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "permg") list = [...list].sort((a, b) => (bestPricePerMg(a) ?? Infinity) - (bestPricePerMg(b) ?? Infinity));
  list = [...list].sort(
    (a, b) =>
      Number(availableOf(b.id, b.variants)) - Number(availableOf(a.id, a.variants))
  );


  return (
    <section id="shop" className="py-16 bg-secondary/40 scroll-mt-32">
      <div className="container">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">{t("shop_breadcrumb")}</p>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">{t("shop_title")}</h2>
        </div>

        <p role="status" className="mb-6 rounded-lg border border-border bg-card p-4 text-sm">{lang === "es" ? "Los pedidos nuevos están temporalmente pausados mientras preparamos las opciones de pago. Puedes explorar los productos y conservar tu carrito." : "New orders are temporarily paused while we prepare payment options. You can browse products and keep your cart."}</p>
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg bg-navy text-navy-foreground p-4">
          <p className="font-bold text-lg">{lang === "es" ? `Elige ${BUNDLE_MIN} productos diferentes y ahorra ${BUNDLE_PERCENT}%` : `Pick any ${BUNDLE_MIN} different products, save ${BUNDLE_PERCENT}%`}</p>
          <p className="text-sm opacity-80 sm:ml-auto">{lang === "es" ? "Se aplica automáticamente en el carrito. No se combina con cupones." : "Applied automatically in your cart. Not combined with coupons."}</p>
        </div>
        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          <aside className="space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3">{t("shop_search")}</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label={t("shop_search")}
                  placeholder={t("shop_search_placeholder")}
                  className="pl-9 bg-card"
                />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3">{t("shop_categories")}</h3>
              <ul className="space-y-1.5">
                {categories.map((c) => (
                  <li key={c}>
                    <button
                      onClick={() => setCat(c)}
                      className={`text-sm w-full text-left px-3 py-2 rounded transition-smooth ${
                        cat === c ? "bg-primary text-primary-foreground font-semibold" : "hover:bg-card text-muted-foreground"
                      }`}
                    >
                      {catLabel(c)} <span className="opacity-60">({c === "All" ? products.length : products.filter((p) => p.category === c).length})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3">{t("shop_status")}</h3>
              <div className="flex items-center gap-3 px-3">
                <Switch id="shop-in-stock" checked={inStockOnly} onCheckedChange={(v) => setParam("stock", v ? "1" : null)} />
                <Label htmlFor="shop-in-stock" className="text-sm">{lang === "es" ? "Solo disponibles" : "In stock only"}</Label>
              </div>
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-sm text-muted-foreground">
              <span>{t("shop_showing").replace("{n}", String(list.length)).replace("{total}", String(products.length))}</span>
              <select
                value={sort}
                aria-label={t("shop_sort_default")}
                onChange={(e) => setSort(e.target.value)}
                className="bg-card border border-border rounded px-3 py-1.5 text-sm"
              >
                <option value="default">{t("shop_sort_default")}</option>
                <option value="low">{t("shop_sort_low")}</option>
                <option value="high">{t("shop_sort_high")}</option>
                <option value="permg">{lang === "es" ? "Mejor precio por mg" : "Best price per mg"}</option>
                <option value="name">{lang === "es" ? "Nombre (A–Z)" : "Name (A–Z)"}</option>
              </select>
            </div>
            {list.length === 0 && (
              <p className="rounded-lg border border-border bg-card p-6 text-center text-sm">{lang === "es" ? "Ningún producto coincide. Prueba otra búsqueda o quita los filtros." : "No products match. Try another search or clear the filters."}</p>
            )}
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {list.map((p) => <ProductCard key={p.id} p={p} available={availableOf(p.id, p.variants)} status={statusOf(p.id, p.variants)} hasResults={withResults.has(p.id)} variantOk={(l) => isVariantAvailable(map, p.id, l)} waterOk={(s) => isVariantAvailable(map, BAC_WATER_ID, s)} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Shop;