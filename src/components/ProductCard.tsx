import RatingBadge from "@/components/RatingBadge";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Product } from "@/data/products";
import { useLanguage } from "@/i18n/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { FileCheck2, ShieldCheck } from "lucide-react";
import { bestPricePerMg, formatPerMg } from "@/lib/catalog";
import BacWaterSelect from "@/components/BacWaterSelect";
import { isBacWater, resolveWater, type WaterChoice, type WaterSize } from "@/lib/bac-water";

const fmt = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`;

const ProductCard = ({
  p,
  available = true,
  status = available ? "available" : "coming_soon",
  hasResults = false,
  variantOk = () => available,
  waterOk = () => true,
}: {
  p: Product;
  available?: boolean;
  status?: "available" | "out_of_stock" | "coming_soon";
  hasResults?: boolean;
  variantOk?: (label: string) => boolean;
  waterOk?: (size: WaterSize) => boolean;
}) => {
  const { t, lang } = useLanguage();
  const es = lang === "es";
  const { addItem } = useCart();
  const sellable = (p.variants ?? []).filter((v) => !v.outOfStock && v.price > 0 && variantOk(v.label));
  const [size, setSize] = useState<string | undefined>(sellable[0]?.label);
  const chosen = sellable.find((v) => v.label === size) ?? sellable[0];
  const takesWater = !isBacWater(p.id);
  const [waterChoice, setWaterChoice] = useState<WaterChoice | undefined>();
  const water = takesWater ? resolveWater(waterChoice, waterOk) : undefined;
  const waterNote = water ? (es ? ` con BAC Water ${water}` : ` with ${water} BAC Water`) : "";
  const unavailableLabel = status === "out_of_stock" ? t("product_out_of_stock") : t("product_coming_soon");
  const catLabel =
    p.category === "Peptides" ? t("cat_peptides") :
    p.category === "Blends" ? t("cat_blends") :
    p.category === "Capsules" ? t("cat_capsules") :
    p.category === "BAC Water" ? t("cat_bac_water") : p.category;
  const perMg = status === "coming_soon" ? null : bestPricePerMg(p);

  const handleAdd = () => {
    if (!available) return;
    if (p.variants?.length) {
      if (!chosen) return;
      addItem(p, chosen, water);
      toast.success(es ? `${p.name} – ${chosen.label}${waterNote} añadido al carrito` : `${p.name} – ${chosen.label}${waterNote} added to cart`);
    } else {
      addItem(p, undefined, water);
      toast.success(es ? `${p.name}${waterNote} añadido al carrito` : `${p.name}${waterNote} added to cart`);
    }
  };

  const priceBlock = () => {
    if (chosen) {
      return (
        <>
          {chosen.originalPrice && <span className="text-muted-foreground line-through mr-2 text-sm">{fmt(chosen.originalPrice)}</span>}
          <span className="text-primary font-bold text-lg">{fmt(chosen.price)}</span>
        </>
      );
    }
    const vis = (p.variants ?? []).filter((v) => !v.outOfStock);
    if (!vis.length) return p.variants?.length ? null : <span className="text-primary font-bold text-lg">{fmt(p.price)}</span>;
    const min = Math.min(...vis.map((v) => v.price));
    return <span className="text-primary font-bold text-lg">{es ? "Desde " : "From "}{fmt(min)}</span>;
  };

  return (
  <article className="group flex flex-col rounded-lg border border-border bg-card overflow-hidden shadow-card transition-smooth hover:-translate-y-1 hover:shadow-glow">
    <Link to={`/product/${p.id}`} className="relative aspect-square bg-secondary overflow-hidden block">
      {p.sale && available && (
        <span className="absolute top-3 left-3 z-10 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
          {t("product_sale")}
        </span>
      )}
      {!available && (
        <span className="absolute top-3 right-3 z-10 bg-navy text-navy-foreground text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
          {unavailableLabel}
        </span>
      )}
      <img
        src={p.image}
        alt={p.name}
        loading="lazy"
        width={768}
        height={768}
        className={`h-full w-full object-cover transition-smooth group-hover:scale-105 ${available ? "" : "opacity-50 grayscale"}`}
      />
    </Link>

    <div className="flex flex-1 flex-col p-5 text-center">
      <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{catLabel}</p>
      <Link to={`/product/${p.id}`} className="block hover:text-primary transition-smooth">
        <h3 className="font-semibold text-base mb-2 min-h-[3rem] leading-snug">{p.name}</h3>
      </Link>
      <div className="mb-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-semibold">
        {takesWater && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5"><ShieldCheck className="h-3 w-3 text-primary" />≥99%</span>}
        {hasResults && (
          <Link to={`/product/${p.id}#test-results`} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 hover:underline">
            <FileCheck2 className="h-3 w-3 text-primary" />{es ? "Resultados publicados" : "Test results"}
          </Link>
        )}
      </div>
      <div className="mb-1 flex justify-center empty:hidden"><RatingBadge productId={p.id} /></div>
      {status !== "coming_soon" && <div className="mb-1">{priceBlock()}</div>}
      {perMg !== null && <p className="mb-3 text-xs text-muted-foreground">{es ? "Desde" : "As low as"} {formatPerMg(perMg)}</p>}
      {available && sellable.length > 1 && (
        <div role="radiogroup" aria-label={es ? `Tamaño de ${p.name}` : `${p.name} size`} className="mb-3 flex flex-wrap justify-center gap-1.5">
          {sellable.map((v) => (
            <button
              key={v.label}
              type="button"
              role="radio"
              aria-checked={chosen?.label === v.label}
              onClick={() => setSize(v.label)}
              className={`min-h-9 rounded-md border px-2.5 text-xs font-semibold transition-smooth ${chosen?.label === v.label ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
      <div className="mt-auto">
      {takesWater && available && chosen && (
        <div className="mb-3 text-left">
          <BacWaterSelect id={`water-${p.id}`} value={water ?? "none"} onChange={setWaterChoice} inStock={waterOk} compact />
        </div>
      )}
      {!available || (p.variants?.length && !chosen) ? (
        <Button variant="outline" size="sm" className="w-full" disabled>
          {unavailableLabel}
        </Button>
      ) : (
        <Button onClick={handleAdd} variant="hero" size="sm" className="w-full" aria-label={`${t("product_add")}: ${p.name}${chosen ? ` ${chosen.label}` : ""}`}>
          {t("product_add")}
        </Button>
      )}
      </div>
    </div>
  </article>
  );
};

export default ProductCard;
