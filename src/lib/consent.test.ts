import { beforeEach, describe, expect, it, vi } from "vitest";

async function setup(country: string, host = location.hostname) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => `h=${host}\nloc=${country}\n` }));
  return import("./consent");
}

beforeEach(() => {
  vi.resetModules(); vi.unstubAllGlobals(); localStorage.clear();
  vi.stubGlobal("AbortSignal", { timeout: () => undefined });
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
});

describe("regional advertising consent", () => {
  it.each(["DE", "GB", "CH", "CA"])("requires permission in %s", async country => {
    const consent = await setup(country);
    expect(await consent.canTrack("advertising")).toBe(false);
    expect(await consent.needsAnswer(["analytics", "advertising"])).toBe(true);
  });
  it("allows ordinary eligible measurement in the US absent a refusal", async () => {
    const consent = await setup("US");
    expect(await consent.canTrack("advertising")).toBe(true);
    expect(await consent.needsAnswer(["advertising"])).toBe(false);
  });
  it("does not turn analytics acceptance into advertising acceptance", async () => {
    const consent = await setup("CA"); consent.saveChoices({ analytics: "granted" });
    expect(await consent.canTrack("analytics")).toBe(true);
    expect(await consent.canTrack("advertising")).toBe(false);
  });
  it("blocks on unknown locations and mismatched proxy hosts", async () => {
    const consent = await setup("US", "different.example");
    expect(await consent.canTrack("advertising")).toBe(false);
  });
  it("blocks after explicit withdrawal outside consent regions", async () => {
    const consent = await setup("US"); consent.saveChoices({ advertising: "granted" });
    expect(await consent.canTrack("advertising")).toBe(true);
    consent.saveChoices({ advertising: "denied" });
    expect(await consent.canTrack("advertising")).toBe(false);
  });
  it("honors Global Privacy Control over saved acceptance", async () => {
    const consent = await setup("US"); consent.saveChoices({ advertising: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    expect(await consent.canTrack("advertising")).toBe(false);
  });
  it("retains dated acceptance evidence when recording withdrawal", async () => {
    await setup("US");
    const { recordConsentChoices, CONSENT_EVIDENCE_KEY } = await import("./consent-evidence");
    recordConsentChoices({ advertising: "granted" }, "en");
    recordConsentChoices({ advertising: "denied" }, "es");
    const history = JSON.parse(localStorage.getItem(CONSENT_EVIDENCE_KEY) ?? "[]");
    expect(history).toHaveLength(2);
    expect(history[0].choices.advertising).toBe("granted");
    expect(history[1].choices.advertising).toBe("denied");
    expect(history[0].noticeVersion).toBe("2026-12-08-regional-v1");
  });
});
