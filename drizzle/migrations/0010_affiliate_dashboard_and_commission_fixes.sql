ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS affiliate_commission_rate numeric;
COMMENT ON COLUMN public.orders.affiliate_commission_rate IS 'Affiliate commission percent captured when the order was placed';

CREATE INDEX IF NOT EXISTS orders_affiliate_id_idx ON public.orders (affiliate_id, created_at DESC) WHERE affiliate_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS coupons_affiliate_id_idx ON public.coupons (affiliate_id);

UPDATE public.orders o SET affiliate_commission_rate = a.commission_rate
  FROM public.affiliates a
  WHERE a.id = o.affiliate_id AND o.affiliate_commission_rate IS NULL;

-- Commission is paid on merchandise actually charged, never on shipping.
CREATE OR REPLACE FUNCTION public.affiliate_order_commission(_total numeric, _shipping numeric, _rate numeric)
RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT round(greatest(coalesce(_total, 0) - coalesce(_shipping, 0), 0) * greatest(coalesce(_rate, 0), 0) / 100, 2)
$$;

-- void = earns nothing, pending = not yet paid, earned = counts.
CREATE OR REPLACE FUNCTION public.affiliate_order_state(_status text, _refund_status text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE
    WHEN lower(coalesce(_status, '')) IN ('canceled', 'cancelled', 'refunded')
      OR lower(coalesce(_refund_status, 'none')) IN ('approved', 'processed', 'refunded') THEN 'void'
    WHEN lower(coalesce(_status, '')) = 'pending' THEN 'pending'
    ELSE 'earned'
  END
$$;

-- Attribution comes from the coupon used, and shoppers cannot alter it later.
CREATE OR REPLACE FUNCTION public.set_order_affiliate_attribution()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_aff uuid; v_rate numeric;
  is_service boolean := current_setting('request.jwt.claim.role', true) = 'service_role' OR session_user = 'postgres';
BEGIN
  IF tg_op = 'INSERT' THEN
    new.affiliate_id := NULL;
    new.affiliate_commission_rate := NULL;
    IF new.coupon_code IS NOT NULL AND length(trim(new.coupon_code)) > 0 THEN
      SELECT a.id, a.commission_rate INTO v_aff, v_rate
        FROM public.coupons c JOIN public.affiliates a ON a.id = c.affiliate_id
        WHERE upper(c.code) = upper(trim(new.coupon_code)) AND a.active
        LIMIT 1;
      new.affiliate_id := v_aff;
      new.affiliate_commission_rate := v_rate;
    END IF;
    RETURN new;
  END IF;

  IF is_service OR public.has_role(auth.uid(), 'admin') THEN
    IF new.affiliate_id IS DISTINCT FROM old.affiliate_id THEN
      new.affiliate_commission_rate := (SELECT commission_rate FROM public.affiliates WHERE id = new.affiliate_id);
    END IF;
    RETURN new;
  END IF;
  -- Removing an affiliate clears the link through the foreign key; allow only that.
  IF new.affiliate_id IS NOT NULL OR old.affiliate_id IS NULL THEN
    new.affiliate_id := old.affiliate_id;
  END IF;
  new.affiliate_commission_rate := old.affiliate_commission_rate;
  new.coupon_code := old.coupon_code;
  RETURN new;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_order_affiliate_attribution() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS orders_affiliate_attribution ON public.orders;
CREATE TRIGGER orders_affiliate_attribution
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_order_affiliate_attribution();

-- Turning an affiliate off turns their codes off.
CREATE OR REPLACE FUNCTION public.deactivate_affiliate_coupons()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF old.active AND NOT new.active THEN
    UPDATE public.coupons SET active = false WHERE affiliate_id = new.id AND active;
  END IF;
  RETURN new;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.deactivate_affiliate_coupons() FROM public, anon;

DROP TRIGGER IF EXISTS affiliates_deactivate_coupons ON public.affiliates;
CREATE TRIGGER affiliates_deactivate_coupons
  AFTER UPDATE OF active ON public.affiliates
  FOR EACH ROW EXECUTE FUNCTION public.deactivate_affiliate_coupons();

-- The affiliate record whose email matches the caller's confirmed sign-in email.
CREATE OR REPLACE FUNCTION public.my_affiliate_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id
  FROM public.affiliates a
  JOIN auth.users u ON lower(u.email) = lower(trim(a.email))
  WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
  ORDER BY a.created_at
  LIMIT 1
$$;
REVOKE EXECUTE ON FUNCTION public.my_affiliate_id() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_affiliate_id() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.affiliate_dashboard(_affiliate_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_admin boolean;
  v_own uuid;
  v_target uuid;
  v_affiliates jsonb; v_totals jsonb; v_monthly jsonb; v_codes jsonb; v_recent jsonb;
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
           count(o.*) FILTER (WHERE o.state <> 'void') AS orders,
           count(o.*) FILTER (WHERE o.state = 'void') AS void_orders,
           coalesce(sum(o.net) FILTER (WHERE o.state <> 'void'), 0) AS net_sales,
           coalesce(sum(o.commission) FILTER (WHERE o.state = 'earned'), 0) AS commission_earned,
           coalesce(sum(o.commission) FILTER (WHERE o.state = 'pending'), 0) AS commission_pending,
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
           'commission_pending', coalesce(sum(per.commission_pending), 0))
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
           'expires_at', c.expires_at, 'active', c.active) ORDER BY c.active DESC, c.code), '[]'::jsonb)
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

  RETURN jsonb_build_object(
    'is_admin', v_admin,
    'scope', CASE WHEN v_target IS NULL THEN 'all' ELSE 'one' END,
    'own_affiliate_id', v_own,
    'affiliates', v_affiliates, 'totals', v_totals, 'monthly', v_monthly, 'codes', v_codes, 'recent', v_recent);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.affiliate_dashboard(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.affiliate_dashboard(uuid) TO authenticated, service_role;