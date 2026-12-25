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
