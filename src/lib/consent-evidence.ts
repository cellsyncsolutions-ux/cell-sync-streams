import { saveChoices, type Choice, type Purpose } from "./consent";

export const CONSENT_NOTICE_VERSION = "2026-12-08-regional-v1";
export const CONSENT_EVIDENCE_KEY = "css-cookie-choice-evidence";

// Resolves the versioned wording and recipients recorded with each visitor choice.
export const CONSENT_NOTICE = {
  analytics: "Lovable: anonymous visit counting; accepted interaction measurement.",
  advertising: "Meta (Facebook/Instagram): eligible advertising measurement, optimization and remarketing; disabled pending category verification. No customer matching.",
  route: "Regional consent; EU/EEA, UK, Switzerland, Canada and unknown locations. Explicit refusals and Global Privacy Control override regional permission.",
};

export function recordConsentChoices(choices: Partial<Record<Purpose, Choice>>, language: string) {
  const prior: unknown = JSON.parse(localStorage.getItem(CONSENT_EVIDENCE_KEY) ?? "[]");
  const history = Array.isArray(prior) ? prior : [];
  localStorage.setItem(CONSENT_EVIDENCE_KEY, JSON.stringify([...history, {
    at: new Date().toISOString(), actor: "visitor", noticeVersion: CONSENT_NOTICE_VERSION,
    notice: CONSENT_NOTICE, language, choices,
  }]));
  saveChoices(choices);
}
