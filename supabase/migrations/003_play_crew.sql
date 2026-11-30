-- 003: full production credits for plays.
-- crew: [{ "name": "", "role": "Director" | "Set design" | "Lighting" | "Music" | "Costume" | ... }]
alter table public.plays
  add column if not exists crew jsonb not null default '[]'::jsonb;

-- Let the API roles keep reading/writing the new column (002 granted table-level privileges already).
notify pgrst, 'reload schema';
