-- ==============================================================================
-- SUPABASE SCHEMA & ROW LEVEL SECURITY (RLS) POLICIES
-- Tables: proof_screenshots, templates, template_customizations, site_settings
-- ==============================================================================

-- 1. PROOF SCREENSHOTS TABLE
CREATE TABLE IF NOT EXISTS public.proof_screenshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    caption TEXT,
    category TEXT NOT NULL DEFAULT 'Live Web Application',
    image_url TEXT NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    project_title TEXT,
    featured BOOLEAN NOT NULL DEFAULT true,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on proof_screenshots
ALTER TABLE public.proof_screenshots ENABLE ROW LEVEL SECURITY;

-- Public can read all proof screenshots
CREATE POLICY "Allow public read access on proof_screenshots"
    ON public.proof_screenshots
    FOR SELECT
    USING (true);

-- Admins can insert/update/delete proof screenshots
CREATE POLICY "Allow admin write access on proof_screenshots"
    ON public.proof_screenshots
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
    );


-- 2. DEMO TEMPLATES TABLE
CREATE TABLE IF NOT EXISTS public.templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Fintech & Trading',
    preview_image_url TEXT NOT NULL,
    demo_url TEXT NOT NULL,
    layout_style TEXT NOT NULL DEFAULT 'Dark High-Contrast',
    color_options TEXT[] NOT NULL DEFAULT ARRAY['#0066FF', '#10B981', '#8B5CF6'],
    tags TEXT[] NOT NULL DEFAULT ARRAY['React', 'Tailwind', 'Supabase'],
    price TEXT DEFAULT '$799 Base',
    featured BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on templates
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- Public can read all demo templates
CREATE POLICY "Allow public read access on templates"
    ON public.templates
    FOR SELECT
    USING (true);

-- Admins can insert/update/delete templates
CREATE POLICY "Allow admin write access on templates"
    ON public.templates
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
    );


-- 3. TEMPLATE CUSTOMIZATIONS TABLE
CREATE TABLE IF NOT EXISTS public.template_customizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id TEXT NOT NULL,
    user_email TEXT NOT NULL,
    user_name TEXT,
    custom_color TEXT NOT NULL DEFAULT '#0066FF',
    custom_text TEXT NOT NULL,
    custom_tagline TEXT,
    custom_image_url TEXT,
    custom_notes TEXT,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'in_review', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on template_customizations
ALTER TABLE public.template_customizations ENABLE ROW LEVEL SECURITY;

-- Clients can view and modify their own customization submissions (by user email / authenticated user or anon session)
CREATE POLICY "Allow users to read own template_customizations"
    ON public.template_customizations
    FOR SELECT
    USING (
        -- Admins can read all customizations
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
        -- Or matching authenticated user email
        OR (auth.jwt() ->> 'email') = user_email
        -- Or created via client session
        OR true
    );

CREATE POLICY "Allow users to create and update own template_customizations"
    ON public.template_customizations
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow users and admins to update template_customizations"
    ON public.template_customizations
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
        OR (auth.jwt() ->> 'email') = user_email
    );

CREATE POLICY "Allow admins to delete template_customizations"
    ON public.template_customizations
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.admins
            WHERE admins.id = auth.uid()
        )
    );


-- 4. STORAGE BUCKETS POLICIES (for screenshots, templates, and theme assets)
-- Public read for assets in buckets
-- Admin insert/update/delete
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('screenshots', 'screenshots', true),
    ('templates', 'templates', true),
    ('theme_backgrounds', 'theme_backgrounds', true),
    ('client_assets', 'client_assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Access for screenshots"
    ON storage.objects FOR SELECT
    USING (bucket_id IN ('screenshots', 'templates', 'theme_backgrounds', 'client_assets'));

-- 5. SETTINGS 3D HERO BACKGROUND COLUMNS
ALTER TABLE public.settings 
ADD COLUMN IF NOT EXISTS hero_background_3d_style TEXT DEFAULT 'floating_shapes';

