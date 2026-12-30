-- 012: organiser portal (/organiser/). Organisers sign up with email + password, send listings (they stay
-- 'pending' until an admin approves), and see their own submissions and click counts. Safe to re-run.
alter table public.submissions add column if not exists user_id uuid references auth.users(id) on delete set null default auth.uid();
alter table public.submissions add column if not exists item_id text;   -- play/event/book id created on approval
create index if not exists submissions_user_idx on public.submissions (user_id, created_at desc);

drop policy if exists "anyone can submit" on public.submissions;
create policy "anyone can submit" on public.submissions for insert to anon, authenticated
  with check (status = 'pending' and (user_id is null or user_id = auth.uid()));
drop policy if exists "owners read own submissions" on public.submissions;
create policy "owners read own submissions" on public.submissions for select to authenticated using (user_id = auth.uid());

-- Clicks on the organiser's own approved listings (Book / Apply taps tracked by log_click).
create or replace function public.my_listing_stats()
returns table (item_id text, clicks bigint, people bigint, last_30_days bigint)
language sql stable security definer set search_path = public as $$
  select s.item_id, count(c.id), count(distinct c.visitor), count(c.id) filter (where c.created_at > now() - interval '30 days')
    from public.submissions s
    left join public.outbound_clicks c on c.item_id = s.item_id
   where s.user_id = auth.uid() and s.item_id is not null
   group by s.item_id
$$;
revoke all on function public.my_listing_stats() from public;
grant execute on function public.my_listing_stats() to authenticated;

notify pgrst, 'reload schema';
