import { fetchContributions } from './parse.mjs';

const ALLOWED_ORIGINS = new Set([
  'https://rovicrodriguez.gitlab.io',
  'http://localhost:3000',
]);

export default {
  async scheduled(_controller, env) {
    const snapshot = await fetchContributions(env.GITHUB_USERNAME);
    await env.CONTRIBUTIONS.put('snapshot', JSON.stringify(snapshot));
  },

  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    };
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers.Vary = 'Origin';
    }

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
