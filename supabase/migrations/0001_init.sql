-- Billtrim schema. All access goes through server-side API routes using the service-role key.
-- RLS is enabled on every table with NO policies, so the anon and authenticated roles can read nothing.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  created_at timestamptz not null default now(),
  pricing_version text not null,
  current_monthly numeric not null,
  optimized_monthly numeric not null,
  monthly_savings numeric not null,
  result jsonb not null
);

create table if not exists public.workload_lines (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  position int not null,
  provider text not null,
  model_id text not null,
  requests_per_month numeric not null,
  avg_input_tokens numeric not null,
  avg_output_tokens numeric not null,
  task_type text not null,
  quality text not null,
  prefix_share numeric not null,
  batch_share numeric not null
);
create index if not exists workload_lines_report_idx on public.workload_lines(report_id);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  email text not null,
  company text,
  role text,
  spend_band text,
  price_alerts boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists leads_email_idx on public.leads(email);

create table if not exists public.ai_usage (
  day date primary key,
  spent_usd numeric not null default 0
);

alter table public.reports enable row level security;
alter table public.workload_lines enable row level security;
alter table public.leads enable row level security;
alter table public.ai_usage enable row level security;

-- Atomic daily budget reservation. Returns true if p_amount fits under p_cap for today (UTC).
create or replace function public.reserve_ai_budget(p_amount numeric, p_cap numeric)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  d date := (now() at time zone 'utc')::date;
  new_total numeric;
begin
  insert into public.ai_usage(day, spent_usd) values (d, 0) on conflict (day) do nothing;
  update public.ai_usage
     set spent_usd = spent_usd + p_amount
   where day = d and spent_usd + p_amount <= p_cap
   returning spent_usd into new_total;
  return new_total is not null;
end;
$$;

revoke all on function public.reserve_ai_budget(numeric, numeric) from public, anon, authenticated;
grant execute on function public.reserve_ai_budget(numeric, numeric) to service_role;
