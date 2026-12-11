-- Daily Light: private cloud storage for one person.
-- Paste this whole file into Supabase → SQL Editor → New query, change the one email below, then click Run.
-- Safe to run more than once.

-- 1) One row per user holding the whole app state.
create table if not exists public.app_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- The server sets updated_at on every save, so devices can tell which copy is newer.
create or replace function public.app_state_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists app_state_touch on public.app_state;
create trigger app_state_touch
  before insert or update on public.app_state
  for each row execute function public.app_state_touch();

-- 2) Row Level Security: a signed-in user can only see and change their own row. Signed-out visitors get nothing.
alter table public.app_state enable row level security;

drop policy if exists "read own row"   on public.app_state;
drop policy if exists "insert own row" on public.app_state;
drop policy if exists "update own row" on public.app_state;
drop policy if exists "delete own row" on public.app_state;

create policy "read own row"   on public.app_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own row" on public.app_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own row" on public.app_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own row" on public.app_state for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.app_state from anon;
grant select, insert, update, delete on public.app_state to authenticated;

-- 3) Only one email can ever have an account. Any other sign-up is refused by the database itself.
--    ⚠️ Change you@example.com to your email (all lowercase) before running.
create or replace function public.only_allowed_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if lower(coalesce(new.email, '')) <> lower('you@example.com') then
    raise exception 'Sign-ups are closed.';
  end if;
  return new;
end;
$$;

drop trigger if exists only_allowed_email on auth.users;
create trigger only_allowed_email
  before insert or update of email on auth.users
  for each row execute function public.only_allowed_email();
