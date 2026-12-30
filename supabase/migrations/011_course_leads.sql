-- 011: course leads. Students apply through Mancha (no phone/email shown), each lead gets a code like MN-1001,
-- Reel forwards it to the school and records joined/paid + commission in Admin → Leads.
create sequence if not exists public.course_lead_seq start 1001;

create table if not exists public.course_leads (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique default ('MN-' || nextval('public.course_lead_seq')::text),
  course         text not null check (char_length(course) between 2 and 200),
  provider       text not null check (char_length(provider) between 2 and 200),
  city           text,
  name           text not null check (char_length(name) between 2 and 80),
  phone          text not null check (char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15),
  email          text check (email is null or char_length(email) <= 120),
  note           text check (note is null or char_length(note) <= 500),
  status         text not null default 'new' check (status in ('new','sent','joined','paid','lost')),
  fee_npr        integer check (fee_npr is null or fee_npr >= 0),
  commission_npr integer check (commission_npr is null or commission_npr >= 0),
  admin_note     text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists idx_course_leads_created on public.course_leads (created_at desc);

alter table public.course_leads enable row level security;
revoke all on public.course_leads from anon;
drop policy if exists "admins manage leads" on public.course_leads;
create policy "admins manage leads" on public.course_leads for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, update, delete on public.course_leads to authenticated;

-- Public entry point: inserts a lead and returns its code. A repeat (same phone + course within a day) returns the first code.
create or replace function public.submit_course_lead(p_course text, p_provider text, p_city text, p_name text, p_phone text, p_email text, p_note text)
returns text language plpgsql security definer set search_path = public as $$
declare v text;
begin
  select code into v from public.course_leads
   where regexp_replace(phone, '[^0-9]', '', 'g') = regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g')
     and course = p_course and created_at > now() - interval '1 day'
   limit 1;
  if v is not null then return v; end if;
  insert into public.course_leads (course, provider, city, name, phone, email, note)
  values (trim(p_course), trim(p_provider), nullif(trim(p_city), ''), trim(p_name), trim(p_phone), nullif(trim(p_email), ''), nullif(trim(p_note), ''))
  returning code into v;
  return v;
end $$;
revoke all on function public.submit_course_lead(text, text, text, text, text, text, text) from public;
grant execute on function public.submit_course_lead(text, text, text, text, text, text, text) to anon, authenticated;

drop trigger if exists course_leads_touch on public.course_leads;
create or replace function public.course_leads_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger course_leads_touch before update on public.course_leads for each row execute function public.course_leads_touch();

notify pgrst, 'reload schema';
