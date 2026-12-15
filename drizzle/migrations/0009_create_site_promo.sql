CREATE TABLE public.site_promos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_en text NOT NULL,
  message_es text,
  link_path text,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_promos_link_internal CHECK (link_path IS NULL OR (link_path LIKE '/%' AND link_path NOT LIKE '//%'))
);
ALTER TABLE public.site_promos ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.site_promos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_promos TO authenticated;
CREATE POLICY "Visitors read active promos" ON public.site_promos FOR SELECT TO anon USING (active = true);
CREATE POLICY "Signed-in read active, admins all" ON public.site_promos FOR SELECT TO authenticated USING (active = true OR public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "Admins insert promos" ON public.site_promos FOR INSERT TO authenticated WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "Admins update promos" ON public.site_promos FOR UPDATE TO authenticated USING (public.has_role((select auth.uid()), 'admin')) WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "Admins delete promos" ON public.site_promos FOR DELETE TO authenticated USING (public.has_role((select auth.uid()), 'admin'));