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
$$;
REVOKE EXECUTE ON FUNCTION public.set_order_affiliate_attribution() FROM public, anon, authenticated;