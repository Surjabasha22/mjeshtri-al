import supabase from './db-client.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default async function handler(req, res) {
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'mjeshtri-al.netlify.app';
    const base = (process.env.SITE_URL || `https://${host}`).replace(/\/$/, '');

    const { data, error } = await supabase
      .from('professionals')
      .select('id, created_at')
      .eq('approved', true)
      .eq('is_demo', false)
      .order('created_at', { ascending: false })
      .limit(5000);
    if (error) throw error;

    const urls = [
      `<url><loc>${esc(base)}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
      `<url><loc>${esc(base)}/regjistrohu</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>`,
      `<url><loc>${esc(base)}/privatesia</loc><changefreq>yearly</changefreq><priority>0.3</priority></url>`,
      `<url><loc>${esc(base)}/kushtet</loc><changefreq>yearly</changefreq><priority>0.3</priority></url>`,
      ...(data || []).map((p) =>
        `<url><loc>${esc(base)}/mjeshtri/${esc(p.id)}</loc><lastmod>${esc(String(p.created_at).slice(0, 10))}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`
      ),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    res.status(200).send(xml);
  } catch (err) {
    console.error('sitemap error:', err);
    res.status(500).json({ error: 'Sitemap dështoi' });
  }
}
