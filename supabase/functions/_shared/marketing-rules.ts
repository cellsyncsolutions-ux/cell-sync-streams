// Consent is explicit; order-email permission never implies marketing consent.
export const canTrackCart = (hasConsent: boolean, itemCount: number) => hasConsent && itemCount > 0;
export const marketingMetric = (kind: "checkout" | "completed" | "cleared") => ({
  checkout: "CSS Checkout Started",
  completed: "CSS Order Placed",
  cleared: "CSS Cart Cleared",
})[kind];