-- 004: more event categories for galleries, expos and literature.
alter type public.event_category add value if not exists 'exhibition';
alter type public.event_category add value if not exists 'expo';
alter type public.event_category add value if not exists 'literature';
alter type public.event_category add value if not exists 'book_fair';
notify pgrst, 'reload schema';
