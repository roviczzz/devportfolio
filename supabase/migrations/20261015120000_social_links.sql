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

-- Seed rows matching the previous hardcoded Social Links section
INSERT INTO public.social_links (name, url, subtitle, icon, sort_order)
SELECT * FROM (VALUES
  ('Email', 'mailto:rovic.rodriguez@proton.me', NULL, 'email', 0),
  ('Github', 'https://github.com/roviczzz', '@roviczzz', 'github', 1),
  ('Linkedin', 'https://www.linkedin.com/in/rovicrodriguez/', 'https://www.linkedin.com/in/rovicrodriguez/', 'linkedin', 2)
) AS seed(name, url, subtitle, icon, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.social_links);
