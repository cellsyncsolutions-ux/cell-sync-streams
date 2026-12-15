import { useCallback, useEffect, useState } from "react";

const KEY = "css_recently_viewed_v1";
const read = (): string[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
};

/** Product IDs this browser viewed recently, newest first (display convenience only). */
export const useRecentlyViewed = () => {
  const [ids, setIds] = useState<string[]>(read);
  useEffect(() => {
    const on = (e: StorageEvent) => e.key === KEY && setIds(read());
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
  const record = useCallback((id: string) => {
    const next = [id, ...read().filter((x) => x !== id)].slice(0, 8);
    localStorage.setItem(KEY, JSON.stringify(next));
    setIds(next);
  }, []);
  return { ids, record };
};
