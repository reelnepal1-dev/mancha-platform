-- 013: contact queries (/contact/). Visitors send a question with their details; Reel's email stays hidden.
-- Only admins can read them (Admin → Queries). Safe to re-run.
create table if not exists public.queries (
  id          uuid primary key default gen_random_uuid(),
  topic       text not null default 'other' check (topic in ('show','report','partner','featured','listing','course','advertise','other')),
  name        text not null check (char_length(name) between 2 and 80),
  phone       text check (phone is null or char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15),
  email       text check (email is null or (char_length(email) <= 120 and email like '%@%')),
  organisation text check (organisation is null or char_length(organisation) <= 120),
  page        text check (page is null or char_length(page) <= 300),
  message     text not null check (char_length(message) between 5 and 2000),
  status      text not null default 'new' check (status in ('new','replied','closed')),
  admin_note  text,
  created_at  timestamptz not null default now(),
  check (phone is not null or email is not null)
);
create index if not exists queries_created_idx on public.queries (created_at desc);

alter table public.queries enable row level security;
revoke all on public.queries from anon;
drop policy if exists "admins manage queries" on public.queries;
create policy "admins manage queries" on public.queries for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, update, delete on public.queries to authenticated;

create or replace function public.submit_query(p_topic text, p_name text, p_phone text, p_email text, p_org text, p_message text, p_page text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  -- simple flood guard: at most 5 queries from the same phone/email per day
  if (select count(*) from public.queries
       where created_at > now() - interval '1 day'
         and ((nullif(trim(p_email), '') is not null and email = trim(p_email))
           or (nullif(trim(p_phone), '') is not null and phone = trim(p_phone)))) >= 5 then
    raise exception 'too many messages today';
  end if;
  insert into public.queries (topic, name, phone, email, organisation, message, page)
  values (case when p_topic in ('show','report','partner','featured','listing','course','advertise') then p_topic else 'other' end,
          trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_email), ''), nullif(trim(p_org), ''), trim(p_message), left(nullif(trim(p_page), ''), 300));
end $$;
revoke all on function public.submit_query(text, text, text, text, text, text, text) from public;
grant execute on function public.submit_query(text, text, text, text, text, text, text) to anon, authenticated;

notify pgrst, 'reload schema';
