import { describe, expect, it } from "vitest";
import { trackingUrl } from "@/lib/tracking";

describe("shipment tracking destinations", () => {
  it("opens USPS tracking for the saved shipment number", () => {
    expect(trackingUrl("USPS", "9400111899223856928499")).toBe("https://tools.usps.com/go/TrackConfirmAction?tLabels=9400111899223856928499");
  });
  it("opens UPS and FedEx tracking", () => {
    expect(trackingUrl("UPS", "1Z999AA10123456784")).toBe("https://www.ups.com/track?tracknum=1Z999AA10123456784");
    expect(trackingUrl("FedEx", "123456789012")).toBe("https://www.fedex.com/fedextrack/?trknbr=123456789012");
  });
  it("does not create a tracking link without a number or with an unrecognized carrier", () => {
    expect(trackingUrl("USPS", "")).toBeNull();
    expect(trackingUrl("https://unsafe.example", "1234")).toBeNull();
    expect(trackingUrl("USPS", "<script>")).toBeNull();
  });
});