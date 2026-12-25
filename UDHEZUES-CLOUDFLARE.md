# Publikimi në Cloudflare Pages (alternativë ndaj Netlify)

Kodi punon në të dyja platformat (Netlify dhe Cloudflare Pages).
- Faqja statike: `npm run build`, dosja `dist`.
- Serveri: `functions/` (Cloudflare) dhe `netlify/functions/` (Netlify) përdorin të njëjtët handler-a nga `api/`.
- Njoftimet push përdorin WebCrypto (pa biblioteka Node), prandaj punojnë në të dyja.

## Cilësimet e projektit Pages
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`
- Compatibility flag: `nodejs_compat` (Settings → Functions)

## Variablat e mjedisit
Publike: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT`
Sekrete: `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY`
Opsionale: `RESEND_API_KEY`, `NOTIFY_EMAIL`
`SITE_URL`: adresa kryesore e faqes. Pa të, përdoret `https://mjeshtri-al.pages.dev`. Kur lidh domenin (p.sh. `https://mjeshtri.al`), vendose këtu: sitemap-i, robots.txt dhe ridrejtimet 301 e ndjekin vetë.
