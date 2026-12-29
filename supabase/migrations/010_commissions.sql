-- 010: commissions ledger. What each partner owes Mancha per month. Admin only. Safe to re-run.

create table if not exists public.commissions (
  id               uuid primary key default gen_random_uuid(),
  partner          text not null check (char_length(trim(partner)) between 2 and 120),
  partner_site     text,                       -- host their Book links go to, e.g. thuprai.com (matches referral clicks)
  period           date not null check (extract(day from period) = 1),   -- first day of the month
  kind             text not null default 'tickets' check (kind in ('tickets','books','featured','ads','other')),
  clicks_snapshot  integer check (clicks_snapshot is null or clicks_snapshot >= 0),
  sales_count      integer not null default 0 check (sales_count >= 0),
  sales_value_npr  numeric(12,2) not null default 0 check (sales_value_npr >= 0),
  rate_percent     numeric(5,2)  not null default 0 check (rate_percent between 0 and 100),
  flat_fee_npr     numeric(12,2) not null default 0 check (flat_fee_npr >= 0),
  amount_due_npr   numeric(12,2) generated always as (round(sales_value_npr * rate_percent / 100 + flat_fee_npr, 2)) stored,
  amount_paid_npr  numeric(12,2) not null default 0 check (amount_paid_npr >= 0),
  balance_npr      numeric(12,2) generated always as (round(sales_value_npr * rate_percent / 100 + flat_fee_npr, 2) - amount_paid_npr) stored,
  disputed         boolean not null default false,
  paid_on          date,
  payment_ref      text,
  report_path      text,                       -- private file in the 'reports' bucket
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  updated_by       text,
  unique (partner, period, kind)
);
create index if not exists commissions_period_idx on public.commissions (period desc);

alter table public.commissions enable row level security;
revoke all on public.commissions from anon;
grant select, insert, update, delete on public.commissions to authenticated;
drop policy if exists "admins manage commissions" on public.commissions;
create policy "admins manage commissions" on public.commissions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Every change is kept: the old row is copied here before any edit or delete.
create table if not exists public.commission_history (
  id          bigint generated always as identity primary key,
  commission_id uuid not null,
  action      text not null,
  old_row     jsonb not null,
  changed_by  text,
  changed_at  timestamptz not null default now()
);
alter table public.commission_history enable row level security;
revoke all on public.commission_history from anon;
grant select on public.commission_history to authenticated;
drop policy if exists "admins read commission history" on public.commission_history;
create policy "admins read commission history" on public.commission_history for select to authenticated using (public.is_admin());

create or replace function public.commissions_audit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    new.updated_by := coalesce(auth.jwt() ->> 'email', new.updated_by);
  end if;
  insert into public.commission_history (commission_id, action, old_row, changed_by)
  values (old.id, lower(tg_op), to_jsonb(old), auth.jwt() ->> 'email');
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists commissions_audit on public.commissions;
create trigger commissions_audit before update or delete on public.commissions
  for each row execute function public.commissions_audit();

-- Private bucket for partner report screenshots (never public).
insert into storage.buckets (id, name, public) values ('reports', 'reports', false)
  on conflict (id) do update set public = false;
drop policy if exists "admins read reports" on storage.objects;
create policy "admins read reports" on storage.objects for select to authenticated using (bucket_id = 'reports' and public.is_admin());
drop policy if exists "admins add reports" on storage.objects;
create policy "admins add reports" on storage.objects for insert to authenticated with check (bucket_id = 'reports' and public.is_admin());
drop policy if exists "admins remove reports" on storage.objects;
create policy "admins remove reports" on storage.objects for delete to authenticated using (bucket_id = 'reports' and public.is_admin());

notify pgrst, 'reload schema';
