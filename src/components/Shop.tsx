import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { products } from "@/data/products";
import ProductCard from "./ProductCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAvailability, isProductAvailable, productStatus } from "@/hooks/useAvailability";

const categories = ["All", "Peptides", "Blends"] as const;

const Shop = () => {
  const { t, lang } = useLanguage();
  const { map, status } = useAvailability();
  const catLabel = (c: string) =>
    c === "All" ? t("cat_all") : c === "Peptides" ? t("cat_peptides") : t("cat_blends");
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
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("default");

  const availableOf = (id: string, variants?: { label: string }[]) =>
    isProductAvailable(map, id, (variants ?? []).map((v) => v.label));

  const statusOf = (id: string, variants?: { label: string }[]) =>
    productStatus(status, id, (variants ?? []).map((v) => v.label));

  let list = products.filter((p) => (cat === "All" || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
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
        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          <aside className="space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3">{t("shop_search")}</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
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
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li className="px-3">{t("shop_in_stock")}</li>
                <li className="px-3">{t("shop_out_stock")}</li>
              </ul>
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
              </select>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {list.map((p) => <ProductCard key={p.id} p={p} available={availableOf(p.id, p.variants)} status={statusOf(p.id, p.variants)} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Shop;