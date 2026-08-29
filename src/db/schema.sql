-- ============================================================================
-- SUPABASE POSTGRESQL PRODUCTION SCHEMA FOR PORTFOLIO & BUSINESS ANALYTICS
-- ============================================================================

-- Enable UUID extension if not already enabled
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
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  billing_cycle TEXT NOT NULL DEFAULT 'one-time' CHECK (billing_cycle IN ('monthly', 'yearly', 'one-time')),
  date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_expenses_recurring ON expenses(is_recurring, billing_cycle);

-- ----------------------------------------------------------------------------
-- 5. REVIEWS TABLE (Customer Satisfaction & Sentiments)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  sentiment TEXT NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_sentiment ON reviews(sentiment);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);

-- ----------------------------------------------------------------------------
-- 6. PROJECTS TABLE (Public Portfolio)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  cover_image_url TEXT NOT NULL,
  gallery_urls TEXT[] DEFAULT '{}',
  tech_stack TEXT[] DEFAULT '{}',
  live_url TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  client_name TEXT,
  role TEXT,
  timeline TEXT,
  category TEXT DEFAULT 'fullstack',
  challenge TEXT,
  solution TEXT,
  architecture_highlights TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. SERVICES TABLE (Pricing & Packages)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Code',
  starting_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  deliverables TEXT[] DEFAULT '{}',
  timeline_estimate TEXT NOT NULL,
  popular BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. MESSAGES TABLE (Contact Inquiries)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  service_type TEXT,
  budget_range TEXT,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. SITE SETTINGS TABLE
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
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Public can read projects, services, site_settings, and reviews
CREATE POLICY "Public Read Projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Public Read Services" ON services FOR SELECT USING (true);
CREATE POLICY "Public Read Settings" ON settings FOR SELECT USING (true);
CREATE POLICY "Public Read Site Settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Public Read Reviews" ON reviews FOR SELECT USING (true);

-- Public can insert contact messages
CREATE POLICY "Public Insert Messages" ON messages FOR INSERT WITH CHECK (true);

-- Authenticated admins have full CRUD access across all tables
CREATE POLICY "Admins All Projects" ON projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Services" ON services FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Messages" ON messages FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Settings" ON site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Admins" ON admins FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Clients" ON clients FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Orders" ON orders FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Expenses" ON expenses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins All Reviews" ON reviews FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- INITIAL SEED DATA (For Instantly Operational Business Analytics)
-- ----------------------------------------------------------------------------

-- Seed Initial Super Admin
INSERT INTO admins (id, email, name, role)
VALUES 
  ('admin-super-1', 'admin@ashishshahi.com', 'Ashish Shahi Thakuree', 'super_admin')
ON CONFLICT (email) DO NOTHING;

-- Seed Sample Clients
INSERT INTO clients (id, name, email, company, status, source, created_at, closed_at)
VALUES
  ('client-1', 'Marcus Lindqvist', 'marcus@apexwealth.com', 'Apex Wealth Partners', 'closed', 'referral', NOW() - INTERVAL '4 months', NOW() - INTERVAL '3 months'),
  ('client-2', 'Elena Rossi', 'elena@veloxatelier.it', 'Velox Atelier', 'closed', 'website', NOW() - INTERVAL '3 months', NOW() - INTERVAL '2 months'),
  ('client-3', 'David Chen', 'david@luminaryai.com', 'Luminary Labs', 'closed', 'social', NOW() - INTERVAL '2 months', NOW() - INTERVAL '1 month'),
  ('client-4', 'Sarah Jenkins', 'sarah@hyperioncapital.co', 'Hyperion Capital', 'in_progress', 'website', NOW() - INTERVAL '20 days', NULL),
  ('client-5', 'Alexandre Dubois', 'alex@kronoswatch.fr', 'Kronos Haute Horlogerie', 'in_progress', 'referral', NOW() - INTERVAL '12 days', NULL),
  ('client-6', 'Tariq Al-Mansoor', 'tariq@omninext.ae', 'OmniNext Logistics', 'lead', 'inbound', NOW() - INTERVAL '5 days', NULL),
  ('client-7', 'Sophie Vandermeer', 'sophie@nordicgreen.se', 'Nordic Green Ventures', 'lead', 'website', NOW() - INTERVAL '2 days', NULL),
  ('client-8', 'Liam O''Connor', 'liam@dublinfintech.ie', 'Dublin Fintech Hub', 'lost', 'social', NOW() - INTERVAL '45 days', NOW() - INTERVAL '40 days')
ON CONFLICT (id) DO NOTHING;

-- Seed Orders
INSERT INTO orders (id, client_id, title, amount, status, created_at, completed_at)
VALUES
  ('ord-1', 'client-1', 'Apex Wealth Analytics Platform Build', 9500.00, 'completed', NOW() - INTERVAL '4 months', NOW() - INTERVAL '3 months'),
  ('ord-2', 'client-2', 'Velox Luxury E-Commerce Custom Storefront', 8200.00, 'completed', NOW() - INTERVAL '3 months', NOW() - INTERVAL '2 months'),
  ('ord-3', 'client-3', 'Luminary AI Node Visualizer & Canvas', 11500.00, 'completed', NOW() - INTERVAL '2 months', NOW() - INTERVAL '1 month'),
  ('ord-4', 'client-4', 'Hyperion Fund Investor Portal', 7800.00, 'in_progress', NOW() - INTERVAL '20 days', NULL),
  ('ord-5', 'client-5', 'Kronos Interactive 3D Product Configurator', 6400.00, 'in_progress', NOW() - INTERVAL '12 days', NULL),
  ('ord-6', 'client-6', 'OmniNext Real-Time Telemetry Dashboard', 5200.00, 'pending', NOW() - INTERVAL '5 days', NULL),
  ('ord-7', 'client-1', 'Apex Monthly Engineering Retainer Q1', 3500.00, 'completed', NOW() - INTERVAL '1 month', NOW() - INTERVAL '20 days')
ON CONFLICT (id) DO NOTHING;

-- Seed Expenses (One-time and Recurring)
INSERT INTO expenses (id, category, description, amount, is_recurring, billing_cycle, date)
VALUES
  ('exp-1', 'domain', 'Domain Registrations (.dev, .io, .com portfolio domains)', 180.00, true, 'yearly', NOW() - INTERVAL '6 months'),
  ('exp-2', 'hosting', 'Vercel Pro & Supabase Database Compute', 65.00, true, 'monthly', NOW() - INTERVAL '1 month'),
  ('exp-3', 'tools', 'Cursor AI, Figma Enterprise & GitHub Copilot', 75.00, true, 'monthly', NOW() - INTERVAL '1 month'),
  ('exp-4', 'marketing', 'X/LinkedIn Developer Showcase Campaigns', 350.00, false, 'one-time', NOW() - INTERVAL '2 months'),
  ('exp-5', 'tools', 'Raycast Pro & Font Licensing Bundles', 120.00, false, 'one-time', NOW() - INTERVAL '3 months'),
  ('exp-6', 'hosting', 'AWS S3 Asset Storage & Cloudflare Enterprise DNS', 45.00, true, 'monthly', NOW() - INTERVAL '2 months'),
  ('exp-7', 'other', 'Hardware Peripheral Upgrade (4K Display Calibration)', 420.00, false, 'one-time', NOW() - INTERVAL '4 months')
ON CONFLICT (id) DO NOTHING;

-- Seed Client Reviews (with sentiment derivation)
INSERT INTO reviews (id, client_id, rating, sentiment, comment, created_at)
VALUES
  ('rev-1', 'client-1', 5, 'positive', 'Ashish delivered our financial dashboard ahead of schedule with zero regressions and stunning performance.', NOW() - INTERVAL '3 months'),
  ('rev-2', 'client-2', 5, 'positive', 'Our conversion rates jumped 38% immediately after launching the new store Ashish built. Impeccable craft.', NOW() - INTERVAL '2 months'),
  ('rev-3', 'client-3', 5, 'positive', 'Transformed our complex AI node canvas into an intuitive web product. Fast communication and clean modular code.', NOW() - INTERVAL '1 month'),
  ('rev-4', 'client-4', 4, 'positive', 'Great architecture and responsive communication. Excited for final launch milestones.', NOW() - INTERVAL '10 days'),
  ('rev-5', 'client-8', 3, 'neutral', 'Good technical proposal, but our internal project timeline shifted before starting development.', NOW() - INTERVAL '40 days')
ON CONFLICT (id) DO NOTHING;
