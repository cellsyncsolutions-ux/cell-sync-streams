// Hand-picked "frequently bought together" pairings by product id.
const RELATED: Record<string, string[]> = {
  "bpc-157": ["tb-500", "w-blend", "ghk-cu"],
  "tb-500": ["bpc-157", "w-blend", "ghk-cu"],
  "w-blend": ["glow-70", "klow", "ghk-cu"],
  "ghk-cu": ["glow-70", "bpc-157", "l-glutathione"],
  "glow-70": ["klow", "ghk-cu", "w-blend"],
  "klow": ["glow-70", "kpv", "w-blend"],
  "kpv": ["bpc-157", "klow", "ghk-cu"],
  "cjc-ipa": ["tesamorelin", "ipa", "cjc-nodac"],
  "cjc-nodac": ["ipa", "cjc-ipa", "tesamorelin"],
  "cjc-wdac": ["ipa", "cjc-ipa", "igf-lr3"],
  "ipa": ["cjc-nodac", "cjc-ipa", "tesamorelin"],
  "tesamorelin": ["cjc-ipa", "ipa", "igf-lr3"],
  "igf-lr3": ["cjc-wdac", "tesamorelin", "mots-c"],
  "mots-c": ["ss-31", "nad", "l-glutathione"],
  "ss-31": ["mots-c", "nad", "l-glutathione"],
  "nad": ["mots-c", "ss-31", "l-glutathione"],
  "l-glutathione": ["nad", "ghk-cu", "ss-31"],
  "selank": ["semax", "nad", "mots-c"],
  "semax": ["selank", "nad", "mots-c"],
  "mt-1": ["mt-2", "ghk-cu", "glow-70"],
  "mt-2": ["mt-1", "ghk-cu", "glow-70"],
  "glp-3": ["mots-c", "nad", "tesamorelin"],
};

export const relatedProductIds = (id: string): string[] => RELATED[id] ?? [];
