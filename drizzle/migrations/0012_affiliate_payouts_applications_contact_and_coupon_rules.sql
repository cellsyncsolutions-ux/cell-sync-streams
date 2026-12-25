CREATE TABLE public.affiliate_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  paid_at date NOT NULL DEFAULT current_date,
  method text CHECK (method IS NULL OR char_length(method) <= 60),
  note text CHECK (note IS NULL OR char_length(note) <= 300),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX affiliate_payouts_affiliate_id_idx ON public.affiliate_payouts (affiliate_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_payouts TO authenticated;
GRANT ALL ON public.affiliate_payouts TO service_role;
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY affiliate_payouts_admin_all ON public.affiliate_payouts FOR ALL TO authenticated
  USING (public.has_role((select auth.uid()), 'admin')) WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE TABLE public.affiliate_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) <= 255),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 40),
  audience text CHECK (audience IS NULL OR char_length(audience) <= 500),
  message text CHECK (message IS NULL OR char_length(message) <= 2000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined')),
  affiliate_id uuid REFERENCES public.affiliates(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX affiliate_applications_affiliate_id_idx ON public.affiliate_applications (affiliate_id);
CREATE INDEX affiliate_applications_created_idx ON public.affiliate_applications (created_at DESC);
GRANT SELECT, UPDATE, DELETE ON public.affiliate_applications TO authenticated;
GRANT ALL ON public.affiliate_applications TO service_role;
ALTER TABLE public.affiliate_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY affiliate_applications_admin_select ON public.affiliate_applications FOR SELECT TO authenticated USING (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY affiliate_applications_admin_update ON public.affiliate_applications FOR UPDATE TO authenticated USING (public.has_role((select auth.uid()), 'admin')) WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY affiliate_applications_admin_delete ON public.affiliate_applications FOR DELETE TO authenticated USING (public.has_role((select auth.uid()), 'admin'));

CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) <= 255),
  topic text NOT NULL DEFAULT 'general' CHECK (char_length(topic) <= 40),
  order_ref text CHECK (order_ref IS NULL OR char_length(order_ref) <= 40),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 4000),
  lang text CHECK (lang IS NULL OR char_length(lang) <= 5),
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contact_submissions_created_idx ON public.contact_submissions (created_at DESC);
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY contact_submissions_admin_select ON public.contact_submissions FOR SELECT TO authenticated USING (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY contact_submissions_admin_update ON public.contact_submissions FOR UPDATE TO authenticated USING (public.has_role((select auth.uid()), 'admin')) WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY contact_submissions_admin_delete ON public.contact_submissions FOR DELETE TO authenticated USING (public.has_role((select auth.uid()), 'admin'));

ALTER TABLE public.affiliates ADD COLUMN invited_at timestamptz;
ALTER TABLE public.coupons ADD COLUMN first_order_only boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS orders_user_id_idx ON public.orders (user_id);

-- One place decides whether a code may be used by a shopper and who (if anyone) is credited.
CREATE OR REPLACE FUNCTION public.coupon_order_check(_code text, _user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  c record; v_email text; v_self boolean := false;
BEGIN
  IF _code IS NULL OR length(trim(_code)) = 0 THEN RETURN jsonb_build_object('ok', true); END IF;
  SELECT cp.code, cp.active, cp.expires_at, cp.max_uses, cp.times_used, cp.first_order_only, cp.discount_percent,
         a.id AS aff_id, a.active AS aff_active, a.commission_rate, a.email AS aff_email
    INTO c
    FROM public.coupons cp LEFT JOIN public.affiliates a ON a.id = cp.affiliate_id
    WHERE upper(cp.code) = upper(trim(_code))
    LIMIT 1;
  IF NOT FOUND OR NOT c.active OR (c.expires_at IS NOT NULL AND c.expires_at <= now()) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid');
  END IF;
  IF c.max_uses IS NOT NULL AND c.times_used >= c.max_uses THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'limit');
  END IF;
  IF c.first_order_only AND _user IS NOT NULL AND EXISTS (
       SELECT 1 FROM public.orders o WHERE o.user_id = _user
         AND public.affiliate_order_state(o.status, o.refund_status) <> 'void') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'first_order_only');
  END IF;
  IF c.aff_email IS NOT NULL AND _user IS NOT NULL THEN
    SELECT lower(u.email) INTO v_email FROM auth.users u WHERE u.id = _user;
    v_self := v_email IS NOT NULL AND v_email = lower(trim(c.aff_email));
  END IF;
  RETURN jsonb_build_object(
    'ok', true, 'code', c.code, 'discount_percent', c.discount_percent, 'own_code', v_self,
    'affiliate_id', CASE WHEN c.aff_id IS NOT NULL AND c.aff_active AND NOT v_self THEN c.aff_id END,
    'rate', CASE WHEN c.aff_id IS NOT NULL AND c.aff_active AND NOT v_self THEN c.commission_rate END);
END;
$$;
REVOKE ALL ON FUNCTION public.coupon_order_check(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.coupon_order_check(text, uuid) TO service_role;

-- What checkout asks before applying a code: the signed-in shopper only, no affiliate details.
CREATE OR REPLACE FUNCTION public.check_my_coupon(_code text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _code IS NULL OR length(trim(_code)) = 0 OR length(_code) > 64 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid');
  END IF;
  v := public.coupon_order_check(_code, auth.uid());
  RETURN v - 'affiliate_id' - 'rate';
END;
$$;
REVOKE ALL ON FUNCTION public.check_my_coupon(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_my_coupon(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.set_order_affiliate_attribution()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  v jsonb;
  is_service boolean := current_setting('request.jwt.claim.role', true) = 'service_role' OR session_user = 'postgres';
BEGIN
  IF tg_op = 'INSERT' THEN
    new.affiliate_id := NULL;
    new.affiliate_commission_rate := NULL;
    IF new.coupon_code IS NOT NULL AND length(trim(new.coupon_code)) > 0 THEN
      v := public.coupon_order_check(new.coupon_code, new.user_id);
      IF NOT (v->>'ok')::boolean THEN
        RAISE EXCEPTION '%', CASE v->>'reason'
          WHEN 'limit' THEN 'This coupon has reached its usage limit. Remove it to place your order.'
          WHEN 'first_order_only' THEN 'This coupon is for first orders only. Remove it to place your order.'
          ELSE 'This coupon code is no longer valid. Remove it to place your order.' END
          USING ERRCODE = 'check_violation';
      END IF;
      new.affiliate_id := (v->>'affiliate_id')::uuid;
      new.affiliate_commission_rate := (v->>'rate')::numeric;
    END IF;
    RETURN new;
  END IF;

  IF is_service OR public.has_role(auth.uid(), 'admin') THEN
    IF new.affiliate_id IS DISTINCT FROM old.affiliate_id THEN
      new.affiliate_commission_rate := (SELECT commission_rate FROM public.affiliates WHERE id = new.affiliate_id);
    END IF;
    RETURN new;
  END IF;
  -- Shoppers cannot change the credit; it only clears when the affiliate record is gone.
  IF old.affiliate_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.affiliates WHERE id = old.affiliate_id) THEN
    new.affiliate_id := NULL;
  ELSE
    new.affiliate_id := old.affiliate_id;
  END IF;
  new.affiliate_commission_rate := old.affiliate_commission_rate;
  new.coupon_code := old.coupon_code;
  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.affiliate_dashboard(_affiliate_id uuid DEFAULT NULL::uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_admin boolean;
  v_own uuid;
  v_target uuid;
  v_affiliates jsonb; v_totals jsonb; v_monthly jsonb; v_codes jsonb; v_recent jsonb; v_payouts jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  v_admin := public.has_role(v_uid, 'admin');
  v_own := public.my_affiliate_id();

  IF _affiliate_id IS NOT NULL THEN
    IF NOT v_admin AND _affiliate_id IS DISTINCT FROM v_own THEN RAISE EXCEPTION 'Not allowed'; END IF;
    v_target := _affiliate_id;
  ELSIF NOT v_admin THEN
    IF v_own IS NULL THEN
      RETURN jsonb_build_object('is_admin', false, 'scope', 'none');
    END IF;
    v_target := v_own;
  END IF;

  WITH o AS (
    SELECT o.affiliate_id, o.created_at,
           greatest(o.total - o.shipping_cost, 0) AS net,
           public.affiliate_order_commission(o.total, o.shipping_cost, coalesce(o.affiliate_commission_rate, a.commission_rate)) AS commission,
           public.affiliate_order_state(o.status, o.refund_status) AS state
    FROM public.orders o JOIN public.affiliates a ON a.id = o.affiliate_id
    WHERE v_target IS NULL OR o.affiliate_id = v_target
  ), per AS (
    SELECT a.id, a.name, a.active, a.commission_rate, a.created_at,
           CASE WHEN v_admin THEN a.email END AS email,
           CASE WHEN v_admin THEN a.invited_at END AS invited_at,
           CASE WHEN v_admin THEN EXISTS (
             SELECT 1 FROM auth.users u WHERE a.email IS NOT NULL AND lower(u.email) = lower(trim(a.email)) AND u.email_confirmed_at IS NOT NULL) END AS has_account,
           count(o.*) FILTER (WHERE o.state <> 'void') AS orders,
           count(o.*) FILTER (WHERE o.state = 'void') AS void_orders,
           coalesce(sum(o.net) FILTER (WHERE o.state <> 'void'), 0) AS net_sales,
           coalesce(sum(o.commission) FILTER (WHERE o.state = 'earned'), 0) AS commission_earned,
           coalesce(sum(o.commission) FILTER (WHERE o.state = 'pending'), 0) AS commission_pending,
           (SELECT coalesce(sum(p.amount), 0) FROM public.affiliate_payouts p WHERE p.affiliate_id = a.id) AS commission_paid,
           max(o.created_at) AS last_order_at,
           (SELECT count(*) FROM public.coupons c WHERE c.affiliate_id = a.id AND c.active) AS active_codes
    FROM public.affiliates a LEFT JOIN o ON o.affiliate_id = a.id
    WHERE v_target IS NULL OR a.id = v_target
    GROUP BY a.id
  )
  SELECT coalesce(jsonb_agg(to_jsonb(per) - 'created_at' ORDER BY per.commission_earned + per.commission_pending DESC, per.name), '[]'::jsonb),
         jsonb_build_object(
           'orders', coalesce(sum(per.orders), 0), 'void_orders', coalesce(sum(per.void_orders), 0),
           'net_sales', coalesce(sum(per.net_sales), 0),
           'commission_earned', coalesce(sum(per.commission_earned), 0),
           'commission_pending', coalesce(sum(per.commission_pending), 0),
           'commission_paid', coalesce(sum(per.commission_paid), 0))
    INTO v_affiliates, v_totals
  FROM per;

  SELECT coalesce(jsonb_agg(jsonb_build_object('month', to_char(m.month, 'YYYY-MM'), 'orders', m.orders, 'net_sales', m.net_sales, 'commission', m.commission) ORDER BY m.month), '[]'::jsonb)
    INTO v_monthly
  FROM (
    SELECT g.month,
           count(o.id) AS orders,
           coalesce(sum(greatest(o.total - o.shipping_cost, 0)), 0) AS net_sales,
           coalesce(sum(public.affiliate_order_commission(o.total, o.shipping_cost, coalesce(o.affiliate_commission_rate, a.commission_rate))), 0) AS commission
    FROM generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') AS g(month)
    LEFT JOIN (public.orders o JOIN public.affiliates a ON a.id = o.affiliate_id)
      ON date_trunc('month', o.created_at) = g.month
     AND (v_target IS NULL OR o.affiliate_id = v_target)
     AND public.affiliate_order_state(o.status, o.refund_status) <> 'void'
    GROUP BY g.month
  ) m;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'code', c.code, 'affiliate_id', c.affiliate_id, 'affiliate_name', a.name,
           'discount_percent', c.discount_percent, 'times_used', c.times_used, 'max_uses', c.max_uses,
           'expires_at', c.expires_at, 'active', c.active, 'first_order_only', c.first_order_only) ORDER BY c.active DESC, c.code), '[]'::jsonb)
    INTO v_codes
  FROM public.coupons c JOIN public.affiliates a ON a.id = c.affiliate_id
  WHERE v_target IS NULL OR c.affiliate_id = v_target;

  SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.created_at DESC), '[]'::jsonb) INTO v_recent
  FROM (
    SELECT left(o.id::text, 8) AS ref, o.created_at, o.coupon_code, a.name AS affiliate_name,
           greatest(o.total - o.shipping_cost, 0) AS net,
           coalesce(o.affiliate_commission_rate, a.commission_rate) AS rate,
           public.affiliate_order_commission(o.total, o.shipping_cost, coalesce(o.affiliate_commission_rate, a.commission_rate)) AS commission,
           public.affiliate_order_state(o.status, o.refund_status) AS state
    FROM public.orders o JOIN public.affiliates a ON a.id = o.affiliate_id
    WHERE v_target IS NULL OR o.affiliate_id = v_target
    ORDER BY o.created_at DESC, o.id
    LIMIT 25
  ) r;

  SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.paid_at DESC, p.created_at DESC), '[]'::jsonb) INTO v_payouts
  FROM (
    SELECT p.id, p.affiliate_id, a.name AS affiliate_name, p.amount, p.paid_at, p.method, p.note, p.created_at
    FROM public.affiliate_payouts p JOIN public.affiliates a ON a.id = p.affiliate_id
    WHERE v_target IS NULL OR p.affiliate_id = v_target
    ORDER BY p.paid_at DESC, p.created_at DESC
    LIMIT 50
  ) p;

  RETURN jsonb_build_object(
    'is_admin', v_admin,
    'scope', CASE WHEN v_target IS NULL THEN 'all' ELSE 'one' END,
    'own_affiliate_id', v_own,
    'affiliates', v_affiliates, 'totals', v_totals, 'monthly', v_monthly, 'codes', v_codes, 'recent', v_recent, 'payouts', v_payouts);
END;
$function$;

-- Public average only; individual ratings and who left them stay private.
CREATE OR REPLACE FUNCTION public.product_rating_summary()
RETURNS TABLE(product_id text, average numeric, reviews bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT oi.product_id, round(avg(r.rating)::numeric, 1), count(*)
  FROM public.order_reviews r
  JOIN public.orders o ON o.id = r.order_id
  JOIN (SELECT DISTINCT order_id, split_part(product_id, '::', 1) AS product_id FROM public.order_items) oi ON oi.order_id = o.id
  WHERE public.affiliate_order_state(o.status, o.refund_status) <> 'void'
  GROUP BY oi.product_id
$$;
REVOKE ALL ON FUNCTION public.product_rating_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.product_rating_summary() TO anon, authenticated, service_role;