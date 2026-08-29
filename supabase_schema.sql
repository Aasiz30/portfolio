-- ============================================================================
-- SUPABASE POSTGRESQL PRODUCTION SCHEMA FOR PORTFOLIO & BUSINESS ANALYTICS
-- Tables: admins, clients, orders, expenses, reviews, projects, services,
--         messages, site_settings, proof_screenshots, templates, template_customizations
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. ADMINS TABLE (Role-Based Access Control)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_sign_in_at TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 2. CLIENTS TABLE (Pipeline & CRM)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  status TEXT NOT NULL DEFAULT 'lead' CHECK (status IN ('lead', 'in_progress', 'closed', 'lost')),
  source TEXT NOT NULL DEFAULT 'website',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_clients_created_at ON clients(created_at);

-- ----------------------------------------------------------------------------
-- 3. ORDERS TABLE (Revenue & Production)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  service_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_orders_client_id ON orders(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_completed_at ON orders(completed_at);

-- ----------------------------------------------------------------------------
-- 4. EXPENSES TABLE (Cost Tracking & Recurring Pro-Rating)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('domain', 'hosting', 'tools', 'marketing', 'other')),
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  is_recurring BOOLEAN NOT NULL DEFAULT false,
  billing_cycle TEXT CHECK (billing_cycle IN ('monthly', 'yearly', 'one-time')),
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);

-- ----------------------------------------------------------------------------
-- 5. REVIEWS TABLE (Client Satisfaction & Sentiment Analysis)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  sentiment TEXT NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_sentiment ON reviews(sentiment);

-- ----------------------------------------------------------------------------
-- 6. PROJECTS TABLE (Portfolio Case Studies)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  cover_image_url TEXT NOT NULL,
  gallery_urls TEXT[] NOT NULL DEFAULT '{}',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  live_url TEXT,
  github_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  featured BOOLEAN NOT NULL DEFAULT false,
  client_name TEXT,
  role TEXT,
  timeline TEXT,
  category TEXT NOT NULL DEFAULT 'fullstack',
  challenge TEXT,
  solution TEXT,
  architecture_highlights TEXT[] NOT NULL DEFAULT '{}',
  key_metrics JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);

-- ----------------------------------------------------------------------------
-- 7. SERVICES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Layers',
  starting_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  deliverables TEXT[] NOT NULL DEFAULT '{}',
  timeline_estimate TEXT NOT NULL DEFAULT '2-4 weeks',
  popular BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. MESSAGES TABLE (Contact Form Submissions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  service_type TEXT NOT NULL,
  budget_range TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_read BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);

-- ----------------------------------------------------------------------------
-- 9. SITE SETTINGS TABLE (4 Direct Contact Channels + Styling)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'site-config-default',
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  role_subtitle TEXT,
  email TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  phone TEXT,
  whatsapp_number TEXT,
  facebook_url TEXT,
  instagram_url TEXT,
  location TEXT,
  availability_status TEXT,
  experience_years TEXT,
  projects_completed TEXT,
  client_satisfaction TEXT,
  avatar_url TEXT,
  accent_color TEXT DEFAULT '#0066FF',
  hero_background_type TEXT DEFAULT 'grid',
  hero_background_url TEXT,
  font_heading TEXT DEFAULT 'Syne',
  font_body TEXT DEFAULT 'Inter',
  text_size_scale TEXT DEFAULT 'medium',
  text_color_theme TEXT DEFAULT 'classic',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Backward compatibility alias view if needed
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'site-config-default',
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  role_subtitle TEXT,
  email TEXT NOT NULL,
  contact_email TEXT,
  phone TEXT,
  whatsapp_number TEXT,
  facebook_url TEXT,
  instagram_url TEXT,
  location TEXT,
  availability_status TEXT,
  experience_years TEXT,
  projects_completed TEXT,
  client_satisfaction TEXT,
  avatar_url TEXT,
  accent_color TEXT DEFAULT '#0066FF',
  hero_background_type TEXT DEFAULT 'grid',
  hero_background_url TEXT,
  font_heading TEXT DEFAULT 'Syne',
  font_body TEXT DEFAULT 'Inter',
  text_size_scale TEXT DEFAULT 'medium',
  text_color_theme TEXT DEFAULT 'classic',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 10. PROOF SCREENSHOTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS proof_screenshots (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT,
  category TEXT NOT NULL DEFAULT 'Live Web Application',
  image_url TEXT NOT NULL,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  project_title TEXT,
  client_name TEXT,
  featured BOOLEAN NOT NULL DEFAULT true,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_proof_category ON proof_screenshots(category);
CREATE INDEX IF NOT EXISTS idx_proof_featured ON proof_screenshots(featured);

-- ----------------------------------------------------------------------------
-- 11. DEMO TEMPLATES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'saas',
  preview_image_url TEXT NOT NULL,
  demo_url TEXT NOT NULL,
  live_preview_url TEXT,
  color_scheme TEXT DEFAULT '#0066FF',
  color_options TEXT[] NOT NULL DEFAULT ARRAY['#0066FF', '#10B981', '#8B5CF6'],
  tags TEXT[] NOT NULL DEFAULT ARRAY['React', 'Tailwind', 'Supabase'],
  layout_style TEXT NOT NULL DEFAULT 'Bento Analytics Grid',
  features TEXT[] NOT NULL DEFAULT '{}',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  price TEXT DEFAULT '$799 Base',
  featured BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_templates_featured ON templates(featured);

-- ----------------------------------------------------------------------------
-- 12. TEMPLATE CUSTOMIZATIONS TABLE (Client Portal Studio)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS template_customizations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_email TEXT,
  user_name TEXT,
  template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  template_name TEXT,
  custom_color TEXT DEFAULT '#0066FF',
  custom_text TEXT,
  custom_tagline TEXT,
  custom_image_url TEXT,
  custom_notes TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'in_review', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cust_user ON template_customizations(user_id);
CREATE INDEX IF NOT EXISTS idx_cust_status ON template_customizations(status);

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE proof_screenshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_customizations ENABLE ROW LEVEL SECURITY;

-- Public can read projects, services, site_settings, reviews, proof, templates
CREATE POLICY "Public Read Projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Public Read Services" ON services FOR SELECT USING (true);
CREATE POLICY "Public Read Site Settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Public Read Reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Public Read Proof" ON proof_screenshots FOR SELECT USING (true);
CREATE POLICY "Public Read Templates" ON templates FOR SELECT USING (true);

-- Public can insert contact messages & customize templates
CREATE POLICY "Public Insert Messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Read Customizations" ON template_customizations FOR SELECT USING (true);
CREATE POLICY "Public Write Customizations" ON template_customizations FOR ALL USING (true) WITH CHECK (true);

-- Full access for authenticated admins
CREATE POLICY "Admins All Projects" ON projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Services" ON services FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Messages" ON messages FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Settings" ON site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Admins" ON admins FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Clients" ON clients FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Orders" ON orders FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Expenses" ON expenses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Reviews" ON reviews FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Proof" ON proof_screenshots FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Templates" ON templates FOR ALL TO authenticated USING (true) WITH CHECK (true);
