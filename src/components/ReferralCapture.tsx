import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { cleanReferralCode, saveReferralCode } from "@/lib/referral";
import { useLanguage } from "@/i18n/LanguageContext";

/** Remembers the code from an affiliate's share link (?code=XXXX) and tidies it out of the address bar. */
const ReferralCapture = () => {
  const [params, setParams] = useSearchParams();
  const { lang } = useLanguage();
  const raw = params.get("code");

  useEffect(() => {
    if (raw === null) return;
    const code = cleanReferralCode(raw);
    if (code) {
      saveReferralCode(code);
      toast.success(lang === "es" ? `El código ${code} se aplicará al pagar` : `Code ${code} will be applied at checkout`);
    }
    setParams((prev) => { const next = new URLSearchParams(prev); next.delete("code"); return next; }, { replace: true });
  }, [raw, lang, setParams]);

  return null;
};

export default ReferralCapture;
