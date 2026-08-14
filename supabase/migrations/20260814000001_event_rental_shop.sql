-- Event rental & shopping schema (additive). Invitation tables remain unused.

CREATE TYPE order_type AS ENUM ('rental', 'purchase', 'mixed');
CREATE TYPE order_item_type AS ENUM ('rental', 'purchase');
CREATE TYPE order_status AS ENUM (
  'new',
  'under_review',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'on_rent',
  'awaiting_return',
  'returned',
  'completed',
  'cancelled'
);
CREATE TYPE reservation_status AS ENUM ('reserved', 'active', 'released', 'completed');
CREATE TYPE payment_status AS ENUM ('pending', 'pay_on_pickup', 'paid', 'refunded');
CREATE TYPE return_condition AS ENUM ('normal', 'damaged', 'missing', 'mixed');
CREATE TYPE return_status AS ENUM ('pending', 'processed');
CREATE TYPE rental_period_type AS ENUM ('day', 'event');

CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT,
  description_en TEXT,
  icon TEXT,
  image_url TEXT,
  parent_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT NOT NULL UNIQUE,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT,
  description_en TEXT,
  specs_ar TEXT,
  specs_en TEXT,
  product_category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  event_category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  accent TEXT NOT NULL DEFAULT '#C9A227',
  rental_enabled BOOLEAN NOT NULL DEFAULT true,
  purchase_enabled BOOLEAN NOT NULL DEFAULT false,
  rental_price NUMERIC(12,2),
  purchase_price NUMERIC(12,2),
  rental_price_unit rental_period_type NOT NULL DEFAULT 'day',
  minimum_rental_quantity INTEGER NOT NULL DEFAULT 1 CHECK (minimum_rental_quantity >= 1),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  rented_quantity INTEGER NOT NULL DEFAULT 0 CHECK (rented_quantity >= 0),
  damaged_quantity INTEGER NOT NULL DEFAULT 0 CHECK (damaged_quantity >= 0),
  maintenance_quantity INTEGER NOT NULL DEFAULT 0 CHECK (maintenance_quantity >= 0),
  rating NUMERIC(3,2),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_popular BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (rental_enabled = false OR rental_price IS NOT NULL),
  CHECK (purchase_enabled = false OR purchase_price IS NOT NULL)
);

CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT,
  alt_ar TEXT,
  alt_en TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE pickup_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_orders INTEGER NOT NULL DEFAULT 10 CHECK (max_orders > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  status order_status NOT NULL DEFAULT 'new',
  order_type order_type NOT NULL,
  payment_status payment_status NOT NULL DEFAULT 'pay_on_pickup',
  payment_method TEXT NOT NULL DEFAULT 'pay_on_pickup',
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  rental_subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  purchase_subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount NUMERIC(12,2) NOT NULL DEFAULT 0,
  vat NUMERIC(12,2) NOT NULL DEFAULT 0,
  deposit NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  pickup_slot_id UUID REFERENCES pickup_slots(id) ON DELETE SET NULL,
  pickup_date DATE NOT NULL,
  pickup_time TIME NOT NULL,
  return_date DATE,
  return_time TIME,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  item_type order_item_type NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  rental_days INTEGER,
  subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
  rental_start_date DATE,
  rental_end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (item_type = 'purchase' AND rental_start_date IS NULL AND rental_end_date IS NULL)
    OR (item_type = 'rental' AND rental_start_date IS NOT NULL AND rental_end_date IS NOT NULL AND rental_end_date > rental_start_date)
  )
);

CREATE TABLE order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status order_status NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE inventory_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status reservation_status NOT NULL DEFAULT 'reserved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date)
);

CREATE TABLE rental_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  returned_at TIMESTAMPTZ,
  condition return_condition NOT NULL DEFAULT 'normal',
  notes TEXT,
  late_days INTEGER NOT NULL DEFAULT 0 CHECK (late_days >= 0),
  late_fee NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (late_fee >= 0),
  status return_status NOT NULL DEFAULT 'pending',
  processed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE rental_return_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  return_id UUID NOT NULL REFERENCES rental_returns(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  expected_quantity INTEGER NOT NULL CHECK (expected_quantity >= 0),
  returned_quantity INTEGER NOT NULL DEFAULT 0 CHECK (returned_quantity >= 0),
  damaged_quantity INTEGER NOT NULL DEFAULT 0 CHECK (damaged_quantity >= 0),
  missing_quantity INTEGER NOT NULL DEFAULT 0 CHECK (missing_quantity >= 0),
  notes TEXT
);

CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, product_id)
);

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_product_category ON products(product_category_id);
CREATE INDEX idx_products_event_category ON products(event_category_id);
CREATE INDEX idx_products_active_featured ON products(is_active, is_featured);
CREATE INDEX idx_product_categories_slug ON product_categories(slug);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_pickup_date ON orders(pickup_date);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_reservations_product ON inventory_reservations(product_id);
CREATE INDEX idx_reservations_start ON inventory_reservations(start_date);
CREATE INDEX idx_reservations_end ON inventory_reservations(end_date);
CREATE INDEX idx_reservations_status ON inventory_reservations(status);
CREATE INDEX idx_pickup_slots_date ON pickup_slots(slot_date);
CREATE INDEX idx_favorites_customer ON favorites(customer_id);

CREATE TRIGGER product_categories_updated_at BEFORE UPDATE ON product_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION overlapping_reserved_quantity(
  p_product_id UUID,
  p_start DATE,
  p_end DATE,
  p_exclude_order UUID DEFAULT NULL
) RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(quantity), 0)::INTEGER
  FROM inventory_reservations
  WHERE product_id = p_product_id
    AND status IN ('reserved', 'active')
    AND start_date < p_end
    AND end_date > p_start
    AND (p_exclude_order IS NULL OR order_id IS DISTINCT FROM p_exclude_order);
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION product_available_quantity(
  p_product_id UUID,
  p_start DATE DEFAULT NULL,
  p_end DATE DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
  p products%ROWTYPE;
  reserved INTEGER;
BEGIN
  SELECT * INTO p FROM products WHERE id = p_product_id;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;
  IF p_start IS NULL OR p_end IS NULL THEN
    RETURN GREATEST(0, p.stock_quantity - p.damaged_quantity - p.maintenance_quantity - p.reserved_quantity - p.rented_quantity);
  END IF;
  reserved := overlapping_reserved_quantity(p_product_id, p_start, p_end);
  RETURN GREATEST(0, p.stock_quantity - p.damaged_quantity - p.maintenance_quantity - reserved);
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION pickup_slot_remaining(p_slot_id UUID) RETURNS INTEGER AS $$
  SELECT s.max_orders - COUNT(o.id)::INTEGER
  FROM pickup_slots s
  LEFT JOIN orders o ON o.pickup_slot_id = s.id AND o.status <> 'cancelled'
  WHERE s.id = p_slot_id
  GROUP BY s.max_orders;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION track_order(p_order_number TEXT, p_phone TEXT)
RETURNS JSONB AS $$
DECLARE
  result JSONB;
BEGIN
  SELECT to_jsonb(o) INTO result
  FROM orders o
  WHERE o.order_number = p_order_number
    AND o.customer_phone = p_phone;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE pickup_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_return_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active product categories" ON product_categories
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage product categories" ON product_categories
  FOR ALL USING (is_admin());

CREATE POLICY "Anyone can view active products" ON products
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage products" ON products
  FOR ALL USING (is_admin());

CREATE POLICY "Anyone can view product images" ON product_images
  FOR SELECT USING (true);
CREATE POLICY "Admins manage product images" ON product_images
  FOR ALL USING (is_admin());

CREATE POLICY "Anyone can view active pickup slots" ON pickup_slots
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage pickup slots" ON pickup_slots
  FOR ALL USING (is_admin());

CREATE POLICY "Customers read own orders" ON orders
  FOR SELECT USING (customer_id = current_profile_id() OR is_admin());
CREATE POLICY "Authenticated customers create orders" ON orders
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND (customer_id IS NULL OR customer_id = current_profile_id())
  );
CREATE POLICY "Admins manage orders" ON orders
  FOR ALL USING (is_admin());

CREATE POLICY "Customers read own order items" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
        AND (o.customer_id = current_profile_id() OR is_admin())
    )
  );
CREATE POLICY "Customers insert order items for own orders" ON order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
        AND (o.customer_id = current_profile_id() OR is_admin())
    )
  );
CREATE POLICY "Admins manage order items" ON order_items
  FOR ALL USING (is_admin());

CREATE POLICY "Customers read own order history" ON order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_status_history.order_id
        AND (o.customer_id = current_profile_id() OR is_admin())
    )
  );
CREATE POLICY "Admins manage order history" ON order_status_history
  FOR ALL USING (is_admin());

CREATE POLICY "Admins manage reservations" ON inventory_reservations
  FOR ALL USING (is_admin());
CREATE POLICY "Customers read reservations for own orders" ON inventory_reservations
  FOR SELECT USING (
    order_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = inventory_reservations.order_id
        AND o.customer_id = current_profile_id()
    )
  );

CREATE POLICY "Admins manage rental returns" ON rental_returns
  FOR ALL USING (is_admin());
CREATE POLICY "Customers read own rental returns" ON rental_returns
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = rental_returns.order_id
        AND o.customer_id = current_profile_id()
    )
  );

CREATE POLICY "Admins manage rental return items" ON rental_return_items
  FOR ALL USING (is_admin());
CREATE POLICY "Customers read own rental return items" ON rental_return_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rental_returns r
      JOIN orders o ON o.id = r.order_id
      WHERE r.id = rental_return_items.return_id
        AND o.customer_id = current_profile_id()
    )
  );

CREATE POLICY "Customers manage own favorites" ON favorites
  FOR ALL USING (customer_id = current_profile_id());
CREATE POLICY "Admins view favorites" ON favorites
  FOR SELECT USING (is_admin());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('products', 'products', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read products" ON storage.objects
  FOR SELECT USING (bucket_id = 'products');
CREATE POLICY "Admins manage product images storage" ON storage.objects
  FOR ALL USING (bucket_id = 'products' AND auth.role() = 'authenticated');
