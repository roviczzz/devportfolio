import { fetchContributions } from './parse.mjs';

const ALLOWED_ORIGINS = new Set([
  'https://rovicrodriguez.gitlab.io',
  'https://rovicrodriguez.netlify.app',
  'http://localhost:3000',
]);

const PORTFOLIO_CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=86400';

function applyCors(headers, origin) {
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
  }
}

async function handlePortfolio(request, env, ctx, origin) {
  const cache = caches.default;
  const cacheKey = new Request(new URL('/portfolio', request.url).toString(), {
    method: 'GET',
  });

  const cached = await cache.match(cacheKey);
  if (cached) {
    const response = new Response(cached.body, cached);
    applyCors(response.headers, origin);
    return response;
  }

  const supabaseUrl = env.SUPABASE_URL?.replace(/\/+$/, '');
  const supabaseKey = env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    applyCors(headers, origin);
    return new Response(JSON.stringify({ error: 'portfolio upstream not configured' }), {
      status: 503,
      headers,
    });
  }

  const upstream = await fetch(`${supabaseUrl}/rest/v1/rpc/get_portfolio_data`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
  });

  if (!upstream.ok) {
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    applyCors(headers, origin);
    return new Response(JSON.stringify({ error: 'failed to fetch portfolio data' }), {
      status: 502,
      headers,
    });
  }

  const body = await upstream.text();
  const cacheable = new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': PORTFOLIO_CACHE_CONTROL,
    },
  });

  ctx.waitUntil(cache.put(cacheKey, cacheable.clone()));

  const response = new Response(body, {
    status: 200,
    headers: cacheable.headers,
  });
  applyCors(response.headers, origin);
  return response;
}

export default {
  async scheduled(_controller, env) {
    const snapshot = await fetchContributions(env.GITHUB_USERNAME);
    await env.CONTRIBUTIONS.put('snapshot', JSON.stringify(snapshot));
  },

  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);

    if (url.pathname === '/portfolio') {
      return handlePortfolio(request, env, ctx, origin);
    }

    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    });
    applyCors(headers, origin);

    const snapshot = await env.CONTRIBUTIONS.get('snapshot');
    if (!snapshot) {
      return new Response(JSON.stringify({ error: 'snapshot not ready' }), {
        status: 404,
        headers,
      });
    }
    return new Response(snapshot, { headers });
  },
};
