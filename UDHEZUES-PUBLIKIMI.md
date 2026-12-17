# Publikimi i Mjeshtri.al (Supabase + GitHub + Netlify)

## 1. Supabase (databaza)
1. supabase.com → New project (zgjidh rajonin Frankfurt/Europë, ruaj fjalëkalimin e databazës).
2. SQL Editor → hap `supabase/schema.sql`, ndrysho emailin në fund (`EMAILI_YT@shembull.com`) me emailin tënd → Run.
3. Authentication → Users → Add user → email i njëjtë + fjalëkalim i fortë, me "Auto Confirm User" të aktivizuar.
4. Authentication → Sign In / Providers → çaktivizo "Allow new users to sign up".
5. Project Settings → API → kopjo: Project URL, `anon` key, `service_role` key.

## 2. GitHub
Krijo repo (private) dhe ngarkoji aty të gjitha skedarët e kësaj dosjeje (pa `node_modules`, pa `.env`).

## 3. Netlify
1. Add new site → Import an existing project → GitHub → zgjidh repo-n. Build command dhe Publish directory lexohen nga `netlify.toml`.
2. Site configuration → Environment variables, shto:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon key
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key (SEKRET)
   - `SITE_URL` = https://domeni-yt (opsionale)
3. Deploys → Trigger deploy → Clear cache and deploy site.
4. Domain management → shto domenin `mjeshtri.al` (ose përdor adresën .netlify.app).

## 4. Testimi
1. Hap `/regjistrohu` (ose faqen e regjistrimit), regjistro një profesionist me foto → duhet të del "Regjistrimi u dërgua".
2. Hap `/admin`, hyr me emailin/fjalëkalimin e adminit → miratoje profesionistin.
3. Kthehu te faqja kryesore → profesionisti shfaqet në listë.
