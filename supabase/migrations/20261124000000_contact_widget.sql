INSERT INTO public.widgets (name, type, config, is_enabled, sort_order)
SELECT
  'Contact & Resume',
  'contact',
  '{"email": "rovic.rodriguez@proton.me"}'::jsonb,
  true,
  COALESCE((SELECT MIN(sort_order) - 1 FROM public.widgets), 0)
WHERE NOT EXISTS (SELECT 1 FROM public.widgets WHERE type = 'contact');
