-- Almudyaf Platform - Initial Schema
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types
CREATE TYPE user_role AS ENUM ('user', 'admin', 'super_admin');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE invitation_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE rsvp_status AS ENUM ('pending', 'attending', 'not_attending', 'maybe');
CREATE TYPE contact_status AS ENUM ('new', 'read', 'replied', 'archived');

-- Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'user',
  status user_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Event categories
CREATE TABLE event_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT,
  description_en TEXT,
  image_url TEXT,
  icon TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Invitation templates
CREATE TABLE invitation_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  preview_image TEXT,
  theme_config JSONB NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Invitations
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  template_id UUID REFERENCES invitation_templates(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  host_name TEXT NOT NULL,
  description TEXT,
  event_date DATE,
  event_time TIME,
  location TEXT,
  address TEXT,
  map_url TEXT,
  cover_image TEXT,
  status invitation_status NOT NULL DEFAULT 'draft',
  settings JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Guests
CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  rsvp_status rsvp_status NOT NULL DEFAULT 'pending',
  attendees_count INTEGER NOT NULL DEFAULT 1 CHECK (attendees_count >= 0),
  notes TEXT,
  invited_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Invitation views
CREATE TABLE invitation_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES guests(id) ON DELETE SET NULL,
  ip_hash TEXT,
  user_agent TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Testimonials
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT,
  content_ar TEXT NOT NULL,
  content_en TEXT NOT NULL,
  avatar_url TEXT,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- FAQs
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_ar TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_ar TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Site settings
CREATE TABLE site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Contact messages
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status contact_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_event_categories_slug ON event_categories(slug);
CREATE INDEX idx_event_categories_active_sort ON event_categories(is_active, sort_order);
CREATE INDEX idx_invitation_templates_category ON invitation_templates(category_id);
CREATE INDEX idx_invitation_templates_featured ON invitation_templates(is_featured, is_active);
CREATE INDEX idx_invitations_owner ON invitations(owner_id);
CREATE INDEX idx_invitations_slug ON invitations(slug);
CREATE INDEX idx_invitations_status ON invitations(status);
CREATE INDEX idx_invitations_category ON invitations(category_id);
CREATE INDEX idx_invitations_created ON invitations(created_at DESC);
CREATE INDEX idx_guests_invitation ON guests(invitation_id);
CREATE INDEX idx_guests_rsvp ON guests(rsvp_status);
CREATE INDEX idx_invitation_views_invitation ON invitation_views(invitation_id);
CREATE INDEX idx_testimonials_active ON testimonials(is_active, sort_order);
CREATE INDEX idx_faqs_active ON faqs(is_active, sort_order);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER event_categories_updated_at BEFORE UPDATE ON event_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER invitation_templates_updated_at BEFORE UPDATE ON invitation_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER invitations_updated_at BEFORE UPDATE ON invitations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER guests_updated_at BEFORE UPDATE ON guests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER testimonials_updated_at BEFORE UPDATE ON testimonials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER faqs_updated_at BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
    AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper: get current profile id
CREATE OR REPLACE FUNCTION current_profile_id()
RETURNS UUID AS $$
  SELECT id FROM profiles WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can update any profile" ON profiles
  FOR UPDATE USING (is_admin());
CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (is_admin());

-- Event categories policies
CREATE POLICY "Anyone can view active categories" ON event_categories
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage categories" ON event_categories
  FOR ALL USING (is_admin());

-- Invitation templates policies
CREATE POLICY "Anyone can view active templates" ON invitation_templates
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage templates" ON invitation_templates
  FOR ALL USING (is_admin());

-- Invitations policies
CREATE POLICY "Owners can manage own invitations" ON invitations
  FOR ALL USING (owner_id = current_profile_id());
CREATE POLICY "Anyone can view published invitations" ON invitations
  FOR SELECT USING (status = 'published' OR owner_id = current_profile_id() OR is_admin());
CREATE POLICY "Admins manage all invitations" ON invitations
  FOR ALL USING (is_admin());

-- Guests policies
CREATE POLICY "Invitation owners manage guests" ON guests
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM invitations i
      WHERE i.id = guests.invitation_id
      AND (i.owner_id = current_profile_id() OR is_admin())
    )
  );
CREATE POLICY "Anyone can RSVP on published invitations" ON guests
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations i
      WHERE i.id = guests.invitation_id AND i.status = 'published'
    )
  );
CREATE POLICY "Public can update own RSVP" ON guests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM invitations i
      WHERE i.id = guests.invitation_id AND i.status = 'published'
    )
  );

-- Invitation views policies
CREATE POLICY "Anyone can record views on published invitations" ON invitation_views
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations i
      WHERE i.id = invitation_views.invitation_id AND i.status = 'published'
    )
  );
CREATE POLICY "Owners can view invitation analytics" ON invitation_views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM invitations i
      WHERE i.id = invitation_views.invitation_id
      AND (i.owner_id = current_profile_id() OR is_admin())
    )
  );

-- Testimonials policies
CREATE POLICY "Anyone can view active testimonials" ON testimonials
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage testimonials" ON testimonials
  FOR ALL USING (is_admin());

-- FAQs policies
CREATE POLICY "Anyone can view active faqs" ON faqs
  FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admins manage faqs" ON faqs
  FOR ALL USING (is_admin());

-- Site settings policies
CREATE POLICY "Anyone can read site settings" ON site_settings
  FOR SELECT USING (true);
CREATE POLICY "Admins manage site settings" ON site_settings
  FOR ALL USING (is_admin());

-- Contact messages policies
CREATE POLICY "Anyone can submit contact messages" ON contact_messages
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins manage contact messages" ON contact_messages
  FOR ALL USING (is_admin());
