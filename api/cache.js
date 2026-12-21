// Ruajtje e përkohshme (cache) e përgjigjeve publike te CDN-ja e Netlify, që vizitat e njëpasnjëshme
// të mos thërrasin funksionin dhe databazën çdo herë. Ruhet vetëm për përgjigje të suksesshme.
// Çdo deploy i ri e boshatis automatikisht. Browser-i rikontrollon gjithmonë (max-age=0).
export function publicCache(res, ttl, swr) {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.setHeader('Netlify-CDN-Cache-Control', `public, durable, max-age=${ttl}, stale-while-revalidate=${swr}`);
  res.setHeader('Netlify-Vary', 'query'); // çdo kombinim parametrash (filtra, faqe) ruhet veçmas
}
