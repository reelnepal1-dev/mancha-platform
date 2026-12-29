-- 009: referral click tracking + promo codes. Safe to re-run.

create table if not exists public.outbound_clicks (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  kind        text not null check (kind in ('play','event','book','partner','other')),
  item_id     text,
  item_title  text,
  partner     text,            -- destination host, e.g. thuprai.com
  target_url  text,
  visitor     text             -- random id kept on the device, to count unique people
);
create index if not exists outbound_clicks_created_idx on public.outbound_clicks (created_at desc);
create index if not exists outbound_clicks_partner_idx on public.outbound_clicks (partner, created_at desc);

alter table public.outbound_clicks enable row level security;
revoke all on public.outbound_clicks from anon, authenticated;
grant select on public.outbound_clicks to authenticated;
drop policy if exists "admins read clicks" on public.outbound_clicks;
create policy "admins read clicks" on public.outbound_clicks for select to authenticated using (public.is_admin());

create or replace function public.log_click(p_kind text, p_item_id text, p_item_title text, p_url text, p_visitor text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_url is null or length(p_url) > 2000 then return; end if;
  insert into public.outbound_clicks (kind, item_id, item_title, partner, target_url, visitor)
  values (
    case when p_kind in ('play','event','book','partner') then p_kind else 'other' end,
    left(p_item_id, 80), left(p_item_title, 200),
    lower(substring(p_url from '^[a-z]+://(?:www\.)?([^/:?#]+)')),
    p_url, left(p_visitor, 64)
  );
end $$;
revoke all on function public.log_click(text, text, text, text, text) from public;
grant execute on function public.log_click(text, text, text, text, text) to anon, authenticated;

-- Partner promo code shown next to Book (e.g. MANCHA = Rs 50 off). Sales with the code are Mancha's.
alter table public.plays  add column if not exists promo_code text;
alter table public.events add column if not exists promo_code text;

notify pgrst, 'reload schema';
