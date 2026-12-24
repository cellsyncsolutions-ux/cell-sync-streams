/** Explanation-only arithmetic. This never awards or redeems points. */
export function rewardsSnapshot(points: number, cart?: { merchandise: number; redeemPoints: number }) {
  const balance = Math.max(0, Math.floor(points));
  if (!cart) return { points: balance, dollarValue: balance / 100, cart: null };
  const merchandise = Math.max(0, cart.merchandise);
  const maximum = Math.min(balance, Math.floor(merchandise * 100));
  const redeemed = Math.max(0, Math.min(Math.floor(cart.redeemPoints), maximum));
  const remaining = Math.max(0, merchandise - redeemed / 100);
  return {
    points: balance, dollarValue: balance / 100,
    cart: { merchandise, maximumPoints: maximum, maximumDiscount: maximum / 100,
      redeemedPoints: redeemed, discount: redeemed / 100, remainingMerchandise: remaining,
      estimatedEarnedPoints: Math.floor(remaining) * 20 + Math.floor(remaining / 100) * 1000 },
  };
}