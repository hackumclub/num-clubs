-- Optional, run once AFTER the migration: copies the texts that used to be hardcoded in
-- src/lib/data.ts into the two clubs that already exist in Supabase. Only fills empty fields,
-- so it never overwrites what a president has typed.
update public.clubs set
  category    = coalesce(category, 'Шинжлэх ухаан'),
  school      = coalesce(school, 'ИТС'),
  founded     = coalesce(founded, 2019),
  description = case when description = '' then 'Програмчлал сонирхогч оюутнуудын нийгэмлэг. Сар бүр техникийн уулзалт, улирал бүр hackathon зохион байгуулдаг.' else description end,
  tags        = case when tags = '{}' then '{Програмчлал,Hackathon,"Open source"}'::text[] else tags end
where slug = 'hackum-club';

update public.clubs set
  category    = coalesce(category, 'Спорт'),
  school      = coalesce(school, 'ШУС'),
  founded     = coalesce(founded, 2015),
  description = case when description = '' then 'Анхан шатнаас мастер түвшин хүртэлх шатарчдад зориулсан тоглолт, сургалт.' else description end,
  tags        = case when tags = '{}' then '{Блиц,Сургалт}'::text[] else tags end
where slug = 'chess-num-club';
