// Adresa kryesore e faqes. Vendose SITE_URL kur të kesh domen (p.sh. https://mjeshtri.al); deri atëherë është adresa te Cloudflare.
export const DEFAULT_SITE_URL = 'https://mjeshtri-al.pages.dev';
export const siteUrl = () => String(process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');
