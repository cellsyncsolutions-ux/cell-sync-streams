import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";

const left = (end: number, now: number) => {
  const s = Math.max(0, Math.floor((end - now) / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m ${sec}s`;
};

/** Owner-controlled deals banner with an optional countdown. */
const PromoBanner = () => {
  const { lang } = useLanguage();
  const [now, setNow] = useState(Date.now());
  const [hidden, setHidden] = useState<string | null>(() => sessionStorage.getItem("css_promo_hidden"));
  const { data } = useQuery({
    queryKey: ["site-promo"],
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("site_promos").select("id,message_en,message_es,link_path,ends_at").eq("active", true).order("updated_at", { ascending: false }).limit(1);
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const end = data?.ends_at ? new Date(data.ends_at).getTime() : null;
  useEffect(() => {
    if (!end) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [end]);
  if (!data || hidden === data.id || (end && end <= now)) return null;
  const msg = lang === "es" && data.message_es ? data.message_es : data.message_en;
  const body = (
    <>
      <span>{msg}</span>
      {end && <span className="ml-2 rounded bg-navy-foreground/15 px-2 py-0.5 font-mono tabular-nums">{lang === "es" ? "Termina en" : "Ends in"} {left(end, now)}</span>}
    </>
  );
  return (
    <div className="bg-navy text-navy-foreground border-b border-navy-foreground/15" role="region" aria-label={lang === "es" ? "Oferta" : "Current deal"}>
      <div className="container flex items-center justify-center gap-3 py-2 text-xs md:text-sm font-semibold">
        {data.link_path ? <Link to={data.link_path} className="hover:underline text-center">{body}</Link> : <p className="text-center">{body}</p>}
        <button aria-label={lang === "es" ? "Cerrar oferta" : "Dismiss deal"} className="p-1 opacity-70 hover:opacity-100" onClick={() => { sessionStorage.setItem("css_promo_hidden", data.id); setHidden(data.id); }}>
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default PromoBanner;
