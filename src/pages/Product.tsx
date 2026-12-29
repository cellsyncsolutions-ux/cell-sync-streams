import RatingBadge from "@/components/RatingBadge";
import { useCustomerText } from "@/i18n/customerText";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { products } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/i18n/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { ArrowLeft, FileText } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import ProductDocuments from "@/components/ProductDocuments";
import NotifyMe from "@/components/NotifyMe";
import RelatedProducts from "@/components/RelatedProducts";
import RecentlyViewed from "@/components/RecentlyViewed";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { Helmet } from "react-helmet-async";
import { useAvailability, isVariantAvailable, variantStatus } from "@/hooks/useAvailability";
import BacWaterSelect from "@/components/BacWaterSelect";
import { BAC_WATER_ID, isBacWater, resolveWater, WATER_ADDON_PRICE, type WaterChoice, type WaterSize } from "@/lib/bac-water";


const fmt = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`;

const Product = () => {
  const { id } = useParams();
  const { text: c, tx, es } = useCustomerText();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { t } = useLanguage();
  const { map: availabilityMap, status: availabilityStatus, loading: checkingAvailability } = useAvailability();
  const product = products.find((p) => p.id === id);
  const { record } = useRecentlyViewed();
  useEffect(() => { if (product) record(product.id); }, [product, record]);

  const variantLabels = useMemo(
    () => product?.variants?.map((v) => v.label) ?? [],
    [product]
  );

  const variantInStock = (label: string) => {
    const v = product?.variants?.find((x) => x.label === label);
    return !v?.outOfStock && isVariantAvailable(availabilityMap, product?.id ?? "", label);
  };

  const firstAvailableVariant = useMemo(() => {
    if (!product) return undefined;
    if (variantLabels.length === 0) {
      return variantInStock("") ? "" : undefined;
    }
    return variantLabels.find((label) => variantInStock(label));
  }, [product, variantLabels, availabilityMap]);

  const [variantLabel, setVariantLabel] = useState<string | undefined>(
    product?.variants?.[0]?.label
  );

  useEffect(() => {
    if (window.location.hash === "#test-results") {
      setTimeout(() => document.getElementById("test-results")?.scrollIntoView({ block: "start" }), 300);
    } else {
      window.scrollTo(0, 0);
    }
    // Default to the first in-stock variant; fall back to the first listed variant if none are available.
    if (product) {
      setVariantLabel(firstAvailableVariant ?? product.variants?.[0]?.label);
    }
  }, [id, product, firstAvailableVariant]);

  const [waterChoice, setWaterChoice] = useState<WaterChoice | undefined>();
  const takesWater = !!product && !isBacWater(product.id);
  const waterOk = (s: WaterSize) => isVariantAvailable(availabilityMap, BAC_WATER_ID, s);
  const water = takesWater ? resolveWater(waterChoice, waterOk) : undefined;

  const selectedVariant = product?.variants?.find((v) => v.label === variantLabel);
  const isAvailable = product
    ? selectedVariant
      ? variantInStock(selectedVariant.label)
      : variantInStock("")
    : true;


  const currentStatus = variantStatus(availabilityStatus, product?.id ?? "", selectedVariant?.label ?? "");
  const unavailableLabel = currentStatus === "out_of_stock" ? t("product_out_of_stock") : t("product_coming_soon");

  if (!product) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-24 text-center">
          <h1 className="text-3xl font-extrabold mb-3">{c("Product not found")}</h1>
          <p className="text-muted-foreground mb-6">{c("The product you're looking for doesn't exist.")}</p>
          <Link to="/#shop" className="text-primary hover:underline">{c("\u2190 Back to shop")}</Link>
        </div>
        <Footer />
      </main>
    );
  }

  const catLabel =
    product.category === "Peptides" ? t("cat_peptides") :
    product.category === "Blends" ? t("cat_blends") :
    product.category === "Capsules" ? t("cat_capsules") :
    product.category === "BAC Water" ? t("cat_bac_water") : product.category;

  const handleAdd = () => {
    if (checkingAvailability || selectedVariant?.outOfStock || !isAvailable) return;
    addItem(product, selectedVariant, water);
    const label = `${product.name}${selectedVariant ? ` – ${selectedVariant.label}` : ""}`;
    toast.success(tx(`${label}${water ? ` with ${water} BAC Water` : ""} added to cart`, `${label}${water ? ` con BAC Water ${water}` : ""} añadido al carrito`));
  };

  const displayPrice = (selectedVariant ? selectedVariant.price : product.price) + (water ? WATER_ADDON_PRICE[water] : 0);
  const displayOriginal = selectedVariant?.originalPrice ?? product.originalPrice;

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 transition-smooth"
        >
          <ArrowLeft className="h-4 w-4" />{c("Back")}</button>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          <div className="relative rounded-2xl overflow-hidden bg-secondary shadow-card aspect-square">
            {product.sale && isAvailable && (
              <span className="absolute top-4 left-4 z-10 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">
                {t("product_sale")}
              </span>
            )}
            {!isAvailable && (
              <span className="absolute top-4 right-4 z-10 bg-navy text-navy-foreground text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">
                {unavailableLabel}
              </span>
            )}
            <img
              src={product.image}
              alt={product.name}
              width={1024}
              height={1024}
              className="h-full w-full object-cover"
            />
          </div>


          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-3">{catLabel}</p>
            <h1 className="text-3xl md:text-5xl font-extrabold break-words mb-3">{product.name}</h1>
            <div className="mb-5 min-h-5"><RatingBadge productId={product.id} size="lg" /></div>

            {currentStatus !== "coming_soon" && <div className="mb-6">
              {displayOriginal ? (
                <>
                  <span className="text-muted-foreground line-through mr-3 text-xl">{fmt(displayOriginal)}</span>
                  <span className="text-primary font-extrabold text-3xl">{fmt(displayPrice)}</span>
                </>
              ) : (
                <span className="text-primary font-extrabold text-3xl">{fmt(displayPrice)}</span>
              )}
            </div>}

            {product.variants && product.variants.length > 0 && (
              <div className="mb-6">
                <label htmlFor="product-dosage" className="block text-sm font-medium mb-2">{takesWater ? c("Dosage") : tx("Size", "Tamaño")}</label>
                <Select value={variantLabel} onValueChange={setVariantLabel}>
                  <SelectTrigger id="product-dosage" aria-label={takesWater ? c("Dosage") : tx("Size", "Tamaño")} className="w-full md:w-64">
                    <SelectValue placeholder={c("Select dosage")} />
                  </SelectTrigger>
                  <SelectContent>
                    {product.variants.map((v) => {
                      const inStock = variantInStock(v.label);
                      const status = variantStatus(availabilityStatus, product.id, v.label);
                      const showPrice = inStock && status !== "coming_soon";
                      return (
                        <SelectItem key={v.label} value={v.label} disabled={!inStock}>
                          {v.label}{showPrice ? <> — {v.originalPrice ? <span className="text-muted-foreground line-through mr-1">{fmt(v.originalPrice)}</span> : null}{fmt(v.price)}</> : null}{!inStock ? ` (${status === "coming_soon" ? c("Coming soon") : c("Out of stock")})` : ""}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {!isAvailable && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                    <span className="h-2 w-2 rounded-full bg-destructive" aria-hidden="true" />
                    {currentStatus === "coming_soon"
                      ? c("Coming soon — this dosage is temporarily unavailable")
                      : c("Out of stock — this dosage is currently unavailable")}
                  </p>
                )}
              </div>
            )}

            {takesWater && isAvailable && (
              <div className="mb-6">
                <BacWaterSelect id="product-water" value={water ?? "none"} onChange={setWaterChoice} inStock={waterOk} />
                <p className="mt-2 text-xs text-muted-foreground">{tx("One BAC Water comes with every vial: the 3ml is free, the 10ml adds $5.50.", "Cada vial incluye una BAC Water: la de 3ml es gratis, la de 10ml añade $5.50.")}</p>
              </div>
            )}

            {!takesWater ? (
            <div className="bg-card border border-border rounded-lg p-5 mb-6 space-y-2 text-sm text-muted-foreground">
              <p>{tx("One 3ml BAC Water is included free with every peptide vial you add to your cart, or choose the 10ml for $5.50 more. You can also buy it on its own here.", "Cada vial de péptido que agregas al carrito incluye gratis una BAC Water de 3ml, o elige la de 10ml por $5.50 más. También puedes comprarla sola aquí.")}</p>
              <ul className="list-disc list-inside space-y-1">
                <li>{c("Ships within 24 hours or next business day")}</li>
              </ul>
            </div>
            ) : (
            <div className="bg-card border border-border rounded-lg p-5 mb-6 space-y-2 text-sm text-muted-foreground">
              <p>
                {tx("Research-grade", "Grado de investigación")} <strong className="text-foreground">{product.name}</strong> {tx("synthesized in ISO-certified facilities. Independently tested for purity, identity, and stability.", "sintetizado en instalaciones certificadas ISO. Probado de forma independiente para pureza, identidad y estabilidad.")}
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>{c("\u226599% verified purity")}</li>
                <li>{tx("See published test results below", "Consulta los resultados de pruebas publicados más abajo")}</li>
                <li>{c("Ships within 24 hours or next business day")}</li>
              </ul>
            </div>
            )}

            <div className="flex flex-wrap gap-3">
            <Button onClick={handleAdd} variant="hero" size="lg" className="w-full md:w-auto" disabled={selectedVariant?.outOfStock || !isAvailable || checkingAvailability}>
              {!isAvailable ? unavailableLabel : selectedVariant?.outOfStock ? c("Out of Stock") : t("product_add")}
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full md:w-auto"><a href="#test-results"><FileText className="h-4 w-4 mr-2" />{c("View test results")}</a></Button>
            </div>


            {(!isAvailable || selectedVariant?.outOfStock) && (
              <NotifyMe key={`${product.id}-${selectedVariant?.label ?? ""}`} productId={product.id} variant={selectedVariant?.label} />
            )}

            <ProductDocuments productId={product.id} />

            <div className="mt-6 rounded-lg border border-border bg-card p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider mb-3">{c("Research Resources")}</h2>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to="/research-library">{c("Learn More")}</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/research-library">{c("Research Information")}</Link>
                </Button>
                <Button asChild variant="hero" size="sm">
                  <Link to="/research-library">{c("View Research Library")}</Link>
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground italic">{c("Educational content is provided through an independent research resource. Products sold on this website are strictly for Research Use Only.")}</p>
            </div>

            <div className="mt-6 rounded-lg border border-border bg-card p-5 flex items-center gap-5">
              <div className="bg-white p-3 rounded-md shrink-0">
                <QRCodeSVG
                  value={`${typeof window !== "undefined" ? window.location.origin : "https://cellssyncsolutions.com"}/product/${product.id}`}
                  size={112}
                  title={c("QR code for this product page")}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider mb-1">{c("Scan to Share")}</h2>
                <p className="text-xs text-muted-foreground">{c("Scan this QR code with any phone camera to open this product page instantly.")}</p>
              </div>
            </div>

            <div className="text-xs text-muted-foreground mt-6 leading-relaxed space-y-3">
              <p>
                <strong className="text-foreground block mb-1">{c("Intended Use:")}</strong>{c("This product is supplied strictly for laboratory and in vitro research purposes by trained and qualified professionals. It is not approved for human or animal consumption and may not be used in the production of food, pharmaceuticals, medical devices, or cosmetic products.")}</p>
              <p>
                <strong className="text-foreground block mb-1">{c("Disclaimer:")}</strong>{c("These statements have not been reviewed or approved by the U.S. Food and Drug Administration (FDA). This material is not intended to diagnose, mitigate, treat, cure, or prevent any medical condition or disease. Users are responsible for ensuring all handling and applications comply with applicable institutional, local, and federal regulations.")}</p>
              <p>
                <strong className="text-foreground block mb-1">{c("Terms of Sale:")}</strong>{c("By placing an order with Cell Sync Solutions, the purchaser confirms they are a qualified researcher, laboratory, or authorized institution. All purchases are considered final. The buyer accepts full responsibility for the safe handling, proper use, and legal compliance associated with the product after delivery.")}</p>
            </div>
          </div>
        </div>
        <RelatedProducts productId={product.id} />
        <RecentlyViewed excludeId={product.id} />
        <Helmet>
          <title>{takesWater ? tx(`${product.name} — Research Peptide | Cell Sync Solutions`, `${product.name} — Péptido de investigación | Cell Sync Solutions`) : `${product.name} | Cell Sync Solutions`}</title>
          <meta name="description" content={`${product.name}${takesWater ? " research peptide" : ""}${product.variants?.length ? ` in ${product.variants.map((v) => v.label).join(", ")}` : ""}. ${takesWater ? "Third-party tested with COAs, shipped" : "Shipped"} from the USA. For research use only.`} />
          <link rel="canonical" href={`https://cellsyncsolutions.com/product/${product.id}`} />
          <meta property="og:title" content={`${product.name} | Cell Sync Solutions`} />
          <meta property="og:description" content={`${product.name}${takesWater ? " research peptide" : ""}. View product sizes and test results. For research use only.`} />
          <meta property="og:url" content={`https://cellsyncsolutions.com/product/${product.id}`} />
          <script type="application/ld+json">{JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            brand: { "@type": "Brand", name: "Cell Sync Solutions" },
            url: `https://cellsyncsolutions.com/product/${product.id}`,
            ...(isAvailable && displayPrice > 0
              ? { offers: { "@type": "Offer", priceCurrency: "USD", price: displayPrice, availability: "https://schema.org/InStock" } }
              : {}),
          })}</script>
        </Helmet>
      </div>
      <div className="h-20 md:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
        <div className="container flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{product.name}{selectedVariant ? ` · ${selectedVariant.label}` : ""}</p>
            {currentStatus !== "coming_soon" && isAvailable && <p className="text-sm font-bold">{fmt(displayPrice)}</p>}
          </div>
          <Button onClick={handleAdd} variant="hero" className="min-h-11 shrink-0" disabled={selectedVariant?.outOfStock || !isAvailable || checkingAvailability}>
            {!isAvailable ? unavailableLabel : t("product_add")}
          </Button>
        </div>
      </div>
      <Footer />
    </main>
  );
};

export default Product;
