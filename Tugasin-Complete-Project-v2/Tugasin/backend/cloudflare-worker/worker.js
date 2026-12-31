export default {
  async fetch(request, env) {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!env.BANGUNWEB_API_KEY) return Response.json({ error: 'CONFIGURATION REQUIRED' }, { status: 503, headers: cors });
    const url = new URL(request.url);
    const base = (env.BANGUNWEB_BASE_URL || 'https://router.bangunweb.com/v1').replace(/\/$/, '');
    if (url.pathname === '/chat/completions' && request.method === 'POST') {
      const body = await request.json().catch(() => null);
      const upstream = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.BANGUNWEB_API_KEY}` },
        body: JSON.stringify({ model: body?.model || env.BANGUNWEB_MODEL || 'default', messages: body?.messages || [] }),
      });
      return new Response(upstream.body, { status: upstream.status, headers: { ...cors, 'Content-Type': 'application/json' } });
    }
    return Response.json({ error: 'Not Found' }, { status: 404, headers: cors });
  },
};
