// Netlify Functions adapter — routes every /api/* request to the existing
// Vercel-style handlers in /api/*.js. This lets the same backend run on Netlify
// without rewriting any route logic.
import categoriesHandler from '../../api/categories.js';
import citiesHandler from '../../api/cities.js';
import professionalsHandler from '../../api/professionals.js';
import adminHandler from '../../api/admin.js';
import uploadHandler from '../../api/upload.js';
import settingsHandler from '../../api/settings.js';
import statsHandler from '../../api/stats.js';
import accountHandler from '../../api/account.js';
import sitemapHandler from '../../api/sitemap.js';
import pushHandler from '../../api/push.js';
import trackHandler from '../../api/track.js';
import rateHandler from '../../api/rate.js';
import robotsHandler from '../../api/robots.js';

const handlers = {
  categories: categoriesHandler,
  cities: citiesHandler,
  professionals: professionalsHandler,
  admin: adminHandler,
  upload: uploadHandler,
  settings: settingsHandler,
  stats: statsHandler,
  account: accountHandler,
  sitemap: sitemapHandler,
  push: pushHandler,
  track: trackHandler,
  rate: rateHandler,
  robots: robotsHandler,
};

export default async (request, context) => {
  const url = new URL(request.url);
  // Netlify v2 pasqyron URL-në origjinale (/api/categories), jo atë të rishkruar,
  // prandaj emrin e rrugës e marrim nga pathname kur ?path= mungon.
  const pathParam = url.searchParams.get('path')
    || url.pathname.replace(/^\/(?:\.netlify\/functions\/)?(?:api\/?)?/, '');
  const name = pathParam.split('/')[0].replace(/\.(xml|txt)$/, '');
  const handler = handlers[name];

  if (!handler) {
    return new Response(JSON.stringify({ error: 'Rruga nuk u gjet' }), {
      status: 404,
      headers: { 'content-type': 'application/json' },
    });
  }

  // Build a Vercel-style `req` object.
  const method = request.method.toUpperCase();
  const query = {};
  for (const [k, v] of url.searchParams.entries()) {
    if (k !== 'path') query[k] = v;
  }
  let body = {};
  if (method !== 'GET' && method !== 'HEAD') {
    try {
      body = await request.json();
    } catch {
      body = {};
    }
  }
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  const req = { method, url: request.url, headers, query, body };

  // Build a Vercel-style `res` object that captures the response.
  let statusCode = 200;
  const resHeaders = {};
  let responseBody = null;
  const res = {
    setHeader: (k, v) => { resHeaders[String(k).toLowerCase()] = v; return res; },
    status: (c) => { statusCode = c; return res; },
    json: (d) => { responseBody = JSON.stringify(d); resHeaders['content-type'] = 'application/json'; return res; },
    send: (d) => { responseBody = d; return res; },
    end: () => { return res; },
  };

  try {
    await handler(req, res);
    const init = { status: statusCode, headers: resHeaders };
    return new Response(responseBody, init);
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Gabim serveri' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
};
