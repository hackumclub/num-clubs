-- Optional, run once AFTER the migration: gives the Hackum club its website link
-- (shown as the "Вэбсайт" button on /clubs/hackum-club and in the club admin Profile → Сошиал).
-- Only fills an empty field, so it never overwrites a link the president has saved.
update public.clubs
set socials = coalesce(socials, '{}'::jsonb) || jsonb_build_object('website', 'https://hackum-landing-chi.vercel.app/mn')
where slug = 'hackum-club'
  and coalesce(socials->>'website', '') = '';
