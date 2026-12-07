-- 005: admin panel — admins, featured/draft flags, submissions inbox, books (future shop), settings, activity log.
-- Run once in Supabase → SQL Editor. Safe to re-run.

-- ---------- admins ----------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select to authenticated using (public.is_admin());
revoke all on public.admins from anon;

-- ---------- flags on catalogue ----------
alter table public.plays
  add column if not exists is_featured    boolean not null default false,
  add column if not exists featured_until date,
  add column if not exists is_published   boolean not null default true,
  add column if not exists managed_by     text    not null default 'sync';  -- 'admin' rows are never overwritten by the sync

alter table public.events
  add column if not exists is_featured    boolean not null default false,
  add column if not exists featured_until date,
  add column if not exists is_published   boolean not null default true,
  add column if not exists managed_by     text    not null default 'sync';

-- ---------- admin write access ----------
do $$
declare t text;
begin
  foreach t in array array['venues','plays','play_ticket_tiers','events'] loop
    execute format('drop policy if exists "admins write %1$s" on public.%1$I', t);
    execute format('create policy "admins write %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- ---------- submissions (theatres / organisers list their show) ----------
create table if not exists public.submissions (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null default 'play' check (kind in ('play','event','course','book','place','product','other')),
  title          text not null check (char_length(title) between 2 and 200),
  organizer      text,
  contact_name   text,
  contact_phone  text,
  contact_email  text,
  city           text,
  venue          text,
  start_date     date,
  end_date       date,
  show_times     text,
  price_text     text,
  booking_url    text,
  poster_url     text,
  details        text check (char_length(details) <= 4000),
  author         text,
  publisher      text,
  book_language  text,
  genre          text,
  price_npr      integer check (price_npr >= 0),
  pages          integer check (pages > 0),
  isbn           text,
  wants_featured boolean not null default false,
  status         text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note     text,
  created_at     timestamptz not null default now()
);
alter table public.submissions
  add column if not exists author text, add column if not exists publisher text,
  add column if not exists book_language text, add column if not exists genre text,
  add column if not exists price_npr integer, add column if not exists pages integer,
  add column if not exists isbn text;
alter table public.submissions drop constraint if exists submissions_kind_check;
alter table public.submissions add constraint submissions_kind_check check (kind in ('play','event','course','book','place','product','other'));

alter table public.submissions enable row level security;
drop policy if exists "anyone can submit" on public.submissions;
create policy "anyone can submit" on public.submissions for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "admins manage submissions" on public.submissions;
create policy "admins manage submissions" on public.submissions for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant insert on public.submissions to anon, authenticated;
grant select, update, delete on public.submissions to authenticated;
revoke select on public.submissions from anon;

-- ---------- books (book shop, launches later) ----------
create table if not exists public.books (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  title_ne       text,
  author         text,
  publisher      text,
  isbn           text,
  language       text not null default 'ne',
  genres         text[] not null default '{}',
  description    text,
  cover_url      text,
  price_npr      integer check (price_npr >= 0),
  compare_at_npr integer check (compare_at_npr >= 0),
  stock          integer not null default 0,
  is_published   boolean not null default false,
  is_featured    boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
drop trigger if exists trg_books_updated_at on public.books;
create trigger trg_books_updated_at before update on public.books for each row execute function public.set_updated_at();
alter table public.books enable row level security;
drop policy if exists "published books are public" on public.books;
create policy "published books are public" on public.books for select using (is_published or public.is_admin());
drop policy if exists "admins write books" on public.books;
create policy "admins write books" on public.books for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;

create table if not exists public.book_orders (
  id              uuid primary key default gen_random_uuid(),
  customer_name   text not null,
  customer_phone  text not null,
  customer_email  text,
  address         text,
  city            text,
  items           jsonb not null default '[]'::jsonb,   -- [{ "book_id": "", "title": "", "qty": 1, "price_npr": 0 }]
  total_npr       integer not null default 0,
  payment_method  text not null default 'cod' check (payment_method in ('cod','esewa','khalti','fonepay','bank')),
  payment_status  text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  order_status    text not null default 'new' check (order_status in ('new','confirmed','shipped','delivered','cancelled')),
  note            text,
  created_at      timestamptz not null default now()
);
alter table public.book_orders enable row level security;
drop policy if exists "admins manage orders" on public.book_orders;
create policy "admins manage orders" on public.book_orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.book_orders from anon;
grant select, insert, update, delete on public.book_orders to authenticated;

-- ---------- admin settings (e.g. Cloudflare deploy hook) ----------
create table if not exists public.admin_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);
alter table public.admin_settings enable row level security;
drop policy if exists "admins manage settings" on public.admin_settings;
create policy "admins manage settings" on public.admin_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.admin_settings from anon;
grant select, insert, update, delete on public.admin_settings to authenticated;

-- ---------- activity log ----------
create table if not exists public.admin_activity (
  id         bigint generated always as identity primary key,
  user_email text,
  action     text not null,
  entity     text,
  entity_id  text,
  created_at timestamptz not null default now()
);
alter table public.admin_activity enable row level security;
drop policy if exists "admins log" on public.admin_activity;
create policy "admins log" on public.admin_activity for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.admin_activity from anon;
grant select, insert on public.admin_activity to authenticated;

-- ---------- make the owner an admin ----------
-- First create the login: Supabase → Authentication → Users → Add user (email + password, auto-confirm).
-- Then this line (re-run it after adding the user) grants admin.
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'reelnepal1@gmail.com'
on conflict (user_id) do nothing;

notify pgrst, 'reload schema';
