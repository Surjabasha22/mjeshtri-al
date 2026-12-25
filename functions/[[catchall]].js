// Adresat që nuk ekzistojnë kthejnë 404 të vërtetë (jo faqen kryesore me kod 200), që Google të mos i indeksojë.
const ROUTES = new Set(['/', '/regjistrohu', '/privatesia', '/kushtet', '/abonimi', '/admin']);

export async function onRequest({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  const path = new URL(request.url).pathname.replace(/(.)\/+$/, '$1');
  const isHtml = (res.headers.get('content-type') || '').includes('text/html');
  if (!isHtml || ROUTES.has(path)) return res;
  const headers = new Headers(res.headers);
  headers.set('x-robots-tag', 'noindex');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  return new Response(res.body, { status: 404, headers });
}
