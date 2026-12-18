-- Supabase / Postgres table for TokenTrim saved reports & lead capture
create table if not exists public.tokentrim_reports (
  id text primary key,
  created_at timestamptz not null default now(),
  email text not null,
  company_name text,
  role text,
  spend_band text,
  price_drop_alerts boolean not null default false,
  workloads jsonb not null,
  report jsonb not null
);

create index if not exists idx_tokentrim_reports_created_at
  on public.tokentrim_reports (created_at desc);
