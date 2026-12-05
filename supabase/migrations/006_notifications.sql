-- 006: push notifications — subscribers, public settings (VAPID public key), "notified" markers.
-- Run once in Supabase → SQL Editor (after 005). Safe to re-run.

create table if not exists public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  endpoint   text not null unique check (char_length(endpoint) between 20 and 1000),
  p256dh     text not null check (char_length(p256dh) < 200),
  auth       text not null check (char_length(auth) < 100),
  lang       text not null default 'en' check (lang in ('en','ne')),
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "anyone can subscribe" on public.push_subscriptions;
create policy "anyone can subscribe" on public.push_subscriptions for insert to anon, authenticated with check (true);
drop policy if exists "admins read subscribers" on public.push_subscriptions;
create policy "admins read subscribers" on public.push_subscriptions for select to authenticated using (public.is_admin());
grant insert on public.push_subscriptions to anon, authenticated;
grant select on public.push_subscriptions to authenticated;

create table if not exists public.public_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);
alter table public.public_settings enable row level security;
drop policy if exists "public settings readable" on public.public_settings;
create policy "public settings readable" on public.public_settings for select using (true);
drop policy if exists "admins write public settings" on public.public_settings;
create policy "admins write public settings" on public.public_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.public_settings to anon, authenticated;

alter table public.plays  add column if not exists notified_at timestamptz;
alter table public.events add column if not exists notified_at timestamptz;
alter table public.books  add column if not exists notified_at timestamptz;

-- Everything already live counts as announced, so subscribers only hear about new publishes.
update public.plays  set notified_at = now() where notified_at is null and is_published;
update public.events set notified_at = now() where notified_at is null and is_published;
update public.books  set notified_at = now() where notified_at is null and is_published;
