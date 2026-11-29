export const TRACKING_CARRIERS = ["USPS", "UPS", "FedEx"] as const;
export type TrackingCarrier = typeof TRACKING_CARRIERS[number];

export function trackingUrl(carrier?: string | null, number?: string | null): string | null {
  const value = number?.trim();
  if (!value || value.length > 100 || !/^[A-Za-z0-9 -]+$/.test(value)) return null;
  const encoded = encodeURIComponent(value);
  switch (carrier) {
    case "USPS": return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encoded}`;
    case "UPS": return `https://www.ups.com/track?tracknum=${encoded}`;
    case "FedEx": return `https://www.fedex.com/fedextrack/?trknbr=${encoded}`;
    default: return null;
  }
}