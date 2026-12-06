-- 008: partners — log visits that arrive from partner QR stands (?ref=<slug>) and give admins scan stats.
-- Partner listings themselves live in apps/web/data/partners.json (committed); only visits are stored here.
-- No login needed to log a visit; a phone is counted at most once per partner per 30 minutes.
-- Run once in Supabase → SQL Editor. Safe to re-run.

create table if not exists public.partner_visits (
  id           bigint generated always as identity primary key,
  partner_slug text not null check (char_length(partner_slug) between 1 and 60),
  device_id    uuid,
  path         text,
  created_at   timestamptz not null default now()
);
create index if not exists idx_partner_visits_slug_created on public.partner_visits (partner_slug, created_at desc);
create index if not exists idx_partner_visits_device on public.partner_visits (device_id, partner_slug, created_at desc) where device_id is not null;

alter table public.partner_visits enable row level security;
-- 002's default privileges give anon/authenticated SELECT on new tables; take that back.
revoke all on public.partner_visits from anon, authenticated;
grant select on public.partner_visits to authenticated;   -- RLS below limits it to admins
grant all on public.partner_visits to service_role;

drop policy if exists "admins read partner visits" on public.partner_visits;
create policy "admins read partner visits" on public.partner_visits for select to authenticated using (public.is_admin());

-- The only way in for the public site: logs one visit, ignoring junk slugs and repeats
-- from the same phone + partner within 30 minutes.
create or replace function public.log_partner_visit(p_slug text, p_device uuid, p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := lower(btrim(coalesce(p_slug, '')));
begin
  if v_slug !~ '^[a-z0-9][a-z0-9-]{0,59}$' then return; end if;
  if p_device is not null and exists (
    select 1 from partner_visits
    where partner_slug = v_slug and device_id = p_device and created_at > now() - interval '30 minutes'
  ) then
    return;
  end if;
  insert into partner_visits (partner_slug, device_id, path)
  values (v_slug, p_device, left(p_path, 300));
end $$;

-- Admin-only scan stats per partner slug.
create or replace function public.partner_visit_stats()
returns table (slug text, visits_7d bigint, visits_30d bigint, visits_total bigint, unique_devices_30d bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  return query
    select v.partner_slug,
           count(*) filter (where v.created_at > now() - interval '7 days'),
           count(*) filter (where v.created_at > now() - interval '30 days'),
           count(*),
           count(distinct v.device_id) filter (where v.created_at > now() - interval '30 days')
    from partner_visits v
    group by v.partner_slug
    order by 3 desc, 1;
end $$;

revoke all on function public.log_partner_visit(text, uuid, text) from public;
grant execute on function public.log_partner_visit(text, uuid, text) to anon, authenticated;
revoke all on function public.partner_visit_stats() from public, anon;
grant execute on function public.partner_visit_stats() to authenticated;

notify pgrst, 'reload schema';
