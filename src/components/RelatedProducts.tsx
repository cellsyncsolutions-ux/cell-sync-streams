import { Link } from "react-router-dom";
import { products } from "@/data/products";
import { relatedProductIds } from "@/data/related";
import { useLanguage } from "@/i18n/LanguageContext";

const RelatedProducts = ({ productId }: { productId: string }) => {
  const { lang } = useLanguage();
  const list = relatedProductIds(productId)
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <h2 className="text-xl font-bold mb-5">{lang === "es" ? "Comprados juntos con frecuencia" : "Frequently bought together"}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {list.map((p) => (
          <Link key={p!.id} to={`/product/${p!.id}`} className="group rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 transition-smooth">
            <img src={p!.image} alt={p!.name} className="aspect-square w-full object-cover" loading="lazy" />
            <div className="p-3">
              <p className="text-sm font-semibold group-hover:text-primary transition-smooth">{p!.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;
