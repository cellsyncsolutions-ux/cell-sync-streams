ALTER TABLE public.orders ADD COLUMN tracking_carrier text, ADD COLUMN tracking_number text;
ALTER TABLE public.product_documents ADD COLUMN batch_number text, ADD COLUMN test_date date;
ALTER TABLE public.orders ADD CONSTRAINT orders_tracking_carrier_check CHECK (tracking_carrier IS NULL OR tracking_carrier IN ('USPS','UPS','FedEx'));
ALTER TABLE public.orders ADD CONSTRAINT orders_tracking_number_check CHECK (tracking_number IS NULL OR (length(tracking_number) BETWEEN 1 AND 100 AND tracking_number ~ '^[A-Za-z0-9 -]+$'));
ALTER TABLE public.product_documents ADD CONSTRAINT documents_batch_number_check CHECK (batch_number IS NULL OR length(batch_number) <= 120);
CREATE OR REPLACE FUNCTION public.guard_shipment_tracking() RETURNS trigger LANGUAGE plpgsql SET search_path TO public AS $$
BEGIN
  IF (TG_OP = 'INSERT' AND (new.tracking_carrier IS NOT NULL OR new.tracking_number IS NOT NULL)) OR (TG_OP = 'UPDATE' AND (new.tracking_carrier IS DISTINCT FROM old.tracking_carrier OR new.tracking_number IS DISTINCT FROM old.tracking_number)) THEN
    IF NOT (coalesce(auth.role(), '') = 'service_role' OR public.has_role(auth.uid(), 'admin')) THEN
      RAISE EXCEPTION 'Only administrators can edit shipment tracking';
    END IF;
  END IF;
  RETURN new;
END;
$$;
CREATE TRIGGER orders_guard_shipment_tracking BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_shipment_tracking();
CREATE OR REPLACE FUNCTION public.decrement_stock_on_order_item() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
BEGIN
  IF new.quantity IS NULL OR new.quantity <= 0 THEN RAISE EXCEPTION 'Order quantity must be positive'; END IF;
  UPDATE public.product_inventory SET quantity = quantity - new.quantity, updated_at = now()
    WHERE product_id = split_part(new.product_id, '::', 1)
    AND variant = coalesce(nullif(split_part(new.product_id, '::', 2), ''), coalesce(new.variant, ''))
    AND available = true AND quantity >= new.quantity;
  IF NOT FOUND THEN RAISE EXCEPTION 'Stock changed: % is unavailable or has fewer than % remaining. Please update your cart.', new.product_name, new.quantity; END IF;
  RETURN new;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.decrement_stock_on_order_item() FROM PUBLIC, anon, authenticated;
CREATE FUNCTION public.place_checked_order(order_data jsonb, item_data jsonb) RETURNS public.orders LANGUAGE plpgsql SECURITY INVOKER SET search_path TO public AS $$
DECLARE saved public.orders; item jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to place an order'; END IF;
  IF jsonb_typeof(item_data) IS DISTINCT FROM 'array' OR jsonb_array_length(item_data) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid cart'; END IF;
  INSERT INTO public.orders(user_id, subtotal, discount, points_redeemed, shipping_cost, shipping_method, total, status, coupon_code, affiliate_id, shipping_name, shipping_address_line1, shipping_address_line2, shipping_city, shipping_state, shipping_postal_code, shipping_country)
  VALUES(auth.uid(), (order_data->>'subtotal')::numeric, (order_data->>'discount')::numeric, (order_data->>'points_redeemed')::integer, (order_data->>'shipping_cost')::numeric, order_data->>'shipping_method', (order_data->>'total')::numeric, 'pending', order_data->>'coupon_code', (order_data->>'affiliate_id')::uuid, order_data->>'shipping_name', order_data->>'shipping_address_line1', order_data->>'shipping_address_line2', order_data->>'shipping_city', order_data->>'shipping_state', order_data->>'shipping_postal_code', order_data->>'shipping_country') RETURNING * INTO saved;
  FOR item IN SELECT value FROM jsonb_array_elements(item_data) ORDER BY value->>'product_id' LOOP
    INSERT INTO public.order_items(order_id, product_id, product_name, unit_price, quantity)
      VALUES(saved.id, item->>'product_id', item->>'product_name', (item->>'unit_price')::numeric, (item->>'quantity')::integer);
  END LOOP;
  RETURN saved;
END;
$$;
REVOKE ALL ON FUNCTION public.place_checked_order(jsonb,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_checked_order(jsonb,jsonb) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.guard_shipment_tracking() FROM PUBLIC, anon, authenticated;