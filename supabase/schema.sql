-- =====================================================================
-- Mjeshtri.al — skema e databazës (Supabase)
-- Ekzekutoje në: Supabase > SQL Editor > New query > Run
-- Mund të ekzekutohet disa herë pa problem.
-- =====================================================================

-- 1) KATEGORITË ---------------------------------------------------------
create table if not exists public.categories (
  id         bigint generated always as identity primary key,
  name       text not null unique,
  icon       text not null default 'ellipsis',
  sort_order int  not null default 0
);

-- 2) QYTETET ------------------------------------------------------------
create table if not exists public.cities (
  id     bigint generated always as identity primary key,
  name   text not null,
  county text not null default '',
  unique (name, county)
);

-- 3) PROFESIONISTËT -----------------------------------------------------
create table if not exists public.professionals (
  id                uuid primary key default gen_random_uuid(),
  first_name        text not null,
  last_name         text not null,
  phone             text not null,
  email             text not null default '',
  category_id       bigint references public.categories(id) on delete set null,
  category_name     text not null,
  custom_profession text,
  city_id           bigint references public.cities(id) on delete set null,
  city_name         text not null,
  county            text not null default '',
  description       text not null default '',
  experience        int  not null default 0,
  profile_photo_url text,
  work_photos       text[] not null default '{}',
  approved          boolean not null default false,
  created_at        timestamptz not null default now()
);
create index if not exists professionals_approved_idx on public.professionals (approved, created_at desc);
create index if not exists professionals_category_idx on public.professionals (lower(category_name));
create index if not exists professionals_city_idx     on public.professionals (lower(city_name));

-- 4) CILËSIMET E FAQES (një rresht i vetëm) -----------------------------
create table if not exists public.site_settings (
  id           int primary key default 1 check (id = 1),
  admin_email  text not null default '',
  public_phone text not null default '',
  public_email text not null default '',
  updated_at   timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- 5) SIGURIA (RLS) --------------------------------------------------------
-- Pa asnjë politikë publike: çelësi "anon" (që duket në browser) nuk mund
-- të lexojë apo ndryshojë asgjë direkt. E gjithë qasja kalon nga /api
-- (që përdor service role key, vetëm në server).
alter table public.categories     enable row level security;
alter table public.cities         enable row level security;
alter table public.professionals  enable row level security;
alter table public.site_settings  enable row level security;

-- 6) FOTOT (Storage bucket publik, vetëm imazhe, max 5MB) -----------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mjeshtri', 'mjeshtri', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

-- 7) TË DHËNA FILLESTARE ----------------------------------------------------
insert into public.categories (name, icon, sort_order) values
  ('Elektricistë',  'zap',          1),
  ('Hidraulikë',    'droplets',     2),
  ('Murator',       'brick-wall',   3),
  ('Marangozë',     'hammer',       4),
  ('Bojaxhi',       'paint-roller', 5),
  ('Saldator',      'cog',          6),
  ('Kondicionerë & Ngrohje', 'wrench', 7),
  ('Kopshtar',      'trees',        8),
  ('Mekanik',       'car',          9),
  ('Pastrim',       'sparkles',    10),
  ('IT & Teknologji','laptop',     11),
  ('Të tjerë',      'ellipsis',   99)
on conflict (name) do nothing;

insert into public.cities (name, county) values
  ('Tiranë','Tiranë'),('Durrës','Durrës'),('Vlorë','Vlorë'),('Shkodër','Shkodër'),
  ('Elbasan','Elbasan'),('Korçë','Korçë'),('Fier','Fier'),('Berat','Berat'),
  ('Lushnjë','Fier'),('Pogradec','Korçë'),('Kamëz','Tiranë'),('Kavajë','Tiranë'),
  ('Lezhë','Lezhë'),('Gjirokastër','Gjirokastër'),('Sarandë','Vlorë'),('Kukës','Kukës'),
  ('Dibër','Dibër'),('Laç','Lezhë'),('Krujë','Durrës'),('Përmet','Gjirokastër')
on conflict (name, county) do nothing;

-- 8) ADMINISTRATORI ---------------------------------------------------------
-- ZËVENDËSO emailin më poshtë me emailin tënd, para se ta ekzekutosh.
-- Të njëjtin email duhet ta krijosh te Supabase > Authentication > Users.
update public.site_settings
   set admin_email = 'surjabasha43@gmail.com'
 where id = 1;

-- 9) SHTESA (lidhje sociale, profile demonstruese, rrotullim) ---------------
alter table public.professionals
  add column if not exists facebook_url    text,
  add column if not exists instagram_url   text,
  add column if not exists google_maps_url text,
  add column if not exists is_demo         boolean not null default false;
alter table public.site_settings
  add column if not exists rotation_hours int not null default 6;

-- 10) Pëlqimi i regjistrimit
alter table public.professionals add column if not exists consented_at timestamptz;

-- 11) Njoftime push (pajisjet e adminit)
create table if not exists public.push_subscriptions (
  id         bigint generated always as identity primary key,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;

-- 12) Matja e klikimeve te kontaktet (pa të dhëna personale)
create table if not exists public.contact_clicks (
  id              bigint generated always as identity primary key,
  professional_id uuid not null references public.professionals(id) on delete cascade,
  kind            text not null check (kind in ('phone','whatsapp','email','facebook','instagram','maps')),
  created_at      timestamptz not null default now()
);
create index if not exists contact_clicks_pro_idx on public.contact_clicks (professional_id, created_at);
create index if not exists contact_clicks_time_idx on public.contact_clicks (created_at);
alter table public.contact_clicks enable row level security;
create or replace function public.contact_stats(p_month date)
returns table (professional_id uuid, kind text, n bigint)
language sql stable set search_path = public as $$
  select professional_id, kind, count(*) from public.contact_clicks
  where created_at >= (p_month::timestamp at time zone 'Europe/Tirane')
    and created_at <  ((p_month + interval '1 month')::timestamp at time zone 'Europe/Tirane')
  group by professional_id, kind $$;
revoke all on function public.contact_stats(date) from public, anon, authenticated;
grant execute on function public.contact_stats(date) to service_role;
-- 13) Pëlqime (like) dhe yje 1-5 te profilet.
-- Një pajisje = një votë për profil (identifikohet me hash, jo me të dhëna personale).
create table if not exists public.ratings (
  id              bigint generated always as identity primary key,
  professional_id uuid not null references public.professionals(id) on delete cascade,
  device_hash     text not null,
  ip_hash         text not null,
  stars           smallint check (stars between 1 and 5),
  liked           boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (professional_id, device_hash)
);
create index if not exists ratings_pro_idx on public.ratings (professional_id);
create index if not exists ratings_ip_idx  on public.ratings (ip_hash, updated_at);
alter table public.ratings enable row level security;

create or replace function public.rating_stats(p_ids uuid[])
returns table (professional_id uuid, avg_stars numeric, n_stars bigint, n_likes bigint)
language sql stable set search_path = public as $$
  select professional_id,
         round(avg(stars)::numeric, 1),
         count(stars),
         count(*) filter (where liked)
  from public.ratings
  where professional_id = any(p_ids)
  group by professional_id $$;
revoke all on function public.rating_stats(uuid[]) from public, anon, authenticated;
grant execute on function public.rating_stats(uuid[]) to service_role;

-- 14) Kufij kundër spam-it (regjistrime dhe ngarkime fotosh sipas IP, vetëm hash)
create table if not exists public.rate_events (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  kind       text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup_idx on public.rate_events (kind, ip_hash, created_at);
alter table public.rate_events enable row level security;
-- Abonimet: plani dhe data deri kur është paguar, plus historiku i pagesave.
alter table public.professionals add column if not exists sub_plan text check (sub_plan in ('statik','aktiv'));
alter table public.professionals add column if not exists paid_until date;
alter table public.professionals add column if not exists sub_note text;

create table if not exists public.subscription_payments (
  id              uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professionals(id) on delete cascade,
  plan            text not null check (plan in ('statik','aktiv')),
  months          int  not null check (months between 1 and 24),
  amount_lek      int  not null check (amount_lek >= 0),
  method          text not null default 'kesh' check (method in ('kesh','banke')),
  paid_at         timestamptz not null default now(),
  period_start    date not null,
  period_end      date not null
);
create index if not exists subscription_payments_pro_idx on public.subscription_payments (professional_id, paid_at desc);
create index if not exists subscription_payments_paid_idx on public.subscription_payments (paid_at desc);
alter table public.subscription_payments enable row level security;
