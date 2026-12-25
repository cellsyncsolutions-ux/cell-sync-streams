import { Star } from "lucide-react";
import { useProductRatings } from "@/hooks/useProductRatings";
import { useLanguage } from "@/i18n/LanguageContext";

/** Shows nothing until at least one real order containing this product has been rated. */
const RatingBadge = ({ productId, size = "sm" }: { productId: string; size?: "sm" | "lg" }) => {
  const { data } = useProductRatings();
  const { lang } = useLanguage();
  const rating = data?.[productId];
  if (!rating || rating.reviews < 1) return null;
  const es = lang === "es";
  const label = es
    ? `${rating.average.toFixed(1)} de 5 según ${rating.reviews} ${rating.reviews === 1 ? "pedido calificado" : "pedidos calificados"}`
    : `${rating.average.toFixed(1)} out of 5 from ${rating.reviews} rated ${rating.reviews === 1 ? "order" : "orders"}`;
  return (
    <p className={`inline-flex items-center gap-1 ${size === "lg" ? "text-sm" : "text-xs"} text-muted-foreground`} aria-label={label}>
      <Star className={`${size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"} fill-primary text-primary`} aria-hidden="true" />
      <span className="font-semibold text-foreground" aria-hidden="true">{rating.average.toFixed(1)}</span>
      <span aria-hidden="true">({rating.reviews}{size === "lg" ? (es ? ` ${rating.reviews === 1 ? "pedido calificado" : "pedidos calificados"}` : ` rated ${rating.reviews === 1 ? "order" : "orders"}`) : ""})</span>
    </p>
  );
};

export default RatingBadge;
