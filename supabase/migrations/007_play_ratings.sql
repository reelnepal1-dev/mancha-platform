-- 007: audience star ratings for plays, no login needed (one per phone per play).
-- Hype (before opening) and post-show (after opening) ratings are kept separate.
-- Run once in Supabase → SQL Editor. Safe to re-run.

create table if not exists public.play_ratings (
  id             bigint generated always as identity primary key,
  play_id        uuid not null references public.plays(id) on delete cascade,
  device_id      uuid not null,
  stars          smallint not null check (stars between 1 and 5),
  is_pre_release boolean not null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (play_id, device_id, is_pre_release)
);
alter table public.play_ratings enable row level security;
revoke all on public.play_ratings from anon, authenticated;
create index if not exists idx_play_ratings_play on public.play_ratings (play_id);

-- Rate (or change your rating). The server decides hype vs post-show from the play's start date.
create or replace function public.rate_play(p_play uuid, p_device uuid, p_stars int)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start date;
  v_pre   boolean;
begin
  if p_stars < 1 or p_stars > 5 then raise exception 'stars must be 1-5'; end if;
  select start_date into v_start from plays where id = p_play and coalesce(is_published, true);
  if not found then raise exception 'play not found'; end if;
  v_pre := v_start is null or v_start > (now() at time zone 'Asia/Kathmandu')::date;
  insert into play_ratings (play_id, device_id, stars, is_pre_release)
  values (p_play, p_device, p_stars, v_pre)
  on conflict (play_id, device_id, is_pre_release)
  do update set stars = excluded.stars, updated_at = now();
end $$;

-- Averages for every play (or one play).
create or replace function public.play_rating_stats(p_play uuid default null)
returns table (play_id uuid, post_avg numeric, post_count bigint, hype_avg numeric, hype_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select r.play_id,
         round(avg(r.stars) filter (where not r.is_pre_release), 1),
         count(*) filter (where not r.is_pre_release),
         round(avg(r.stars) filter (where r.is_pre_release), 1),
         count(*) filter (where r.is_pre_release)
  from play_ratings r
  where p_play is null or r.play_id = p_play
  group by r.play_id
$$;

-- What this phone already gave, so the stars show filled in.
create or replace function public.my_play_ratings(p_device uuid)
returns table (play_id uuid, stars smallint, is_pre_release boolean)
language sql
stable
security definer
set search_path = public
as $$
  select play_id, stars, is_pre_release from play_ratings where device_id = p_device
$$;

grant execute on function public.rate_play(uuid, uuid, int) to anon, authenticated;
grant execute on function public.play_rating_stats(uuid) to anon, authenticated;
grant execute on function public.my_play_ratings(uuid) to anon, authenticated;
