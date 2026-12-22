// Përshtatës për Cloudflare Pages Functions: përdor të njëjtat handler-a si në Netlify.
import api from '../netlify/functions/api.js';

// Ruan përgjigjet publike për pak minuta te cache e Cloudflare (nëse ofrohet në këtë domen).
async function cacheStore(request, ctx, res, body) {
  try {
    const cc = res.headers.get('netlify-cdn-cache-control') || '';
    const m = /max-age=(\d+)/.exec(cc);
    if (!m || res.status !== 200 || request.method !== 'GET' || request.headers.get('authorization')) return;
    const store = new Response(body, {
      status: 200,
      headers: { 'content-type': res.headers.get('content-type') || 'application/json', 'cache-control': `public, max-age=${m[1]}` },
    });
    ctx.waitUntil(caches.default.put(request, store));
  } catch { /* cache s'është kritik */ }
}

export async function handle(request, env, ctx) {
  for (const [k, v] of Object.entries(env || {})) {
    if (typeof v === 'string') process.env[k] = v;
  }
  const cacheable = request.method === 'GET' && !request.headers.get('authorization');
  if (cacheable) {
    try { const hit = await caches.default.match(request); if (hit) return hit; } catch { /* vazhdo pa cache */ }
  }
  const res = await api(request, {});
  const body = await res.arrayBuffer();
  const headers = new Headers(res.headers);
  headers.delete('netlify-cdn-cache-control');
  headers.delete('netlify-vary');
  if (cacheable) await cacheStore(request, ctx, res, body);
  return new Response(body, { status: res.status, headers });
}
