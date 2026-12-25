// Një adresë kryesore: adresat e tjera ridrejtohen me 301, ndërsa adresat e provës të Cloudflare mbeten të hapshme por jo të indeksueshme.
const PROJECT_HOST = 'mjeshtri-al.pages.dev';

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const canon = new URL(String(env.SITE_URL || `https://${PROJECT_HOST}`));
  const host = url.hostname.toLowerCase();
  if (host === canon.hostname || host === 'localhost' || host === '127.0.0.1') return next();

  // Versionet e provës (abc123.mjeshtri-al.pages.dev, dega.mjeshtri-al.pages.dev): hapen, por Google nuk i indekson.
  if (host.endsWith(`.${PROJECT_HOST}`)) {
    const res = await next();
    const out = new Response(res.body, res);
    out.headers.set('x-robots-tag', 'noindex, nofollow');
    return out;
  }
  // Çdo adresë tjetër (adresa e vjetër pages.dev kur ke domen, www, etj.): 301 te adresa kryesore.
  if (request.method === 'GET' || request.method === 'HEAD') {
    return Response.redirect(`${canon.origin}${url.pathname}${url.search}`, 301);
  }
  return next();
}
