import { Link } from "react-router-dom";
import { products } from "@/data/products";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { useLanguage } from "@/i18n/LanguageContext";

const RecentlyViewed = ({ excludeId }: { excludeId?: string }) => {
  const { lang } = useLanguage();
  const { ids } = useRecentlyViewed();
  const list = ids.filter((i) => i !== excludeId).map((i) => products.find((p) => p.id === i)).filter(Boolean).slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="mt-14">
      <h2 className="text-xl font-bold mb-5">{lang === "es" ? "Vistos recientemente" : "Recently viewed"}</h2>
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
        {list.map((p) => (
          <Link key={p!.id} to={`/product/${p!.id}`} className="snap-start shrink-0 w-36 rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 transition-smooth">
            <img src={p!.image} alt={p!.name} className="aspect-square w-full object-cover" loading="lazy" />
            <p className="p-2 text-sm font-semibold truncate">{p!.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;
