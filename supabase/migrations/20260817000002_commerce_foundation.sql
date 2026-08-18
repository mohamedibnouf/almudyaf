-- Almudyaf Phase 1: production commerce foundation
-- Safe to run on an existing database. Does not drop invitation tables or buckets.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- New enums (additive)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE offering_type AS ENUM ('sale', 'rental');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE fulfillment_method AS ENUM ('delivery', 'pickup');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_task_type AS ENUM ('delivery', 'rental_return');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_task_status AS ENUM (
    'assigned',
    'accepted',
    'picked_up',
    'on_the_way',
    'arrived',
    'delivered',
    'failed',
    'return_assigned',
    'return_accepted',
    'return_on_the_way',
    'return_collected',
    'return_delivered_to_branch'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE actor_role AS ENUM (
    'customer',
    'admin',
    'staff',
    'warehouse',
    'delivery_agent',
    'manager',
    'user',
    'super_admin',
    'system'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ---------------------------------------------------------------------------
-- Branches
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  name_en TEXT,
  city_ar TEXT,
  city_en TEXT,
  address_ar TEXT,
  address_en TEXT,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  phone TEXT,
  working_hours JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO branches (
  id, name_ar, name_en, city_ar, city_en, address_ar, address_en, phone, is_active
)
SELECT
  'a0000000-0000-4000-8000-000000000001',
  'فرع المدينة المنورة',
  'Madinah Branch',
  'المدينة المنورة',
  'Madinah',
  'المدينة المنورة، المملكة العربية السعودية',
  'Madinah, Saudi Arabia',
  '+966544441752',
  true
WHERE NOT EXISTS (SELECT 1 FROM branches LIMIT 1);

-- ---------------------------------------------------------------------------
-- Delivery addresses
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS delivery_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label TEXT,
  city TEXT,
  district TEXT,
  street TEXT,
  building_number TEXT,
  additional_information TEXT,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Recreate user_role, order_type, order_status, item_type via text conversion
-- ---------------------------------------------------------------------------
ALTER TABLE profiles ALTER COLUMN role DROP DEFAULT;
ALTER TABLE profiles ALTER COLUMN role TYPE TEXT USING (
  CASE role::text
    WHEN 'user' THEN 'customer'
    ELSE role::text
  END
);

ALTER TABLE orders ALTER COLUMN order_type TYPE TEXT USING order_type::text;
ALTER TABLE orders ALTER COLUMN status TYPE TEXT USING (
  CASE status::text
    WHEN 'under_review' THEN 'confirmed'
    WHEN 'on_rent' THEN 'active_rental'
    WHEN 'awaiting_return' THEN 'return_due'
    ELSE status::text
  END
);

ALTER TABLE order_status_history ALTER COLUMN status TYPE TEXT USING (
  CASE status::text
    WHEN 'under_review' THEN 'confirmed'
    WHEN 'on_rent' THEN 'active_rental'
    WHEN 'awaiting_return' THEN 'return_due'
    ELSE status::text
  END
);

ALTER TABLE order_items ALTER COLUMN item_type TYPE TEXT USING item_type::text;

-- Split mixed orders so each order is sale XOR rental. Preserve all items.
DO $$
DECLARE
  mixed RECORD;
  sale_id UUID;
  sale_number TEXT;
BEGIN
  FOR mixed IN
    SELECT o.*
    FROM orders o
    WHERE o.order_type = 'mixed'
  LOOP
    IF EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = mixed.id AND i.item_type = 'purchase')
       AND EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = mixed.id AND i.item_type = 'rental') THEN
      sale_id := gen_random_uuid();
      sale_number := mixed.order_number || '-SALE';
      INSERT INTO orders (
        id, order_number, customer_id, customer_name, customer_phone, customer_email,
        status, order_type, payment_status,
        subtotal, rental_subtotal, purchase_subtotal, discount, vat, deposit, total,
        pickup_slot_id, pickup_date, pickup_time, return_date, return_time, notes,
        created_at, updated_at
      ) VALUES (
        sale_id, sale_number, mixed.customer_id, mixed.customer_name, mixed.customer_phone, mixed.customer_email,
        CASE WHEN mixed.status IN ('active_rental', 'return_due', 'returned', 'inspection') THEN 'confirmed' ELSE mixed.status END,
        'purchase', mixed.payment_status,
        mixed.purchase_subtotal, 0, mixed.purchase_subtotal, 0,
        ROUND(mixed.purchase_subtotal * 0.15, 2), 0,
        mixed.purchase_subtotal + ROUND(mixed.purchase_subtotal * 0.15, 2),
        mixed.pickup_slot_id, mixed.pickup_date, mixed.pickup_time, NULL, NULL,
        COALESCE(mixed.notes, '') || ' [split from mixed order ' || mixed.order_number || ']',
        mixed.created_at, NOW()
      );
      UPDATE order_items SET order_id = sale_id WHERE order_id = mixed.id AND item_type = 'purchase';
      UPDATE orders
      SET
        order_type = 'rental',
        subtotal = rental_subtotal,
        purchase_subtotal = 0,
        vat = ROUND(rental_subtotal * 0.15, 2),
        total = rental_subtotal + ROUND(rental_subtotal * 0.15, 2) + deposit
      WHERE id = mixed.id;
    ELSIF EXISTS (SELECT 1 FROM order_items i WHERE i.order_id = mixed.id AND i.item_type = 'purchase') THEN
      UPDATE orders SET order_type = 'purchase' WHERE id = mixed.id;
    ELSE
      UPDATE orders SET order_type = 'rental' WHERE id = mixed.id;
    END IF;
  END LOOP;
END $$;

UPDATE orders SET order_type = 'sale' WHERE order_type = 'purchase';
UPDATE order_items SET item_type = 'sale' WHERE item_type = 'purchase';

-- Recreate helpers that referenced the old user_role enum before dropping it.
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid()
      AND status = 'active'
      AND role::text IN ('admin', 'super_admin')
  );
$$;

DROP TYPE IF EXISTS order_type;
CREATE TYPE order_type AS ENUM ('sale', 'rental');
ALTER TABLE orders
  ALTER COLUMN order_type TYPE order_type USING order_type::order_type;

DROP TYPE IF EXISTS item_type;
CREATE TYPE item_type AS ENUM ('sale', 'rental');
ALTER TABLE order_items
  ALTER COLUMN item_type TYPE item_type USING item_type::item_type;

DROP TYPE IF EXISTS order_status;
CREATE TYPE order_status AS ENUM (
  'new',
  'confirmed',
  'preparing',
  'ready_for_fulfillment',
  'out_for_delivery',
  'ready_for_pickup',
  'delivered',
  'picked_up',
  'active_rental',
  'return_due',
  'return_in_progress',
  'returned',
  'inspection',
  'completed',
  'cancelled'
);

ALTER TABLE orders
  ALTER COLUMN status TYPE order_status USING status::order_status;
ALTER TABLE orders
  ALTER COLUMN status SET DEFAULT 'new';

ALTER TABLE order_status_history
  ALTER COLUMN status TYPE order_status USING status::order_status;

DROP TYPE IF EXISTS user_role;
CREATE TYPE user_role AS ENUM (
  'customer',
  'admin',
  'staff',
  'warehouse',
  'delivery_agent',
  'manager',
  'user',
  'super_admin'
);

ALTER TABLE profiles
  ALTER COLUMN role TYPE user_role USING role::user_role;
ALTER TABLE profiles
  ALTER COLUMN role SET DEFAULT 'customer';

-- ---------------------------------------------------------------------------
-- Products: offering_type (exactly one channel). Pricing columns are preserved.
-- ---------------------------------------------------------------------------
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS offering_type offering_type;

UPDATE products
SET offering_type = CASE
  WHEN purchase_enabled IS TRUE AND rental_enabled IS NOT TRUE THEN 'sale'::offering_type
  ELSE 'rental'::offering_type
END
WHERE offering_type IS NULL;

ALTER TABLE products
  ALTER COLUMN offering_type SET DEFAULT 'rental';
ALTER TABLE products
  ALTER COLUMN offering_type SET NOT NULL;

-- ---------------------------------------------------------------------------
-- Pickup slots belong to a branch
-- ---------------------------------------------------------------------------
ALTER TABLE pickup_slots
  ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id) ON DELETE RESTRICT;

UPDATE pickup_slots
SET branch_id = 'a0000000-0000-4000-8000-000000000001'
WHERE branch_id IS NULL;

ALTER TABLE pickup_slots
  ALTER COLUMN branch_id SET NOT NULL;

-- ---------------------------------------------------------------------------
-- Orders: fulfillment, branch, address, delivery fee
-- ---------------------------------------------------------------------------
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS fulfillment_method fulfillment_method;
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id) ON DELETE RESTRICT;
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS delivery_address_id UUID REFERENCES delivery_addresses(id) ON DELETE RESTRICT;
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(12, 2) NOT NULL DEFAULT 0;

UPDATE orders
SET
  fulfillment_method = COALESCE(fulfillment_method, 'pickup'),
  branch_id = COALESCE(branch_id, 'a0000000-0000-4000-8000-000000000001')
WHERE fulfillment_method IS NULL OR branch_id IS NULL;

ALTER TABLE orders
  ALTER COLUMN fulfillment_method SET DEFAULT 'pickup';
ALTER TABLE orders
  ALTER COLUMN fulfillment_method SET NOT NULL;

ALTER TABLE orders
  ALTER COLUMN pickup_date DROP NOT NULL;
ALTER TABLE orders
  ALTER COLUMN pickup_time DROP NOT NULL;

ALTER TABLE order_status_history
  ADD COLUMN IF NOT EXISTS actor_role actor_role;

UPDATE order_status_history
SET actor_role = COALESCE(actor_role, 'system');

ALTER TABLE order_status_history
  ALTER COLUMN actor_role SET DEFAULT 'system';

-- inventory_reservations.order_id historically had no FK
DO $$ BEGIN
  ALTER TABLE inventory_reservations
    ADD CONSTRAINT inventory_reservations_order_id_fkey
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_column THEN NULL;
END $$;

-- ---------------------------------------------------------------------------
-- Delivery tasks
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS delivery_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  task_type delivery_task_type NOT NULL,
  status delivery_task_status NOT NULL DEFAULT 'assigned',
  scheduled_at TIMESTAMPTZ,
  assigned_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS delivery_task_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES delivery_tasks(id) ON DELETE CASCADE,
  status delivery_task_status NOT NULL,
  changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_role actor_role NOT NULL DEFAULT 'system',
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Constraints
-- ---------------------------------------------------------------------------
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_fulfillment_integrity;
ALTER TABLE orders ADD CONSTRAINT orders_fulfillment_integrity CHECK (
  (fulfillment_method = 'pickup' AND branch_id IS NOT NULL)
  OR
  (fulfillment_method = 'delivery' AND delivery_address_id IS NOT NULL)
);

CREATE OR REPLACE FUNCTION is_valid_order_status(p_type order_type, p_status order_status)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT
    CASE
      WHEN p_status IN (
        'new', 'confirmed', 'preparing', 'ready_for_fulfillment',
        'out_for_delivery', 'ready_for_pickup', 'delivered', 'picked_up',
        'completed', 'cancelled'
      ) THEN TRUE
      WHEN p_type = 'rental' AND p_status IN (
        'active_rental', 'return_due', 'return_in_progress', 'returned', 'inspection'
      ) THEN TRUE
      ELSE FALSE
    END;
$$;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_matches_type;
ALTER TABLE orders ADD CONSTRAINT orders_status_matches_type CHECK (
  is_valid_order_status(order_type, status)
);

ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_rental_dates;
ALTER TABLE order_items ADD CONSTRAINT order_items_rental_dates CHECK (
  (item_type = 'sale')
  OR (
    item_type = 'rental'
    AND rental_start_date IS NOT NULL
    AND rental_end_date IS NOT NULL
    AND rental_end_date > rental_start_date
  )
);

-- ---------------------------------------------------------------------------
-- Updated_at triggers
-- ---------------------------------------------------------------------------
DROP TRIGGER IF EXISTS branches_updated_at ON branches;
CREATE TRIGGER branches_updated_at BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS delivery_addresses_updated_at ON delivery_addresses;
CREATE TRIGGER delivery_addresses_updated_at BEFORE UPDATE ON delivery_addresses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS delivery_tasks_updated_at ON delivery_tasks;
CREATE TRIGGER delivery_tasks_updated_at BEFORE UPDATE ON delivery_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS products_updated_at ON products;
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS orders_updated_at ON orders;
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ---------------------------------------------------------------------------
-- Indexes (skip names that already exist)
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_offering_type ON products(offering_type);
CREATE INDEX IF NOT EXISTS idx_products_active_offering ON products(is_active, offering_type);
CREATE INDEX IF NOT EXISTS idx_orders_order_type ON orders(order_type);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_branch_id ON orders(branch_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON inventory_reservations(status);
CREATE INDEX IF NOT EXISTS idx_reservations_product_status_dates
  ON inventory_reservations(product_id, status, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_delivery_tasks_agent_id ON delivery_tasks(agent_id);
CREATE INDEX IF NOT EXISTS idx_delivery_tasks_status ON delivery_tasks(status);
CREATE INDEX IF NOT EXISTS idx_delivery_tasks_scheduled_at ON delivery_tasks(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_delivery_tasks_order_id ON delivery_tasks(order_id);
CREATE INDEX IF NOT EXISTS idx_pickup_slots_branch_id ON pickup_slots(branch_id);
CREATE INDEX IF NOT EXISTS idx_pickup_slots_date ON pickup_slots(date);
CREATE INDEX IF NOT EXISTS idx_delivery_addresses_customer_id ON delivery_addresses(customer_id);
CREATE INDEX IF NOT EXISTS idx_branches_is_active ON branches(is_active);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON order_status_history(order_id);

-- ---------------------------------------------------------------------------
-- Role helpers
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION has_any_role(VARIADIC roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profiles
    WHERE user_id = auth.uid()
      AND status = 'active'
      AND role::text = ANY (roles)
  );
$$;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT has_any_role('admin', 'super_admin');
$$;

CREATE OR REPLACE FUNCTION is_manager()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT has_any_role('admin', 'super_admin', 'manager');
$$;

CREATE OR REPLACE FUNCTION is_warehouse()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT has_any_role('admin', 'super_admin', 'manager', 'warehouse');
$$;

CREATE OR REPLACE FUNCTION is_staff_ops()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT has_any_role('admin', 'super_admin', 'manager', 'staff', 'warehouse');
$$;

CREATE OR REPLACE FUNCTION current_actor_role()
RETURNS actor_role
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role::text::actor_role FROM profiles WHERE user_id = auth.uid() LIMIT 1),
    'system'::actor_role
  );
$$;

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'customer'
  );
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Inventory: overlap-aware availability + atomic reservation
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION rental_available_quantity(
  p_product_id UUID,
  p_start_date DATE,
  p_end_date DATE,
  p_exclude_reservation_id UUID DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_stock INTEGER;
  v_damaged INTEGER;
  v_maintenance INTEGER;
  v_offering offering_type;
  v_active BOOLEAN;
  v_reserved INTEGER;
BEGIN
  SELECT stock_quantity, damaged_quantity, maintenance_quantity, offering_type, is_active
  INTO v_stock, v_damaged, v_maintenance, v_offering, v_active
  FROM products
  WHERE id = p_product_id;

  IF NOT FOUND OR v_active IS NOT TRUE OR v_offering <> 'rental' THEN
    RETURN 0;
  END IF;

  IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date <= p_start_date THEN
    RETURN 0;
  END IF;

  SELECT COALESCE(SUM(quantity), 0)
  INTO v_reserved
  FROM inventory_reservations
  WHERE product_id = p_product_id
    AND status IN ('reserved', 'active')
    AND start_date < p_end_date
    AND end_date > p_start_date
    AND (p_exclude_reservation_id IS NULL OR id <> p_exclude_reservation_id);

  RETURN GREATEST(0, v_stock - v_damaged - v_maintenance - v_reserved);
END;
$$;

CREATE OR REPLACE FUNCTION check_rental_availability(
  p_product_id UUID,
  p_quantity INTEGER,
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE (available INTEGER, requested INTEGER, ok BOOLEAN)
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_available INTEGER;
BEGIN
  v_available := rental_available_quantity(p_product_id, p_start_date, p_end_date, NULL);
  available := v_available;
  requested := COALESCE(p_quantity, 0);
  ok := (p_quantity IS NOT NULL AND p_quantity > 0 AND v_available >= p_quantity);
  RETURN NEXT;
END;
$$;

CREATE OR REPLACE FUNCTION reserve_rental_inventory(
  p_product_id UUID,
  p_order_id UUID,
  p_quantity INTEGER,
  p_start_date DATE,
  p_end_date DATE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_available INTEGER;
  v_id UUID;
  v_offering offering_type;
BEGIN
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'invalid_quantity' USING ERRCODE = 'P0001';
  END IF;
  IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date <= p_start_date THEN
    RAISE EXCEPTION 'invalid_rental_dates' USING ERRCODE = 'P0001';
  END IF;

  SELECT offering_type INTO v_offering
  FROM products
  WHERE id = p_product_id AND is_active = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'product_not_found' USING ERRCODE = 'P0001';
  END IF;
  IF v_offering <> 'rental' THEN
    RAISE EXCEPTION 'product_not_rental' USING ERRCODE = 'P0001';
  END IF;

  v_available := rental_available_quantity(p_product_id, p_start_date, p_end_date, NULL);
  IF v_available < p_quantity THEN
    RAISE EXCEPTION 'insufficient_rental_inventory' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO inventory_reservations (
    product_id, order_id, quantity, start_date, end_date, status
  ) VALUES (
    p_product_id, p_order_id, p_quantity, p_start_date, p_end_date, 'reserved'
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION release_rental_reservation(p_reservation_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE inventory_reservations
  SET status = 'released'
  WHERE id = p_reservation_id
    AND status IN ('reserved', 'active');
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION release_order_reservations(p_order_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE inventory_reservations
  SET status = 'released'
  WHERE order_id = p_order_id
    AND status IN ('reserved', 'active');
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION enforce_rental_reservation_capacity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_available INTEGER;
BEGIN
  IF NEW.status NOT IN ('reserved', 'active') THEN
    RETURN NEW;
  END IF;

  PERFORM 1 FROM products WHERE id = NEW.product_id FOR UPDATE;

  v_available := rental_available_quantity(
    NEW.product_id,
    NEW.start_date,
    NEW.end_date,
    CASE WHEN TG_OP = 'UPDATE' THEN NEW.id ELSE NULL END
  );

  IF v_available < NEW.quantity THEN
    RAISE EXCEPTION 'insufficient_rental_inventory' USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS inventory_reservations_capacity ON inventory_reservations;
CREATE TRIGGER inventory_reservations_capacity
  BEFORE INSERT OR UPDATE OF quantity, start_date, end_date, status, product_id
  ON inventory_reservations
  FOR EACH ROW
  EXECUTE FUNCTION enforce_rental_reservation_capacity();

REVOKE ALL ON FUNCTION reserve_rental_inventory(UUID, UUID, INTEGER, DATE, DATE) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION release_rental_reservation(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION release_order_reservations(UUID) FROM PUBLIC, anon, authenticated;

DO $$ BEGIN
  GRANT EXECUTE ON FUNCTION reserve_rental_inventory(UUID, UUID, INTEGER, DATE, DATE) TO service_role;
  GRANT EXECUTE ON FUNCTION release_rental_reservation(UUID) TO service_role;
  GRANT EXECUTE ON FUNCTION release_order_reservations(UUID) TO service_role;
EXCEPTION WHEN undefined_object THEN NULL;
END $$;

GRANT EXECUTE ON FUNCTION check_rental_availability(UUID, INTEGER, DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION rental_available_quantity(UUID, DATE, DATE, UUID) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Append-only history + agent cannot self-assign
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_history_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'history is append-only' USING ERRCODE = 'P0001';
END;
$$;

DROP TRIGGER IF EXISTS order_status_history_no_update ON order_status_history;
CREATE TRIGGER order_status_history_no_update
  BEFORE UPDATE OR DELETE ON order_status_history
  FOR EACH ROW EXECUTE FUNCTION prevent_history_mutation();

DROP TRIGGER IF EXISTS delivery_task_status_history_no_update ON delivery_task_status_history;
CREATE TRIGGER delivery_task_status_history_no_update
  BEFORE UPDATE OR DELETE ON delivery_task_status_history
  FOR EACH ROW EXECUTE FUNCTION prevent_history_mutation();

CREATE OR REPLACE FUNCTION protect_delivery_task_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' AND NEW.agent_id IS NOT NULL AND NOT is_manager() THEN
    RAISE EXCEPTION 'cannot_self_assign_delivery_task' USING ERRCODE = 'P0001';
  END IF;

  IF TG_OP = 'UPDATE' AND NOT is_manager() THEN
    IF NEW.agent_id IS DISTINCT FROM OLD.agent_id
       OR NEW.order_id IS DISTINCT FROM OLD.order_id
       OR NEW.task_type IS DISTINCT FROM OLD.task_type THEN
      RAISE EXCEPTION 'agents_cannot_reassign_tasks' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS delivery_tasks_protect_assignment ON delivery_tasks;
CREATE TRIGGER delivery_tasks_protect_assignment
  BEFORE INSERT OR UPDATE ON delivery_tasks
  FOR EACH ROW EXECUTE FUNCTION protect_delivery_task_assignment();

CREATE OR REPLACE FUNCTION protect_profile_privileged_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF NOT is_manager() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'cannot_change_role' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'cannot_change_status' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_protect_privileged_fields ON profiles;
CREATE TRIGGER profiles_protect_privileged_fields
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION protect_profile_privileged_fields();

CREATE OR REPLACE FUNCTION enforce_order_item_channel()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_order_type order_type;
  v_offering offering_type;
BEGIN
  SELECT order_type INTO v_order_type FROM orders WHERE id = NEW.order_id;
  IF v_order_type::text IS DISTINCT FROM NEW.item_type::text THEN
    RAISE EXCEPTION 'order_item_type_mismatch' USING ERRCODE = 'P0001';
  END IF;

  SELECT offering_type INTO v_offering FROM products WHERE id = NEW.product_id;
  IF v_offering::text IS DISTINCT FROM NEW.item_type::text THEN
    RAISE EXCEPTION 'product_offering_mismatch' USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS order_items_enforce_channel ON order_items;
CREATE TRIGGER order_items_enforce_channel
  BEFORE INSERT OR UPDATE ON order_items
  FOR EACH ROW EXECUTE FUNCTION enforce_order_item_channel();

CREATE OR REPLACE FUNCTION enforce_pickup_slot_branch()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_slot_branch UUID;
BEGIN
  IF NEW.fulfillment_method = 'pickup' AND NEW.pickup_slot_id IS NOT NULL THEN
    SELECT branch_id INTO v_slot_branch FROM pickup_slots WHERE id = NEW.pickup_slot_id;
    IF v_slot_branch IS DISTINCT FROM NEW.branch_id THEN
      RAISE EXCEPTION 'pickup_slot_branch_mismatch' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_pickup_slot_branch ON orders;
CREATE TRIGGER orders_pickup_slot_branch
  BEFORE INSERT OR UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION enforce_pickup_slot_branch();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_task_status_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "customers insert own orders" ON orders;
DROP POLICY IF EXISTS "admin manage orders" ON orders;
DROP POLICY IF EXISTS "customers read own orders" ON orders;
DROP POLICY IF EXISTS "admin manage order items" ON order_items;
DROP POLICY IF EXISTS "customers read own order items" ON order_items;
DROP POLICY IF EXISTS "admin manage history" ON order_status_history;
DROP POLICY IF EXISTS "customers read own history" ON order_status_history;
DROP POLICY IF EXISTS "admin manage reservations" ON inventory_reservations;
DROP POLICY IF EXISTS "customers read own reservations" ON inventory_reservations;
DROP POLICY IF EXISTS "admin manage returns" ON rental_returns;
DROP POLICY IF EXISTS "customers read own returns" ON rental_returns;
DROP POLICY IF EXISTS "admin manage return items" ON rental_return_items;
DROP POLICY IF EXISTS "admin manage products" ON products;
DROP POLICY IF EXISTS "public read products" ON products;
DROP POLICY IF EXISTS "admin manage product categories" ON product_categories;
DROP POLICY IF EXISTS "public read product categories" ON product_categories;
DROP POLICY IF EXISTS "admin manage pickup slots" ON pickup_slots;
DROP POLICY IF EXISTS "public read pickup slots" ON pickup_slots;
DROP POLICY IF EXISTS "customers manage favorites" ON favorites;

CREATE POLICY "public read products" ON products
  FOR SELECT USING (is_active = true OR is_staff_ops());
CREATE POLICY "managers manage products" ON products
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());
CREATE POLICY "warehouse update products" ON products
  FOR UPDATE USING (is_warehouse()) WITH CHECK (is_warehouse());

CREATE POLICY "public read product categories" ON product_categories
  FOR SELECT USING (is_active = true OR is_staff_ops());
CREATE POLICY "managers manage product categories" ON product_categories
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());

CREATE POLICY "public read branches" ON branches
  FOR SELECT USING (is_active = true OR is_staff_ops());
CREATE POLICY "managers manage branches" ON branches
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());

CREATE POLICY "public read pickup slots" ON pickup_slots
  FOR SELECT USING (is_active = true OR is_staff_ops());
CREATE POLICY "managers manage pickup slots" ON pickup_slots
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());

CREATE POLICY "customers manage own delivery addresses" ON delivery_addresses
  FOR ALL USING (customer_id = current_profile_id())
  WITH CHECK (customer_id = current_profile_id());
CREATE POLICY "managers manage delivery addresses" ON delivery_addresses
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());
CREATE POLICY "agents read assigned delivery addresses" ON delivery_addresses
  FOR SELECT USING (
    has_any_role('delivery_agent')
    AND EXISTS (
      SELECT 1
      FROM delivery_tasks t
      JOIN orders o ON o.id = t.order_id
      WHERE t.agent_id = current_profile_id()
        AND o.delivery_address_id = delivery_addresses.id
    )
  );

CREATE POLICY "customers read own orders" ON orders
  FOR SELECT USING (customer_id = current_profile_id());
CREATE POLICY "staff read orders" ON orders
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "staff update orders" ON orders
  FOR UPDATE USING (is_staff_ops()) WITH CHECK (is_staff_ops());
CREATE POLICY "managers manage orders" ON orders
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());
CREATE POLICY "agents read assigned orders" ON orders
  FOR SELECT USING (
    has_any_role('delivery_agent')
    AND EXISTS (
      SELECT 1 FROM delivery_tasks t
      WHERE t.order_id = orders.id
        AND t.agent_id = current_profile_id()
    )
  );

CREATE POLICY "customers read own order items" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.customer_id = current_profile_id()
    )
  );
CREATE POLICY "staff read order items" ON order_items
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "managers manage order items" ON order_items
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());
CREATE POLICY "agents read assigned order items" ON order_items
  FOR SELECT USING (
    has_any_role('delivery_agent')
    AND EXISTS (
      SELECT 1 FROM delivery_tasks t
      WHERE t.order_id = order_items.order_id
        AND t.agent_id = current_profile_id()
    )
  );

CREATE POLICY "customers read own history" ON order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.customer_id = current_profile_id()
    )
  );
CREATE POLICY "staff read history" ON order_status_history
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "staff insert history" ON order_status_history
  FOR INSERT WITH CHECK (is_staff_ops());
CREATE POLICY "agents read assigned history" ON order_status_history
  FOR SELECT USING (
    has_any_role('delivery_agent')
    AND EXISTS (
      SELECT 1 FROM delivery_tasks t
      WHERE t.order_id = order_status_history.order_id
        AND t.agent_id = current_profile_id()
    )
  );

CREATE POLICY "customers read own reservations" ON inventory_reservations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.customer_id = current_profile_id()
    )
  );
CREATE POLICY "warehouse manage reservations" ON inventory_reservations
  FOR ALL USING (is_warehouse()) WITH CHECK (is_warehouse());

CREATE POLICY "customers read own returns" ON rental_returns
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.customer_id = current_profile_id()
    )
  );
CREATE POLICY "staff read returns" ON rental_returns
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "managers manage returns" ON rental_returns
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());

CREATE POLICY "customers read own return items" ON rental_return_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM rental_returns r
      JOIN orders o ON o.id = r.order_id
      WHERE r.id = return_id AND o.customer_id = current_profile_id()
    )
  );
CREATE POLICY "managers manage return items" ON rental_return_items
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());
CREATE POLICY "staff read return items" ON rental_return_items
  FOR SELECT USING (is_staff_ops());

CREATE POLICY "customers manage favorites" ON favorites
  FOR ALL USING (customer_id = current_profile_id())
  WITH CHECK (customer_id = current_profile_id());
CREATE POLICY "managers read favorites" ON favorites
  FOR SELECT USING (is_manager());

CREATE POLICY "agents read assigned tasks" ON delivery_tasks
  FOR SELECT USING (agent_id = current_profile_id() AND has_any_role('delivery_agent'));
CREATE POLICY "agents update assigned tasks" ON delivery_tasks
  FOR UPDATE USING (agent_id = current_profile_id() AND has_any_role('delivery_agent'))
  WITH CHECK (agent_id = current_profile_id() AND has_any_role('delivery_agent'));
CREATE POLICY "staff read delivery tasks" ON delivery_tasks
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "managers manage delivery tasks" ON delivery_tasks
  FOR ALL USING (is_manager()) WITH CHECK (is_manager());

CREATE POLICY "agents read own task history" ON delivery_task_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM delivery_tasks t
      WHERE t.id = task_id AND t.agent_id = current_profile_id()
    )
  );
CREATE POLICY "agents insert own task history" ON delivery_task_status_history
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM delivery_tasks t
      WHERE t.id = task_id AND t.agent_id = current_profile_id()
    )
    AND has_any_role('delivery_agent')
  );
CREATE POLICY "staff read task history" ON delivery_task_status_history
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "staff insert task history" ON delivery_task_status_history
  FOR INSERT WITH CHECK (is_staff_ops());

-- Profiles: keep existing owner update; managers already covered by is_admin()
-- policies. Add manager select/update via is_manager by replacing admin-only ones.
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
CREATE POLICY "Managers can view all profiles" ON profiles
  FOR SELECT USING (is_manager());
CREATE POLICY "Managers can update any profile" ON profiles
  FOR UPDATE USING (is_manager()) WITH CHECK (is_manager());
CREATE POLICY "Staff can view customer profiles" ON profiles
  FOR SELECT USING (is_staff_ops());
CREATE POLICY "Agents read assigned customer profiles" ON profiles
  FOR SELECT USING (
    has_any_role('delivery_agent')
    AND EXISTS (
      SELECT 1
      FROM delivery_tasks t
      JOIN orders o ON o.id = t.order_id
      WHERE t.agent_id = current_profile_id()
        AND o.customer_id = profiles.id
    )
  );

-- ---------------------------------------------------------------------------
-- Storage: keep invitation buckets. Add commerce buckets.
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('delivery-proof', 'delivery-proof', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read product-images" ON storage.objects;
CREATE POLICY "Public read product-images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Staff upload product-images" ON storage.objects;
CREATE POLICY "Staff upload product-images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images' AND is_staff_ops()
  );

DROP POLICY IF EXISTS "Managers manage product-images" ON storage.objects;
CREATE POLICY "Managers manage product-images" ON storage.objects
  FOR ALL USING (bucket_id = 'product-images' AND is_manager());

DROP POLICY IF EXISTS "Agents read delivery-proof" ON storage.objects;
CREATE POLICY "Agents read delivery-proof" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'delivery-proof'
    AND (
      is_staff_ops()
      OR (
        has_any_role('delivery_agent')
        AND (storage.foldername(name))[1] = current_profile_id()::text
      )
    )
  );

DROP POLICY IF EXISTS "Agents upload delivery-proof" ON storage.objects;
CREATE POLICY "Agents upload delivery-proof" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'delivery-proof'
    AND (
      is_staff_ops()
      OR (
        has_any_role('delivery_agent')
        AND (storage.foldername(name))[1] = current_profile_id()::text
      )
    )
  );

-- ---------------------------------------------------------------------------
-- Realtime (ignore if publication is missing)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE orders;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE order_status_history;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE delivery_tasks;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE delivery_task_status_history;
EXCEPTION WHEN others THEN NULL;
END $$;
