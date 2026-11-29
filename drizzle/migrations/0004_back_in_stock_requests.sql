CREATE TABLE public.back_in_stock_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL,
  variant text NOT NULL DEFAULT '',
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz
);
CREATE UNIQUE INDEX back_in_stock_unique_pending ON public.back_in_stock_requests (product_id, variant, lower(email)) WHERE notified_at IS NULL;
GRANT INSERT ON public.back_in_stock_requests TO anon, authenticated;
GRANT SELECT, UPDATE ON public.back_in_stock_requests TO authenticated;
GRANT ALL ON public.back_in_stock_requests TO service_role;
ALTER TABLE public.back_in_stock_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY bis_insert_validated ON public.back_in_stock_requests FOR INSERT TO anon, authenticated
  WITH CHECK (notified_at IS NULL AND length(product_id) BETWEEN 1 AND 100 AND length(variant) <= 50
    AND length(email) BETWEEN 5 AND 254 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
CREATE POLICY bis_admin_select ON public.back_in_stock_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY bis_admin_update ON public.back_in_stock_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));