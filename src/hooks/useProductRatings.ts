import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ProductRating = { average: number; reviews: number };

/** Public average order rating per product. Empty until real orders have been rated. */
export const useProductRatings = () =>
  useQuery({
    queryKey: ["product-ratings"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("product_rating_summary");
      if (error) throw error;
      const map: Record<string, ProductRating> = {};
      (data ?? []).forEach((r) => { map[r.product_id] = { average: Number(r.average), reviews: Number(r.reviews) }; });
      return map;
    },
  });
