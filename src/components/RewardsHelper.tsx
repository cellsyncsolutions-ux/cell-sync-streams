import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

const responseSchema = z.object({ explanation: z.string().min(1), snapshot: z.object({
  points: z.number().int().nonnegative(), dollarValue: z.number().nonnegative(),
}) });
type Topic = 'balance' | 'redeem' | 'earn';
type Props = { points?: number; cart?: { merchandise: number; redeemPoints: number } };

export default function RewardsHelper({ points, cart }: Props) {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const tx = (en: string, es: string) => lang === 'es' ? es : en;
  const requestLock = useRef(false);
  const contextKey = JSON.stringify([user?.id, lang, points, cart]);
  const [answer, setAnswer] = useState<{ key: string; explanation: string; points: number; dollarValue: number } | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: async (topic: Topic) => {
      const { data, error } = await supabase.functions.invoke('rewards-helper', { body: { lang, topic, ...(cart ? { cart } : {}) } });
      if (error) throw error;
      const parsed = responseSchema.safeParse(data);
      if (!parsed.success) throw new Error('Invalid explanation');
      return parsed.data;
    },
    retry: false,
  });
  const ask = async (topic: Topic) => {
    if (requestLock.current || !user) return;
    requestLock.current = true;
    setFailure(null);
    setAnswer(null);
    try {
      const result = await mutation.mutateAsync(topic);
      setAnswer({ key: contextKey, explanation: result.explanation, ...result.snapshot });
    } catch {
      setFailure(contextKey);
    } finally { requestLock.current = false; }
  };
  const currentAnswer = answer?.key === contextKey ? answer : null;
  return (
    <section aria-label={tx('Rewards helper', 'Ayuda con recompensas')} className="rounded-xl border border-border bg-card p-5 mb-6">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 className="font-bold">{tx('Your rewards, made simple', 'Tus recompensas, sin complicaciones')}</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-3">{tx('Get a plain-language AI explanation of your points and how to use them. This does not change or redeem your rewards.', 'Recibe una explicación sencilla con IA de tus puntos y cómo usarlos. Esto no cambia ni canjea tus recompensas.')}</p>
      {!user ? (
        <Button asChild variant="outline"><Link to="/auth?redirect=/rewards">{tx('Sign in for your personal explanation', 'Inicia sesión para ver tu explicación personal')}</Link></Button>
      ) : <>
        {points !== undefined && <p className="text-sm font-semibold mb-3">{tx(`${points.toLocaleString('en-US')} points = $${(points / 100).toFixed(2)} off products`, `${points.toLocaleString('es-US')} puntos = $${(points / 100).toFixed(2)} de descuento en productos`)}</p>}
        <div className="flex flex-wrap gap-2">
          {(['balance', 'redeem', 'earn'] as const).map(topic => <Button key={topic} type="button" variant="outline" className="min-h-11 whitespace-normal" disabled={mutation.isPending} onClick={() => void ask(topic)}>
            {topic === 'balance' ? tx('Explain my balance', 'Explica mi saldo') : topic === 'redeem' ? tx('How do I use my points?', '¿Cómo uso mis puntos?') : tx('How do I earn more?', '¿Cómo gano más?')}
          </Button>)}
        </div>
        <p className="text-xs text-muted-foreground mt-3">{tx('Only your points balance and numeric cart totals are sent to the AI helper—not your name, address, or product details.', 'Solo se envían tu saldo de puntos y los totales numéricos del carrito a la ayuda con IA, no tu nombre, dirección ni detalles de productos.')}</p>
        <div aria-live="polite" aria-atomic="true" className="mt-3">
          {mutation.isPending && <p role="status" className="text-sm text-muted-foreground">{tx('Explaining your rewards…', 'Explicando tus recompensas…')}</p>}
          {currentAnswer && <div className="rounded-lg bg-secondary/60 p-4 text-sm">
            <p className="font-bold mb-2">{tx(`Verified balance: ${currentAnswer.points.toLocaleString('en-US')} points · $${currentAnswer.dollarValue.toFixed(2)} off`, `Saldo verificado: ${currentAnswer.points.toLocaleString('es-US')} puntos · $${currentAnswer.dollarValue.toFixed(2)} de descuento`)}</p>
            <p className="whitespace-pre-wrap leading-relaxed">{currentAnswer.explanation}</p>
            <p className="text-xs text-muted-foreground mt-3">{tx('AI explanation—not a checkout quote. Your saved balance and checkout totals are the source of truth.', 'Explicación con IA, no una cotización. Tu saldo guardado y los totales al pagar son los valores definitivos.')}</p>
          </div>}
          {failure === contextKey && <p role="alert" className="text-sm">{tx('The AI helper is unavailable right now. Your points have not changed. 100 points = $1 off products; use “Points to redeem” or “Apply max” at checkout. Try again later.', 'La ayuda con IA no está disponible ahora. Tus puntos no han cambiado. 100 puntos = $1 de descuento en productos; usa “Puntos para canjear” o “Aplicar máximo” al pagar. Inténtalo más tarde.')}</p>}
        </div>
      </>}
    </section>
  );
}