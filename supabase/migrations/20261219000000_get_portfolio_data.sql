-- Single RPC to fetch all public portfolio data in one round trip.
-- Uses SECURITY INVOKER so existing public SELECT RLS policies apply.
CREATE OR REPLACE FUNCTION public.get_portfolio_data()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'about', (
      SELECT to_jsonb(a)
      FROM public.about a
      LIMIT 1
    ),
    'experiences', COALESCE((
      SELECT jsonb_agg(to_jsonb(e) ORDER BY e.start_date DESC NULLS LAST)
      FROM public.experiences e
    ), '[]'::jsonb),
    'tech_stack', COALESCE((
      SELECT jsonb_agg(to_jsonb(t) ORDER BY t.name ASC)
      FROM public.tech_stack t
    ), '[]'::jsonb),
    'tech_categories', COALESCE((
      SELECT jsonb_agg(to_jsonb(tc) ORDER BY tc.sort_order ASC)
      FROM public.tech_categories tc
    ), '[]'::jsonb),
    'certificates', COALESCE((
      SELECT jsonb_agg(to_jsonb(c) ORDER BY c.date_issued DESC NULLS LAST)
      FROM public.certificates c
    ), '[]'::jsonb),
    'projects', COALESCE((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.sort_order ASC)
      FROM public.projects p
    ), '[]'::jsonb),
    'widgets', COALESCE((
      SELECT jsonb_agg(to_jsonb(w) ORDER BY w.sort_order ASC)
      FROM public.widgets w
      WHERE w.is_enabled = true
    ), '[]'::jsonb),
    'social_links', COALESCE((
      SELECT jsonb_agg(to_jsonb(s) ORDER BY s.sort_order ASC)
      FROM public.social_links s
    ), '[]'::jsonb),
    'resume_url', COALESCE((
      SELECT r.url
      FROM public.resume r
      LIMIT 1
    ), '')
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_portfolio_data() TO anon, authenticated;
