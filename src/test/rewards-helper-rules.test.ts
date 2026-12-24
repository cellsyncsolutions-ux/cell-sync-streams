import { describe, expect, it } from 'vitest';
import { rewardsSnapshot } from '../../supabase/functions/rewards-helper/rules';

describe('rewards explanation arithmetic (no rewards writes)', () => {
  it('converts the real balance at 100 points per dollar', () => {
    expect(rewardsSnapshot(1250)).toEqual({ points: 1250, dollarValue: 12.5, cart: null });
  });
  it('caps the preview to the balance', () => {
    expect(rewardsSnapshot(500, { merchandise: 50, redeemPoints: 1000 }).cart).toMatchObject({ maximumPoints: 500, redeemedPoints: 500, discount: 5 });
  });
  it('caps the preview to merchandise and allows custom amounts', () => {
    expect(rewardsSnapshot(5000, { merchandise: 12.34, redeemPoints: 5000 }).cart).toMatchObject({ maximumPoints: 1234, discount: 12.34, remainingMerchandise: 0 });
    expect(rewardsSnapshot(5000, { merchandise: 12.34, redeemPoints: 37 }).cart?.discount).toBe(0.37);
  });
  it('earns on whole merchandise dollars after redemption with repeated $100 bonuses', () => {
    expect(rewardsSnapshot(1000, { merchandise: 210.99, redeemPoints: 1000 }).cart).toMatchObject({ remainingMerchandise: 200.99, estimatedEarnedPoints: 6000 });
    expect(rewardsSnapshot(1000, { merchandise: 100, redeemPoints: 1 }).cart?.estimatedEarnedPoints).toBe(1980);
  });
  it('handles zero balances without inventing savings', () => {
    expect(rewardsSnapshot(0, { merchandise: 200, redeemPoints: 1000 }).cart).toMatchObject({ discount: 0, maximumPoints: 0, estimatedEarnedPoints: 6000 });
  });
});