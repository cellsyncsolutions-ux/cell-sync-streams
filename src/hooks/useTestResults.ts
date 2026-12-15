import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type TestResult = {
  id: string;
  product_id: string;
  title: string;
  file_path: string;
  batch_number: string | null;
  test_date: string | null;
  created_at: string;
};

/** All published test-result documents, newest test first. */
export const useTestResults = () =>
  useQuery({
    queryKey: ["test-results"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_documents")
        .select("id,product_id,title,file_path,batch_number,test_date,created_at")
        .order("test_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as TestResult[];
    },
  });

export const openTestResult = async (path: string) => {
  const w = window.open("", "_blank");
  const { data, error } = await supabase.storage.from("product-documents").createSignedUrl(path, 600);
  if (error || !data?.signedUrl) { w?.close(); throw error ?? new Error("No link"); }
  if (w) w.location.href = data.signedUrl; else window.location.href = data.signedUrl;
};
