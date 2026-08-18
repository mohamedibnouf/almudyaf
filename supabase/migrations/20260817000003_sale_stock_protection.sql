-- Atomic sale stock decrement. Invitation schema is untouched.

CREATE OR REPLACE FUNCTION decrement_sale_stock(
  p_product_id UUID,
  p_quantity INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stock INTEGER;
  v_damaged INTEGER;
  v_maintenance INTEGER;
  v_offering offering_type;
  v_active BOOLEAN;
  v_available INTEGER;
BEGIN
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'invalid_quantity' USING ERRCODE = 'P0001';
  END IF;

  SELECT stock_quantity, damaged_quantity, maintenance_quantity, offering_type, is_active
  INTO v_stock, v_damaged, v_maintenance, v_offering, v_active
  FROM products
  WHERE id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'product_not_found' USING ERRCODE = 'P0001';
  END IF;
  IF v_active IS NOT TRUE THEN
    RAISE EXCEPTION 'product_unavailable' USING ERRCODE = 'P0001';
  END IF;
  IF v_offering <> 'sale' THEN
    RAISE EXCEPTION 'product_not_sale' USING ERRCODE = 'P0001';
  END IF;

  v_available := GREATEST(0, v_stock - v_damaged - v_maintenance);
  IF v_available < p_quantity THEN
    RAISE EXCEPTION 'insufficient_sale_inventory' USING ERRCODE = 'P0001';
  END IF;

  UPDATE products
  SET stock_quantity = stock_quantity - p_quantity
  WHERE id = p_product_id;

  RETURN v_stock - p_quantity;
END;
$$;

CREATE OR REPLACE FUNCTION restore_sale_stock(p_order_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER := 0;
  v_item RECORD;
BEGIN
  FOR v_item IN
    SELECT product_id, quantity
    FROM order_items
    WHERE order_id = p_order_id AND item_type = 'sale'
  LOOP
    UPDATE products
    SET stock_quantity = stock_quantity + v_item.quantity
    WHERE id = v_item.product_id
      AND offering_type = 'sale';
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION increment_sale_stock(
  p_product_id UUID,
  p_quantity INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stock INTEGER;
BEGIN
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'invalid_quantity' USING ERRCODE = 'P0001';
  END IF;

  UPDATE products
  SET stock_quantity = stock_quantity + p_quantity
  WHERE id = p_product_id AND offering_type = 'sale'
  RETURNING stock_quantity INTO v_stock;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'product_not_sale' USING ERRCODE = 'P0001';
  END IF;
  RETURN v_stock;
END;
$$;

REVOKE ALL ON FUNCTION decrement_sale_stock(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION increment_sale_stock(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION restore_sale_stock(UUID) FROM PUBLIC, anon, authenticated;

DO $$ BEGIN
  GRANT EXECUTE ON FUNCTION decrement_sale_stock(UUID, INTEGER) TO service_role;
  GRANT EXECUTE ON FUNCTION increment_sale_stock(UUID, INTEGER) TO service_role;
  GRANT EXECUTE ON FUNCTION restore_sale_stock(UUID) TO service_role;
EXCEPTION WHEN undefined_object THEN NULL;
END $$;
