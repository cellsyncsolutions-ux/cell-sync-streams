// A shared affiliate link carries ?code=XXXX. We remember it on this device so checkout can apply it.
const KEY = "css_referral_code";
export const SITE_URL = "https://cellsyncsolutions.com";

/** Only simple code-like values are accepted from a link. */
export const cleanReferralCode = (value: string | null | undefined): string | null => {
  const code = (value ?? "").trim().toUpperCase();
  return /^[A-Z0-9_-]{2,32}$/.test(code) ? code : null;
};

export const referralLink = (code: string) => `${SITE_URL}/?code=${encodeURIComponent(code.trim().toUpperCase())}`;

export const saveReferralCode = (code: string) => { try { localStorage.setItem(KEY, code); } catch { /* storage unavailable */ } };
export const readReferralCode = (): string | null => { try { return cleanReferralCode(localStorage.getItem(KEY)); } catch { return null; } };
export const clearReferralCode = () => { try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ } };
