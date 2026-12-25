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
