CREATE TABLE public.marketing_carts (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 consent_at timestamptz,
 cart_items jsonb NOT NULL DEFAULT '[]'::jsonb,
 checkout_id uuid,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.marketing_carts TO authenticated;
GRANT ALL ON public.marketing_carts TO service_role;
ALTER TABLE public.marketing_carts ENABLE ROW LEVEL SECURITY;
CREATE POLICY marketing_carts_read_own ON public.marketing_carts FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));