-- Production hardening: checkout idempotency, atomic order numbers,
-- warehouse price freeze, staff profile scope, delivery indexes,
-- and delivery-proof storage policies aligned to assigned tasks.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS client_request_id UUID;

CREATE UNIQUE INDEX IF NOT EXISTS orders_client_request_id_uidx
  ON public.orders (client_request_id)
  WHERE client_request_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_orders_status_type_created
  ON public.orders (status, order_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_delivery_tasks_agent_status
  ON public.delivery_tasks (agent_id, status);

CREATE SEQUENCE IF NOT EXISTS public.almudyaf_order_seq;

DO $$
DECLARE
  max_seq integer;
BEGIN
  SELECT COALESCE(MAX(NULLIF(split_part(order_number, '-', 3), '')::int), 0)
    INTO max_seq
  FROM public.orders;
  IF max_seq = 0 THEN
    PERFORM setval('public.almudyaf_order_seq', 1, false);
  ELSE
    PERFORM setval('public.almudyaf_order_seq', max_seq, true);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.next_order_sequence()
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT nextval('public.almudyaf_order_seq');
$$;

REVOKE ALL ON FUNCTION public.next_order_sequence() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.next_order_sequence() TO service_role;

CREATE OR REPLACE FUNCTION public.protect_warehouse_product_catalog()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF public.is_warehouse() AND NOT public.is_manager() THEN
    NEW.rental_price := OLD.rental_price;
    NEW.purchase_price := OLD.purchase_price;
    NEW.rental_price_unit := OLD.rental_price_unit;
    NEW.rental_period_type := OLD.rental_period_type;
    NEW.offering_type := OLD.offering_type;
    NEW.rental_enabled := OLD.rental_enabled;
    NEW.purchase_enabled := OLD.purchase_enabled;
    NEW.name_ar := OLD.name_ar;
    NEW.name_en := OLD.name_en;
    NEW.slug := OLD.slug;
    NEW.sku := OLD.sku;
    NEW.description_ar := OLD.description_ar;
    NEW.description_en := OLD.description_en;
    NEW.specs_ar := OLD.specs_ar;
    NEW.specs_en := OLD.specs_en;
    NEW.images := OLD.images;
    NEW.product_category_id := OLD.product_category_id;
    NEW.event_category_id := OLD.event_category_id;
    NEW.is_featured := OLD.is_featured;
    NEW.is_new := OLD.is_new;
    NEW.is_popular := OLD.is_popular;
    NEW.is_active := OLD.is_active;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_protect_warehouse_catalog ON public.products;
CREATE TRIGGER products_protect_warehouse_catalog
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_warehouse_product_catalog();

DROP POLICY IF EXISTS "Staff can view customer profiles" ON public.profiles;
CREATE POLICY "Staff can view customer profiles" ON public.profiles
  FOR SELECT USING (
    public.is_staff_ops()
    AND role IN ('customer', 'user')
  );

DROP POLICY IF EXISTS "Agents read delivery-proof" ON storage.objects;
CREATE POLICY "Agents read delivery-proof" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'delivery-proof'
    AND (
      public.is_staff_ops()
      OR (
        public.has_any_role('delivery_agent')
        AND EXISTS (
          SELECT 1
          FROM public.delivery_tasks t
          WHERE t.agent_id = public.current_profile_id()
            AND t.id::text = (storage.foldername(name))[1]
        )
      )
    )
  );

DROP POLICY IF EXISTS "Agents upload delivery-proof" ON storage.objects;
CREATE POLICY "Agents upload delivery-proof" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'delivery-proof'
    AND (
      public.is_staff_ops()
      OR (
        public.has_any_role('delivery_agent')
        AND EXISTS (
          SELECT 1
          FROM public.delivery_tasks t
          WHERE t.agent_id = public.current_profile_id()
            AND t.id::text = (storage.foldername(name))[1]
        )
      )
    )
  );
