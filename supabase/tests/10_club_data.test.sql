\set ON_ERROR_STOP 1
\set P  '11111111-1111-4111-8111-111111111111'
\set E  '22222222-2222-4222-8222-222222222222'
\set S1 '33333333-3333-4333-8333-333333333333'
\set S2 '44444444-4444-4444-8444-444444444444'
\set A  '55555555-5555-4555-8555-555555555555'
\set C  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
\set C2 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'

-- helpers (postgres)
create or replace function pg_temp.expect_error(sql text, fragment text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'EXPECTED ERROR "%" but statement succeeded: %', fragment, sql;
exception when others then
  if sqlerrm like 'EXPECTED ERROR%' then raise; end if;
  if position(fragment in sqlerrm) = 0 then raise exception 'wrong error for %: got "%" want "%"', sql, sqlerrm, fragment; end if;
  raise notice 'ok (expected error): %', fragment;
end $$;
create or replace function pg_temp.check(cond boolean, what text) returns void language plpgsql as $$
begin
  if not coalesce(cond, false) then raise exception 'CHECK FAILED: %', what; end if;
  raise notice 'ok: %', what;
end $$;
grant execute on all functions in schema pg_temp to authenticated, anon;

insert into auth.users values
  (:'P', 'pres@num.edu.mn', '{"full_name":"Pres"}'), (:'E', 'ed@num.edu.mn', '{}'),
  (:'S1', 's1@num.edu.mn', '{"full_name":"Student One"}'), (:'S2', 's2@num.edu.mn', '{}'), (:'A', 'admin@num.edu.mn', '{}');
insert into public.clubs (id, slug, name, profile_picture, is_published) values (:'C', 'hackum-club', 'Hackum', '', true), (:'C2', 'chess-num-club', 'Chess', '', true);
insert into public.club_members (user_id, club_id, role) values (:'P', :'C', 'admin'), (:'E', :'C', 'editor');
insert into public.user_roles (user_id, role) values (:'A', 'super_admin');
-- the live editor role can't read анкет; give it responses.read here to test the reviewer rules
insert into public.club_role_permissions values ('editor', 'responses.read');

-- ===== president builds the form =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'P', true);
insert into public.recruit_forms (club_id, open, title, questions) values (:'C', true, 'Анкет', '[
  {"id":"q-name","core":"name","label":"Овог нэр","type":"short","required":true},
  {"id":"q-school","core":"school","label":"Сургууль","type":"select","required":true,"options":["ИТС","ШУС"]},
  {"id":"q-year","core":"year","label":"Курс","type":"select","required":false,"options":["1-р курс"]},
  {"id":"q-phone","core":"phone","label":"Утас","type":"phone","required":true},
  {"id":"q-days","label":"Өдрүүд","type":"checkbox","required":true,"options":["Даваа","Мягмар"]},
  {"id":"q-hidden","label":"Нууц","type":"short","required":true,"hidden":true},
  {"id":"q-blank","label":"  ","type":"short","required":true},
  {"id":"q-noopts","label":"Сонголтгүй","type":"radio","required":true,"options":[""]}
]');
select pg_temp.check((select count(*) = 1 from public.recruit_forms), 'president saved the form');
-- president cannot approve own club / change slug / member_count
update public.clubs set is_published = false, slug = 'x', member_count = 999, description = 'desc' where id = :'C';
select pg_temp.check((select is_published and slug = 'hackum-club' and member_count = 0 and description = 'desc' from public.clubs where id = :'C'), 'protected club columns kept, description saved');
commit;

-- ===== editor cannot change the form =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'E', true);
update public.recruit_forms set title = 'hacked' where club_id = :'C';
select pg_temp.check((select title from public.recruit_forms where club_id = :'C') = 'Анкет', 'editor update filtered by RLS');
select pg_temp.expect_error($$insert into public.recruit_forms (club_id) values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')$$, 'row-level security');
commit;

-- ===== anon =====
begin;
set local role anon;
select pg_temp.check((select count(*) = 1 from public.recruit_forms), 'anon can read form');
select pg_temp.check((select count(*) = 2 from public.clubs), 'anon can read published clubs');
select pg_temp.expect_error('select * from public.club_applications', 'permission denied');
select pg_temp.expect_error('select * from public.club_roster', 'permission denied');
select pg_temp.expect_error($$select public.submit_club_application('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{}')$$, 'permission denied');
commit;

-- ===== student applies =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'S1', true);
select set_config('request.jwt.claims', '{"email":"s1@num.edu.mn"}', true);
select pg_temp.expect_error($$select public.submit_club_application('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"q-name":"S One","q-school":"ИТС","q-phone":"99112233"}')$$, 'missing_answer');
select pg_temp.expect_error($$select public.submit_club_application('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"q-name":"S One","q-school":"МИТ","q-phone":"99112233","q-days":["Даваа"]}')$$, 'invalid_answer');
select pg_temp.expect_error($$select public.submit_club_application('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"q-name":"S One","q-school":"ИТС","q-phone":"123","q-days":["Даваа"]}')$$, 'invalid_answer');
select pg_temp.expect_error($$select public.submit_club_application('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"q-name":"S One","q-school":"ИТС","q-phone":"99112233","q-days":["Ням"]}')$$, 'invalid_answer');
select pg_temp.expect_error($$select public.submit_club_application('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '{}')$$, 'form_closed');
select public.submit_club_application(:'C', '{"q-name":"  S One ","q-school":"ИТС","q-year":"1-р курс","q-phone":"99112233","q-days":["Даваа","Мягмар"],"q-hidden":"x","junk":"y"}');
select pg_temp.expect_error($$select public.submit_club_application('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '{"q-name":"S One","q-school":"ИТС","q-phone":"99112233","q-days":["Даваа"]}')$$, 'already_applied');
select pg_temp.check((select count(*) = 0 from public.club_applications), 'student cannot read applications table');
select pg_temp.check((select count(*) = 1 and min(state) = 'pending' and min(club_slug) = 'hackum-club' from public.my_club_applications()), 'my_club_applications shows it');
select pg_temp.expect_error($$insert into public.club_applications (club_id, user_id) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '33333333-3333-4333-8333-333333333333')$$, 'row-level security');
commit;

-- stored answers look right (postgres)
select pg_temp.check((select name = 'S One' and school = 'ИТС · 1-р курс' and email = 's1@num.edu.mn'
  and jsonb_array_length(answers) = 5 and answers -> 4 -> 'value' = '["Даваа","Мягмар"]'::jsonb
  and not answers::text like '%junk%' and not answers::text like '%Нууц%'
  from public.club_applications), 'answers cleaned: hidden/blank/optionless skipped, trimmed, junk dropped');

-- ===== editor reviews =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'E', true);
select pg_temp.check((select count(*) = 1 from public.club_applications), 'editor (responses.read) sees application');
update public.club_applications set note = 'good';
select pg_temp.check((select note = 'good' from public.club_applications), 'editor can write note');
select pg_temp.expect_error($$update public.club_applications set state = 'ok'$$, 'not_allowed');
select pg_temp.expect_error($$update public.club_applications set answers = '[]'$$, 'not_allowed');
select pg_temp.expect_error($$select public.approve_club_application((select id from public.club_applications), gen_random_uuid())$$, 'not_allowed');
select pg_temp.check((select count(*) = 0 from public.club_roster where true), 'editor sees roster read (empty)');
commit;

-- ===== president approves =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'P', true);
select pg_temp.check((select public.approve_club_application((select id from public.club_applications), 'cccccccc-cccc-4ccc-8ccc-cccccccccccc') = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'), 'approve returns given member id');
select pg_temp.check((select status = 'probation' and user_id = '33333333-3333-4333-8333-333333333333' and phone = '99112233' and school = 'ИТС' and year = '1-р курс' and role = 'Гишүүн' and email = 's1@num.edu.mn' from public.club_roster), 'roster row from answers');
select pg_temp.check((select member_count = 1 from public.clubs where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'member_count = 1');
select pg_temp.check((select state = 'ok' and member_id is not null and decided_by = '11111111-1111-4111-8111-111111111111' from public.club_applications), 'application ok');
-- undo -> member removed (no attendance yet)
select public.set_club_application_state((select id from public.club_applications), 'pending');
select pg_temp.check((select count(*) = 0 from public.club_roster), 'undo removed roster row');
select pg_temp.check((select member_count = 0 from public.clubs where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'member_count back to 0');
select public.approve_club_application((select id from public.club_applications), 'dddddddd-dddd-4ddd-8ddd-dddddddddddd');
-- roster link only for applicants
select pg_temp.expect_error($$insert into public.club_roster (club_id, user_id, name) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '44444444-4444-4444-8444-444444444444', 'X')$$, 'not_allowed');
insert into public.club_roster (club_id, name, status) values (:'C', 'Manual Member', 'active');
select pg_temp.check((select member_count = 2 from public.clubs where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'manual member counted');
-- meetings + attendance
insert into public.club_meetings (id, club_id, title, starts_at) values ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', :'C', 'Хурал', now());
insert into public.club_attendance (meeting_id, roster_id, club_id, mark) values ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', :'C', 'present');
select pg_temp.expect_error($$insert into public.club_attendance (meeting_id, roster_id, club_id, mark) values ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'late')$$, 'row-level security');
-- settings
insert into public.club_settings (club_id, roles) values (:'C', '{Ерөнхийлөгч,Гишүүн}');
-- events
insert into public.events (id, club_id, title, starts_at, seats, registered_count, status) values ('ffffffff-ffff-4fff-8fff-ffffffffffff', :'C', 'Meetup', now() + interval '1 day', 1, 50, 'published');
select pg_temp.check((select registered_count = 0 from public.events), 'registered_count cannot be forged');
insert into public.club_posts (club_id, title, body) values (:'C', 'Hello', 'World');
-- storage
insert into storage.objects (bucket_id, name) values ('club-media', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/cover/abc-1.webp');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('club-media', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/cover/abc.webp')$$, 'row-level security');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('club-media', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/cover/../x.webp')$$, 'row-level security');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('club-media', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/secret/x.webp')$$, 'row-level security');
commit;

-- ===== student: membership, events, reviews =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'S1', true);
select pg_temp.check((select count(*) = 1 from public.my_club_memberships()), 'student sees own membership');
select pg_temp.check((select count(*) = 0 from public.club_roster), 'student cannot read roster');
select public.register_for_event('ffffffff-ffff-4fff-8fff-ffffffffffff', 'S One', '99112233');
select pg_temp.expect_error($$select public.register_for_event('ffffffff-ffff-4fff-8fff-ffffffffffff', 'S One', '99112233')$$, 'already_registered');
select public.save_club_review(:'C', 5, 'Гоё', 'Маш гоё клуб');
select public.save_club_review(:'C', 4, 'Гоё', 'Засварласан');
select pg_temp.check((select count(*) = 1 and min(rating) = 4 and min(author_name) = 'S One' from public.club_reviews), 'one review per member, updated');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('club-media', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/cover/abc.webp')$$, 'row-level security');
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'S2', true);
select pg_temp.check((select registered_count = 1 from public.events), 'count = 1');
select pg_temp.expect_error($$select public.register_for_event('ffffffff-ffff-4fff-8fff-ffffffffffff', 'S Two', '99001122')$$, 'event_full');
select pg_temp.expect_error($$select public.save_club_review('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 5, 't', 'b')$$, 'not_member');
select pg_temp.check((select count(*) = 0 from public.event_registrations), 'S2 cannot see others registrations');
-- apply and withdraw
select public.submit_club_application(:'C', '{"q-name":"S Two","q-school":"ШУС","q-phone":"99001122","q-days":["Даваа"]}');
select public.withdraw_club_application((select id from public.my_club_applications() limit 1));
select pg_temp.check((select state = 'withdrawn' from public.my_club_applications() limit 1), 'withdrawn');
select public.submit_club_application(:'C', '{"q-name":"S Two","q-school":"ШУС","q-phone":"99001122","q-days":["Даваа"]}');
select pg_temp.check((select count(*) = 2 from public.my_club_applications()), 'can apply again after withdrawing');
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'S1', true);
delete from public.event_registrations where user_id = auth.uid();
commit;
select pg_temp.check((select registered_count = 0 from public.events), 'cancel decremented count');

-- ===== super admin =====
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'A', true);
select public.admin_set_club_staff(:'C2', 'S2@num.edu.mn', 'admin');
select pg_temp.check((select count(*) = 1 from public.admin_list_club_staff(:'C2')), 'staff assigned (enum cast)');
select public.admin_set_club_staff(:'C2', 's2@num.edu.mn', 'none');
select pg_temp.check((select count(*) = 0 from public.admin_list_club_staff(:'C2')), 'staff removed');
select pg_temp.expect_error($$select public.admin_set_club_staff('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'nobody@x.mn', 'admin')$$, 'user_not_found');
select public.admin_save_lookups('{Спорт,Нийгэм}', '{ИТС}');
select pg_temp.check((select string_agg(name, ',' order by position) = 'Спорт,Нийгэм' from public.club_categories), 'lookups saved');
update public.clubs set is_published = false where id = :'C2';
select pg_temp.check((select not is_published from public.clubs where id = :'C2'), 'super admin can unpublish');
insert into public.clubs (name, slug, profile_picture, is_published) values ('New', 'new-club', '', false);
commit;
-- delete a club that has rows in the old non-cascading tables (rows added as postgres)
insert into public.club_members (club_id, user_id, role) select id, '44444444-4444-4444-8444-444444444444', 'viewer' from public.clubs where slug = 'new-club';
insert into public.events (club_id, title, status) select id, 'x', 'published' from public.clubs where slug = 'new-club';
insert into public.forms (club_id, title) select id, 'old form' from public.clubs where slug = 'new-club';
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'A', true);
select public.admin_delete_club((select id from public.clubs where slug = 'new-club'));
select pg_temp.check((select count(*) = 0 from public.clubs where slug = 'new-club'), 'super admin deleted a club with members, events and old forms');
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'P', true);
select pg_temp.expect_error($$select public.admin_save_lookups('{x}', '{y}')$$, 'not_allowed');
select pg_temp.expect_error($$select public.admin_delete_club('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')$$, 'not_allowed');
select pg_temp.expect_error($$insert into public.clubs (name, slug, profile_picture, is_published) values ('Mine', 'mine', '', true)$$, 'row-level security');
-- undo with attendance keeps the member as "left"
select public.set_club_application_state((select id from public.club_applications where user_id = '33333333-3333-4333-8333-333333333333'), 'no');
select pg_temp.check((select status = 'left' from public.club_roster where id = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'), 'member with attendance kept as left');
-- re-approve revives the same row
select public.set_club_application_state((select id from public.club_applications where user_id = '33333333-3333-4333-8333-333333333333'), 'pending');
select pg_temp.check((select public.approve_club_application((select id from public.club_applications where user_id = '33333333-3333-4333-8333-333333333333'), gen_random_uuid()) = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'), 'returning member keeps old id');
commit;

begin;
set local role anon;
select pg_temp.check((select count(*) = 1 from public.clubs), 'anon only sees published clubs');
select pg_temp.expect_error($$select public.submit_club_application('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '{}')$$, 'permission denied');
commit;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'S2', true);
select pg_temp.expect_error($$select public.submit_club_application('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '{}')$$, 'club_inactive');
commit;

-- deleting an account cascades without tripping the guards
delete from auth.users where id = :'S1';
select pg_temp.check((select count(*) = 0 from public.club_applications where user_id = '33333333-3333-4333-8333-333333333333'), 'account deletion removed applications');
select pg_temp.check((select user_id is null from public.club_roster where id = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'), 'roster row kept, unlinked');
\echo ALL TESTS PASSED
