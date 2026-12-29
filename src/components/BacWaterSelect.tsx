import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/i18n/LanguageContext";
import { WATER_ADDON_PRICE, WATER_SIZES, type WaterChoice, type WaterSize } from "@/lib/bac-water";

/** The BAC Water that comes with a peptide: free 3ml, 10ml for an upcharge, or none. */
const BacWaterSelect = ({ id, value, onChange, inStock, compact = false }: {
  id: string;
  value: WaterChoice;
  onChange: (v: WaterChoice) => void;
  inStock: (size: WaterSize) => boolean;
  compact?: boolean;
}) => {
  const es = useLanguage().lang === "es";
  const price = (s: WaterSize) => (WATER_ADDON_PRICE[s] > 0 ? `+$${WATER_ADDON_PRICE[s].toFixed(2)}` : es ? "Gratis" : "Free");
  return (
    <div>
      <label htmlFor={id} className={compact ? "mb-1 block text-xs font-semibold" : "mb-2 block text-sm font-medium"}>
        {es ? "BAC Water incluida" : "BAC Water included"}
      </label>
      <Select value={value} onValueChange={(v) => onChange(v as WaterChoice)}>
        <SelectTrigger id={id} className={compact ? "h-9 w-full text-xs" : "w-full md:w-64"}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {WATER_SIZES.map((s) => (
            <SelectItem key={s} value={s} disabled={!inStock(s)}>
              {s} — {inStock(s) ? price(s) : es ? "Agotado" : "Out of stock"}
            </SelectItem>
          ))}
          <SelectItem value="none">{es ? "Sin BAC Water" : "No BAC Water"}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default BacWaterSelect;
