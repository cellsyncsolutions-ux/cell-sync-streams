import { describe, expect, it } from "vitest";
import { cleanReferralCode, referralLink } from "./referral";

describe("affiliate share links", () => {
  it("accepts a code from a link in any letter case", () => {
    expect(cleanReferralCode(" chuck15 ")).toBe("CHUCK15");
  });
  it("ignores anything that is not a plain code", () => {
    expect(cleanReferralCode("<script>")).toBeNull();
    expect(cleanReferralCode("a b")).toBeNull();
    expect(cleanReferralCode("")).toBeNull();
    expect(cleanReferralCode(null)).toBeNull();
    expect(cleanReferralCode("X".repeat(33))).toBeNull();
  });
  it("builds a link to the home page that carries the code", () => {
    expect(referralLink("chuck15")).toBe("https://cellsyncsolutions.com/?code=CHUCK15");
  });
});
