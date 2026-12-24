import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RewardsHelper from '@/components/RewardsHelper';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), user: { id: 'shopper' } as { id: string } | null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
const result = { data: { explanation: 'Your 1,250 points give you $12.50 off products.', snapshot: { points: 1250, dollarValue: 12.5 } }, error: null };
function open(cart = { merchandise: 20, redeemPoints: 500 }) {
  return render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><RewardsHelper points={1250} cart={cart} /></MemoryRouter></QueryClientProvider>);
}
beforeEach(() => { vi.clearAllMocks(); mocks.user = { id: 'shopper' }; mocks.invoke.mockResolvedValue(result); });
afterEach(cleanup);
describe('rewards helper', () => {
  it('only generates on a shopper action and sends no identity or product details', async () => {
    open();
    expect(mocks.invoke).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Explain my balance' }));
    await waitFor(() => expect(screen.getByText(result.data.explanation)).toBeInTheDocument());
    expect(mocks.invoke).toHaveBeenCalledWith('rewards-helper', { body: { lang: 'en', topic: 'balance', cart: { merchandise: 20, redeemPoints: 500 } } });
    expect(screen.getByText('Verified balance: 1,250 points · $12.50 off')).toBeInTheDocument();
  });
  it('does not create overlapping requests when clicked repeatedly', async () => {
    let finish: (value: typeof result) => void;
    mocks.invoke.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    open();
    const button = screen.getByRole('button', { name: 'Explain my balance' });
    fireEvent.click(button); fireEvent.click(button);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1));
    expect(button).toBeDisabled();
    await act(async () => { finish!(result); });
    expect(button).toBeEnabled();
  });
  it('shows a safe fallback on failure without automatically replaying AI', async () => {
    mocks.invoke.mockResolvedValue({ error: new Error('unavailable') });
    open();
    fireEvent.click(screen.getByRole('button', { name: 'How do I use my points?' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Your points have not changed'));
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
  });
  it('requires sign-in instead of inventing a personal balance', () => {
    mocks.user = null; open();
    expect(screen.getByRole('link', { name: 'Sign in for your personal explanation' })).toHaveAttribute('href', '/auth?redirect=/rewards');
    expect(screen.queryByRole('button', { name: 'Explain my balance' })).not.toBeInTheDocument();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });
});