import { siteUrl } from './site.js';

// robots.txt dinamik: vetëm adresa kryesore indeksohet; adresat e tjera (prova, të vjetra) i përjashtojmë.
export default async function handler(req, res) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0].toLowerCase();
  const base = siteUrl();
  const canonicalHost = new URL(base).hostname;
  const local = host === 'localhost' || host === '127.0.0.1';
  const body = host && host !== canonicalHost && !local
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
  res.status(200).send(body);
}
