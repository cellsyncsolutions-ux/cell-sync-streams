CREATE OR REPLACE FUNCTION public.decrement_stock_on_order_item()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  UPDATE public.product_inventory
    SET quantity = greatest(0, quantity - greatest(new.quantity, 0)), updated_at = now()
    WHERE product_id = split_part(new.product_id, '::', 1)
      AND variant = coalesce(nullif(split_part(new.product_id, '::', 2), ''), coalesce(new.variant, ''));
  RETURN new;
END;
$$;

CREATE TRIGGER order_items_decrement_stock
AFTER INSERT ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.decrement_stock_on_order_item();

CREATE OR REPLACE FUNCTION public.restock_on_order_cancel()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF new.status IN ('canceled', 'refunded') AND old.status NOT IN ('canceled', 'refunded') THEN
    UPDATE public.product_inventory pi
      SET quantity = pi.quantity + s.qty, updated_at = now()
      FROM (
        SELECT split_part(oi.product_id, '::', 1) AS pid,
               coalesce(nullif(split_part(oi.product_id, '::', 2), ''), coalesce(oi.variant, '')) AS var,
               sum(greatest(oi.quantity, 0)) AS qty
        FROM public.order_items oi WHERE oi.order_id = new.id GROUP BY 1, 2
      ) s
      WHERE pi.product_id = s.pid AND pi.variant = s.var;
  END IF;
  RETURN new;
END;
$$;

CREATE TRIGGER orders_restock_on_cancel
AFTER UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.restock_on_order_cancel();

REVOKE EXECUTE ON FUNCTION public.decrement_stock_on_order_item() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.restock_on_order_cancel() FROM PUBLIC, anon, authenticated;