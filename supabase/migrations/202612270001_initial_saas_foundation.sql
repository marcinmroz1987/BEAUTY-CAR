-- BEAUTY-CAR: initial multi-tenant foundation.
-- Apply only to the intended Supabase project after reviewing this migration.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 160),
  business_type text not null check (business_type in ('beauty', 'auto')),
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.company_members (
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'manager', 'employee', 'receptionist', 'accountant')),
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

create table public.subscriptions (
  company_id uuid primary key references public.companies (id) on delete cascade,
  plan_code text not null default 'standard' check (plan_code = 'standard'),
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  trial_starts_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default (now() + interval '30 days'),
  current_period_starts_at timestamptz,
  current_period_ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subscriptions_trial_window check (trial_ends_at > trial_starts_at)
);

create index company_members_user_id_idx on public.company_members (user_id);

-- SECURITY DEFINER helpers avoid recursive RLS evaluation on company_members.
create or replace function public.is_company_member(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select exists (
    select 1 from public.company_members cm
    where cm.company_id = target_company_id and cm.user_id = auth.uid()
  );
$$;

create or replace function public.has_company_role(target_company_id uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select exists (
    select 1 from public.company_members cm
    where cm.company_id = target_company_id
      and cm.user_id = auth.uid()
      and cm.role = any (allowed_roles)
  );
$$;

revoke all on function public.is_company_member(uuid) from public;
revoke all on function public.has_company_role(uuid, text[]) from public;
grant execute on function public.is_company_member(uuid) to authenticated;
grant execute on function public.has_company_role(uuid, text[]) to authenticated;

-- A company is provisioned atomically with its owner membership and 30-day trial.
-- Clients cannot directly insert memberships or subscriptions.
create or replace function public.provision_company_owner_and_trial()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  insert into public.company_members (company_id, user_id, role)
  values (new.id, new.created_by, 'owner');

  insert into public.subscriptions (company_id, plan_code, status, trial_starts_at, trial_ends_at)
  values (new.id, 'standard', 'trialing', now(), now() + interval '30 days');

  return new;
end;
$$;

create trigger companies_provision_owner_and_trial
  after insert on public.companies
  for each row execute function public.provision_company_owner_and_trial();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger companies_set_updated_at before update on public.companies
  for each row execute function public.set_updated_at();
create trigger subscriptions_set_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.subscriptions enable row level security;

create policy "users can read their own profile" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "users can create their own profile" on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy "users can update their own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "company members can read their companies" on public.companies
  for select to authenticated using (public.is_company_member(id));
create policy "authenticated users can create a company for themselves" on public.companies
  for insert to authenticated with check (created_by = auth.uid());
create policy "owners and admins can update company settings" on public.companies
  for update to authenticated
  using (public.has_company_role(id, array['owner', 'admin']))
  with check (public.has_company_role(id, array['owner', 'admin']));

create policy "users can read memberships in their companies" on public.company_members
  for select to authenticated
  using (user_id = auth.uid() or public.is_company_member(company_id));

create policy "company members can read subscription status" on public.subscriptions
  for select to authenticated using (public.is_company_member(company_id));

-- Explicit grants complement RLS; no client-side write grants for memberships/subscriptions.
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.companies to authenticated;
grant select on public.company_members to authenticated;
grant select on public.subscriptions to authenticated;
