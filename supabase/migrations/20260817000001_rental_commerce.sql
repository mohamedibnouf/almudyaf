-- Almudyaf event rental + shop schema
CREATE TYPE order_type AS ENUM ('rental', 'purchase', 'mixed');
CREATE TYPE order_status AS ENUM (
  'new', 'under_review', 'confirmed', 'preparing', 'ready_for_pickup',
  'picked_up', 'on_rent', 'awaiting_return', 'returned', 'completed', 'cancelled'
);
CREATE TYPE item_type AS ENUM ('rental', 'purchase');
CREATE TYPE reservation_status AS ENUM ('reserved', 'active', 'released', 'completed');
CREATE TYPE payment_status AS ENUM ('unpaid', 'pay_on_pickup', 'pending_confirmation', 'paid');
CREATE TYPE rental_period_type AS ENUM ('day', 'event');
CREATE TYPE return_condition AS ENUM ('normal', 'damaged', 'missing');

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT;

CREATE TABLE IF NOT EXISTS product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT,
  description_en TEXT,
  icon TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT NOT NULL UNIQUE,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  specs_ar TEXT,
  specs_en TEXT,
  product_category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  event_category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  visual JSONB NOT NULL DEFAULT '{}',
  rental_enabled BOOLEAN NOT NULL DEFAULT true,
  purchase_enabled BOOLEAN NOT NULL DEFAULT false,
  rental_price NUMERIC(10,2),
  purchase_price NUMERIC(10,2),
  rental_price_unit TEXT NOT NULL DEFAULT 'piece',
  rental_period_type rental_period_type NOT NULL DEFAULT 'day',
  minimum_rental_quantity INTEGER NOT NULL DEFAULT 1,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  damaged_quantity INTEGER NOT NULL DEFAULT 0,
  maintenance_quantity INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_new BOOLEAN NOT NULL DEFAULT false,
  is_popular BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  rating NUMERIC(3,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventory_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  order_id UUID NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status reservation_status NOT NULL DEFAULT 'reserved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date > start_date)
);

CREATE TABLE IF NOT EXISTS pickup_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_orders INTEGER NOT NULL DEFAULT 10,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  status order_status NOT NULL DEFAULT 'new',
  order_type order_type NOT NULL,
  payment_status payment_status NOT NULL DEFAULT 'pending_confirmation',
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

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  item_type item_type NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL,
  rental_start_date DATE,
  rental_end_date DATE,
  rental_days INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status order_status NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rental_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  returned_at TIMESTAMPTZ,
  condition return_condition NOT NULL DEFAULT 'normal',
  notes TEXT,
  late_days INTEGER NOT NULL DEFAULT 0,
  late_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  processed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rental_return_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  return_id UUID NOT NULL REFERENCES rental_returns(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  expected_quantity INTEGER NOT NULL DEFAULT 0,
  returned_quantity INTEGER NOT NULL DEFAULT 0,
  damaged_quantity INTEGER NOT NULL DEFAULT 0,
  missing_quantity INTEGER NOT NULL DEFAULT 0,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(product_category_id);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_reservations_product ON inventory_reservations(product_id);
CREATE INDEX IF NOT EXISTS idx_reservations_dates ON inventory_reservations(start_date, end_date);

ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pickup_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE rental_return_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read product categories" ON product_categories FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "admin manage product categories" ON product_categories FOR ALL USING (is_admin());
CREATE POLICY "public read products" ON products FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "admin manage products" ON products FOR ALL USING (is_admin());
CREATE POLICY "public read pickup slots" ON pickup_slots FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "admin manage pickup slots" ON pickup_slots FOR ALL USING (is_admin());
CREATE POLICY "customers read own orders" ON orders FOR SELECT USING (customer_id = current_profile_id() OR is_admin());
CREATE POLICY "customers insert own orders" ON orders FOR INSERT WITH CHECK (customer_id = current_profile_id() OR customer_id IS NULL OR is_admin());
CREATE POLICY "admin manage orders" ON orders FOR ALL USING (is_admin());
CREATE POLICY "customers read own order items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (o.customer_id = current_profile_id() OR is_admin()))
);
CREATE POLICY "admin manage order items" ON order_items FOR ALL USING (is_admin());
CREATE POLICY "customers read own history" ON order_status_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (o.customer_id = current_profile_id() OR is_admin()))
);
CREATE POLICY "admin manage history" ON order_status_history FOR ALL USING (is_admin());
CREATE POLICY "admin manage reservations" ON inventory_reservations FOR ALL USING (is_admin());
CREATE POLICY "customers read own reservations" ON inventory_reservations FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (o.customer_id = current_profile_id() OR is_admin()))
);
CREATE POLICY "admin manage returns" ON rental_returns FOR ALL USING (is_admin());
CREATE POLICY "customers read own returns" ON rental_returns FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (o.customer_id = current_profile_id() OR is_admin()))
);
CREATE POLICY "admin manage return items" ON rental_return_items FOR ALL USING (is_admin());
CREATE POLICY "customers manage favorites" ON favorites FOR ALL USING (customer_id = current_profile_id() OR is_admin());
