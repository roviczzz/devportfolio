-- Tables
CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  company text,
  start_date date,
  end_date date,
  description text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tech_stack (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  category text,
  icon_url text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  issuer text,
  date_issued date,
  url text,
  image_url text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.about (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  content text NOT NULL,
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.widgets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  type text NOT NULL,
  config jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- RLS Enable
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tech_stack ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.widgets ENABLE ROW LEVEL SECURITY;

-- Read Policies (Public)
CREATE POLICY "Public read experiences" ON public.experiences FOR SELECT USING (true);
CREATE POLICY "Public read tech_stack" ON public.tech_stack FOR SELECT USING (true);
CREATE POLICY "Public read certificates" ON public.certificates FOR SELECT USING (true);
CREATE POLICY "Public read about" ON public.about FOR SELECT USING (true);
CREATE POLICY "Public read widgets" ON public.widgets FOR SELECT USING (true);

-- Write Policies (Authenticated Admin)
CREATE POLICY "Admin write experiences" ON public.experiences FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write tech_stack" ON public.tech_stack FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write certificates" ON public.certificates FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write about" ON public.about FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin write widgets" ON public.widgets FOR ALL USING (auth.role() = 'authenticated');

-- Social links (data-driven landing-page social links)
CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  url text NOT NULL,
  subtitle text,
  icon text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read social_links" ON public.social_links FOR SELECT USING (true);
CREATE POLICY "Admin write social_links" ON public.social_links FOR ALL USING (auth.role() = 'authenticated');

-- Resume table (single row)
CREATE TABLE IF NOT EXISTS public.resume (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  url text NOT NULL,
  updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.resume ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read resume" ON public.resume FOR SELECT USING (true);
CREATE POLICY "Admin write resume" ON public.resume FOR ALL USING (auth.role() = 'authenticated');

-- Storage Bucket Setup
INSERT INTO storage.buckets (id, name, public) VALUES ('portfolio-assets', 'portfolio-assets', true) ON CONFLICT DO NOTHING;

CREATE POLICY "Public access portfolio-assets" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio-assets');
CREATE POLICY "Admin insert portfolio-assets" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'portfolio-assets' AND auth.role() = 'authenticated');
CREATE POLICY "Admin update portfolio-assets" ON storage.objects FOR UPDATE USING (bucket_id = 'portfolio-assets' AND auth.role() = 'authenticated');
CREATE POLICY "Admin delete portfolio-assets" ON storage.objects FOR DELETE USING (bucket_id = 'portfolio-assets' AND auth.role() = 'authenticated');
