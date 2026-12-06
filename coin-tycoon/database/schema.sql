-- COIN TYCOON starter schema (Supabase / PostgreSQL)
-- Run in Supabase SQL Editor. Never expose the service_role key in the browser.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  telegram_id bigint unique not null,
  username text,
  first_name text,
  language_code text default 'en',
  referred_by bigint,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.player_stats (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  balance bigint not null default 1000 check (balance >= 0),
  level integer not null default 1 check (level >= 1),
  last_income_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id text primary key,
  name text not null,
  base_cost bigint not null check (base_cost > 0),
  base_income_per_hour bigint not null check (base_income_per_hour >= 0),
  cost_multiplier numeric(5,2) not null default 1.55,
  is_active boolean not null default true
);

create table if not exists public.player_businesses (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  business_id text not null references public.businesses(id),
  quantity integer not null default 0 check (quantity >= 0),
  primary key (profile_id, business_id)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('starter_credit','income_claim','business_purchase','task_reward','referral_reward','admin_adjustment')),
  amount bigint not null,
  metadata jsonb not null default '{}'::jsonb,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  reward bigint not null check (reward >= 0),
  active boolean not null default true
);

create table if not exists public.task_completions (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  task_id text not null references public.tasks(id),
  completed_at timestamptz not null default now(),
  primary key (profile_id, task_id)
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  inviter_profile_id uuid not null references public.profiles(id) on delete cascade,
  invited_profile_id uuid not null unique references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (inviter_profile_id <> invited_profile_id)
);

insert into public.businesses (id,name,base_cost,base_income_per_hour)
values
 ('shop','Neon Store',500,10),
 ('miner','Crypto Mine',2000,45),
 ('datacenter','Data Center',8000,200),
 ('bank','Neon Bank',30000,900)
on conflict (id) do nothing;

insert into public.tasks (id,title,reward)
values
 ('first_collection','First collection',100),
 ('urban_expansion','Urban expansion',250),
 ('first_fortune','First fortune',300)
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.player_stats enable row level security;
alter table public.businesses enable row level security;
alter table public.player_businesses enable row level security;
alter table public.transactions enable row level security;
alter table public.tasks enable row level security;
alter table public.task_completions enable row level security;
alter table public.referrals enable row level security;

-- No client write policies are intentionally added.
-- Public reads for the catalogue can be added if needed.
create policy "Anyone can read active businesses"
on public.businesses for select
using (is_active = true);

create policy "Anyone can read active tasks"
on public.tasks for select
using (active = true);
