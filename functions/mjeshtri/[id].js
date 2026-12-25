// Faqja e një profili, e përgatitur nga serveri: titulli, përshkrimi dhe etiketat e ndarjes (WhatsApp, Facebook, Google)
// vendosen këtu, jo me JavaScript. Profili që nuk ekziston kthen 404 të vërtetë.
const UUID = /^[0-9a-f-]{36}$/i;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function loadProfile(env, id) {
  const base = String(env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return { error: true };
  const cols = 'id,first_name,last_name,category_name,custom_profession,city_name,county,description,profile_photo_url,is_demo';
  const r = await fetch(`${base}/rest/v1/professionals?select=${cols}&id=eq.${id}&approved=eq.true&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!r.ok) return { error: true };
  const rows = await r.json();
  return { pro: rows[0] || null };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = url.pathname.split('/').filter(Boolean)[1] || '';
  const page = await env.ASSETS.fetch(new URL('/index.html', url));
  const baseHeaders = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' };

  if (!UUID.test(id)) {
    return new Response(page.body, { status: 404, headers: { ...baseHeaders, 'x-robots-tag': 'noindex' } });
  }

  let result;
  try { result = await loadProfile(env, id); } catch { result = { error: true }; }
  // Nëse baza nuk përgjigjet, shfaqim faqen e zakonshme (JavaScript do ta ngarkojë profilin), pa e shënuar si 404.
  if (result.error) return new Response(page.body, { status: 200, headers: baseHeaders });
  if (!result.pro) return new Response(page.body, { status: 404, headers: { ...baseHeaders, 'x-robots-tag': 'noindex' } });

  const p = result.pro;
  const name = `${p.first_name || ''} ${p.last_name || ''}`.trim();
  const job = (p.category_name || '').toLowerCase() === 'të tjerë' && p.custom_profession ? p.custom_profession : (p.category_name || 'Profesionist');
  const title = `${name} — ${job} në ${p.city_name} | Mjeshtri.al`;
  const desc = String(p.description || `${job} në ${p.city_name}. Kontakto ${name} te Mjeshtri.al.`).replace(/\s+/g, ' ').slice(0, 155);
  const canonical = `${url.origin}/mjeshtri/${p.id}`;

  const setContent = (v) => ({ element(el) { el.setAttribute('content', v); } });
  const rewriter = new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"]', setContent(desc))
    .on('meta[property="og:title"]', setContent(title))
    .on('meta[property="og:description"]', setContent(desc))
    .on('meta[property="og:type"]', setContent('profile'))
    .on('head', {
      element(el) {
        let extra = `<link rel="canonical" href="${esc(canonical)}" />`
          + `<meta property="og:url" content="${esc(canonical)}" />`
          + '<meta name="twitter:card" content="summary" />'
          + `<meta name="twitter:title" content="${esc(title)}" />`
          + `<meta name="twitter:description" content="${esc(desc)}" />`;
        if (p.profile_photo_url) extra += `<meta property="og:image" content="${esc(p.profile_photo_url)}" /><meta name="twitter:image" content="${esc(p.profile_photo_url)}" />`;
        if (p.is_demo) extra += '<meta name="robots" content="noindex" />';
        el.append(extra, { html: true });
      },
    })
    // Përmbajtje bazë për Google dhe shfletuesit pa JavaScript; React e zëvendëson sapo ngarkohet.
    .on('div#root', {
      element(el) {
        el.setInnerContent(
          `<main><h1>${esc(name)}</h1><p>${esc(job)} · ${esc(p.city_name)}${p.county ? ', ' + esc(p.county) : ''}</p>${p.description ? `<p>${esc(p.description)}</p>` : ''}<p><a href="/">Mjeshtri.al — të gjithë profesionistët</a></p></main>`,
          { html: true }
        );
      },
    });
  return rewriter.transform(new Response(page.body, { status: 200, headers: baseHeaders }));
}
