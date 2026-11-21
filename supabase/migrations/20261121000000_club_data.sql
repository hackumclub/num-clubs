-- =====================================================================================================
-- NUM Clubs: move every club page, recruitment form (анкет), application, roster, attendance, post,
-- event and review from browser localStorage into Supabase.
--
-- Safe to run more than once, and safe on a database that already has `clubs`, `events`,
-- `club_members`, `club_role_permissions` and `user_roles`: nothing is dropped, tables are created
-- only if missing and columns are added only if missing. Run it in the Supabase SQL editor
-- (or `supabase db push`). It runs in one transaction: on any error nothing is changed.
--
-- Written against the live schema of 2026-11-21: clubs (is_published), events (location, status,
-- image_path json), club_members / club_role_permissions / user_roles, has_club_permission(p_club_id,
-- p_permission) and can_write_club_media(). The older forms / form_fields / form_submissions tables are
-- left untouched (the app does not use them).
--
-- Permissions come from the existing tables:
--   user_roles(user_id, role)                     role = 'super_admin' sees and edits everything
--   club_members(user_id, club_id, role)          who runs a club (admin / editor / viewer)
--   club_role_permissions(role, permission_key)   e.g. admin -> forms.manage, members.manage, ...
-- =====================================================================================================

begin;

-- ---------------------------------------------------------------------------------------------------
-- 0. Preflight: stop with a clear message if an existing table has an incompatible shape.
-- ---------------------------------------------------------------------------------------------------
do $$
declare t text;
begin
  select data_type into t from information_schema.columns
   where table_schema = 'public' and table_name = 'clubs' and column_name = 'id';
  if t is null then raise exception 'public.clubs is missing: this migration extends the existing clubs table.'; end if;
  if t <> 'uuid' then raise exception 'public.clubs.id must be uuid (found %).', t; end if;

  select data_type into t from information_schema.columns
   where table_schema = 'public' and table_name = 'events' and column_name = 'id';
  if t is not null and t <> 'uuid' then raise exception 'public.events.id must be uuid (found %).', t; end if;

  select data_type into t from information_schema.columns
   where table_schema = 'public' and table_name = 'clubs' and column_name = 'is_published';
  if t is not null and t <> 'boolean' then
    raise exception 'public.clubs.is_published must be boolean (found %).', t;
  end if;

  if to_regclass('public.club_members') is null or to_regclass('public.club_role_permissions') is null
     or to_regclass('public.user_roles') is null then
    raise exception 'club_members, club_role_permissions and user_roles must exist (they hold the permissions).';
  end if;
end $$;

-- ---------------------------------------------------------------------------------------------------
-- 1. Permission helpers (used by every policy). SECURITY DEFINER so they can read the permission
--    tables whatever their own RLS says; they only ever answer about the calling user.
-- ---------------------------------------------------------------------------------------------------
create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
     where user_id = (select auth.uid()) and role::text = 'super_admin'
  );
$$;

-- Same name, parameters and logic as the project's existing function; SECURITY DEFINER is added so it
-- also works where the caller can't read user_roles / club_members (e.g. anonymous visitors).
create or replace function public.has_club_permission(p_club_id uuid, p_permission text)
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    public.is_super_admin() or exists (
      select 1
        from public.club_members m
        join public.club_role_permissions rp on rp.role::text = m.role::text
       where m.club_id = p_club_id and m.user_id = (select auth.uid()) and rp.permission_key = p_permission
    )
  );
$$;

-- "{club_id}/{folder}/{file}.webp" in the club-media bucket -> may the caller write it?
-- (The existing can_write_club_media() keeps handling logo/ and events/; this adds cover/ and posts/.)
create or replace function public.club_media_can_write(p_name text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  parts text[] := string_to_array(p_name, '/');
begin
  if array_length(parts, 1) <> 3
     or parts[1] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     or parts[3] !~ '^[A-Za-z0-9_-]+\.webp$' then
    return false;
  end if;
  return case parts[2]
    when 'logo'   then public.has_club_permission(parts[1]::uuid, 'club.update')
    when 'cover'  then public.has_club_permission(parts[1]::uuid, 'club.update')
    when 'posts'  then public.has_club_permission(parts[1]::uuid, 'content.publish')
    when 'events' then public.has_club_permission(parts[1]::uuid, 'content.publish')
    else false
  end;
end;
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------------------------------
-- 2. Lookup lists the super admin edits (were hardcoded in data.ts).
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_categories (
  name     text primary key check (char_length(name) between 1 and 60),
  position int  not null default 0
);
create table if not exists public.club_schools (
  code     text primary key check (char_length(code) between 1 and 60),
  position int  not null default 0
);
insert into public.club_categories (name, position) values
  ('Спорт', 1), ('Урлаг', 2), ('Шинжлэх ухаан', 3)
on conflict (name) do nothing;
insert into public.club_schools (code, position) values
  ('БС', 1), ('ИТС', 2), ('МТЭС', 3), ('УТСОУХНУС', 4), ('ХЗС', 5), ('ШУС', 6)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------------------------------
-- 3. clubs: everything on the public club page.
-- ---------------------------------------------------------------------------------------------------
alter table public.clubs
  add column if not exists slug            text,
  add column if not exists name            text,
  add column if not exists category        text,
  add column if not exists school          text,
  add column if not exists founded         int,
  add column if not exists description     text  not null default '',
  add column if not exists vision          text  not null default '',
  add column if not exists tags            text[] not null default '{}',
  add column if not exists profile_picture text,
  add column if not exists cover_path      text,
  add column if not exists theme           text  not null default 'blue',
  add column if not exists requirements    text[] not null default '{}',
  add column if not exists activities      jsonb,
  add column if not exists socials         jsonb not null default '{}'::jsonb,
  add column if not exists is_published    boolean not null default false,
  add column if not exists member_count    int   not null default 0,
  add column if not exists created_at      timestamptz not null default now();

update public.clubs set name = initcap(replace(slug, '-', ' ')) where name is null and slug is not null;

do $$
begin
  alter table public.clubs add constraint clubs_theme_check check (theme in ('blue', 'violet', 'emerald', 'sunset', 'graphite')) not valid;
exception when duplicate_object then null; end $$;
do $$
begin
  alter table public.clubs add constraint clubs_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$') not valid;
exception when duplicate_object then null; end $$;
do $$
begin
  create unique index if not exists clubs_slug_key on public.clubs (slug);
exception when unique_violation then
  raise warning 'clubs.slug has duplicates; fix them, then create a unique index on clubs(slug).';
end $$;

-- Columns only the system (or a super admin) may change, whatever the update policy allows.
create or replace function public.clubs_protect_columns()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- only app users are limited; the SQL editor / service role (no auth.uid()) can fix anything
  if (select auth.uid()) is not null and pg_trigger_depth() = 1 and not public.is_super_admin() then
    new.is_published := old.is_published; -- publishing is the super admin's call
    new.slug         := old.slug;          -- URLs stay stable
    new.member_count := old.member_count;  -- kept by the club_roster trigger
  end if;
  return new;
end;
$$;
drop trigger if exists clubs_protect_columns on public.clubs;
create trigger clubs_protect_columns before update on public.clubs
  for each row execute function public.clubs_protect_columns();

-- ---------------------------------------------------------------------------------------------------
-- 4. Per-club lists the president edits: roster roles, leave terms, meeting kinds.
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_settings (
  club_id       uuid primary key references public.clubs (id) on delete cascade,
  roles         text[] not null default '{}' check (cardinality(roles) <= 40),
  terms         text[] not null default '{}' check (cardinality(terms) <= 40),
  meeting_kinds text[] not null default '{}' check (cardinality(meeting_kinds) <= 40),
  updated_at    timestamptz not null default now()
);
drop trigger if exists club_settings_touch on public.club_settings;
create trigger club_settings_touch before update on public.club_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------------------------------
-- 5. Recruitment form (анкет). One per club; questions are a jsonb array built in the dashboard.
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.recruit_forms (
  club_id         uuid primary key references public.clubs (id) on delete cascade,
  open            boolean not null default false,
  title           text not null default '' check (char_length(title) <= 200),
  intro           text not null default '' check (char_length(intro) <= 2000),
  deadline        date,
  success_message text not null default '' check (char_length(success_message) <= 500),
  questions       jsonb not null default '[]'::jsonb
                  check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 60),
  updated_at      timestamptz not null default now()
);
drop trigger if exists recruit_forms_touch on public.recruit_forms;
create trigger recruit_forms_touch before update on public.recruit_forms
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------------------------------
-- 6. Roster: the club's member list (separate from club_members, which is "who runs the club").
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_roster (
  id         uuid primary key default gen_random_uuid(),
  club_id    uuid not null references public.clubs (id) on delete cascade,
  user_id    uuid references auth.users (id) on delete set null,
  name       text not null check (char_length(name) between 1 and 120),
  student_id text not null default '' check (char_length(student_id) <= 40),
  school     text not null default '' check (char_length(school) <= 60),
  year       text not null default '' check (char_length(year) <= 40),
  role       text not null default 'Гишүүн' check (char_length(role) <= 60),
  status     text not null default 'active' check (status in ('active', 'probation', 'leave', 'inactive', 'left')),
  leave_term text not null default '' check (char_length(leave_term) <= 60),
  note       text not null default '' check (char_length(note) <= 1000),
  phone      text not null default '' check (char_length(phone) <= 30),
  email      text not null default '' check (char_length(email) <= 200),
  joined_at  date not null default ((now() at time zone 'Asia/Ulaanbaatar')::date),
  created_at timestamptz not null default now(),
  unique (id, club_id)
);
create index if not exists club_roster_club_idx on public.club_roster (club_id);
create index if not exists club_roster_user_idx on public.club_roster (user_id) where user_id is not null;
create unique index if not exists club_roster_one_per_user on public.club_roster (club_id, user_id) where user_id is not null;

-- ---------------------------------------------------------------------------------------------------
-- 7. Applications (submitted анкет). Inserted only through submit_club_application().
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_applications (
  id           uuid primary key default gen_random_uuid(),
  club_id      uuid not null references public.clubs (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  email        text not null default '',
  name         text not null default '',
  school       text not null default '',
  state        text not null default 'pending' check (state in ('pending', 'ok', 'no', 'withdrawn')),
  answers      jsonb not null default '[]'::jsonb check (jsonb_typeof(answers) = 'array'),
  note         text not null default '' check (char_length(note) <= 4000),
  member_id    uuid references public.club_roster (id) on delete set null,
  submitted_at timestamptz not null default now(),
  decided_at   timestamptz,
  decided_by   uuid references auth.users (id) on delete set null
);
create index if not exists club_applications_club_idx on public.club_applications (club_id, submitted_at desc);
create index if not exists club_applications_user_idx on public.club_applications (user_id);
create unique index if not exists club_applications_one_open
  on public.club_applications (club_id, user_id) where state in ('pending', 'ok');

-- Reviewers (responses.read) may only change the note; decisions need members.manage;
-- the applicant may only withdraw a pending application. Answers never change.
create or replace function public.club_applications_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- no signed-in user: SQL editor, service role, or a foreign-key "set null" from deleting an account
  if (select auth.uid()) is null then return new; end if;
  if new.club_id <> old.club_id or new.user_id <> old.user_id or new.answers <> old.answers
     or new.email <> old.email or new.name <> old.name or new.school <> old.school
     or new.submitted_at <> old.submitted_at then
    raise exception 'not_allowed: application content cannot change';
  end if;
  if new.state is distinct from old.state or new.member_id is distinct from old.member_id
     or new.decided_at is distinct from old.decided_at or new.decided_by is distinct from old.decided_by then
    if public.has_club_permission(old.club_id, 'members.manage') then
      return new;
    elsif old.user_id = (select auth.uid()) and old.state = 'pending' and new.state = 'withdrawn'
          and new.member_id is not distinct from old.member_id then
      return new;
    end if;
    raise exception 'not_allowed';
  end if;
  return new;
end;
$$;
drop trigger if exists club_applications_guard on public.club_applications;
create trigger club_applications_guard before update on public.club_applications
  for each row execute function public.club_applications_guard();

-- A roster row may only be linked to an account that applied to this club.
create or replace function public.club_roster_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is not null
     and (tg_op = 'INSERT' or new.user_id is distinct from old.user_id)
     and not exists (select 1 from public.club_applications a where a.club_id = new.club_id and a.user_id = new.user_id) then
    raise exception 'not_allowed: user_id can only come from an application';
  end if;
  return new;
end;
$$;
drop trigger if exists club_roster_guard on public.club_roster;
create trigger club_roster_guard before insert or update on public.club_roster
  for each row execute function public.club_roster_guard();

-- clubs.member_count = roster rows that haven't left (public pages read this, not the roster).
create or replace function public.club_roster_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update public.clubs c set member_count =
      (select count(*) from public.club_roster r where r.club_id = old.club_id and r.status <> 'left')
     where c.id = old.club_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    update public.clubs c set member_count =
      (select count(*) from public.club_roster r where r.club_id = new.club_id and r.status <> 'left')
     where c.id = new.club_id;
  end if;
  return null;
end;
$$;
drop trigger if exists club_roster_count on public.club_roster;
create trigger club_roster_count after insert or update of status, club_id or delete on public.club_roster
  for each row execute function public.club_roster_count();

-- ---------------------------------------------------------------------------------------------------
-- 8. Meetings and attendance marks.
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_meetings (
  id         uuid primary key default gen_random_uuid(),
  club_id    uuid not null references public.clubs (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 160),
  kind       text not null default '' check (char_length(kind) <= 60),
  starts_at  timestamptz not null,
  place      text not null default '' check (char_length(place) <= 160),
  created_at timestamptz not null default now(),
  unique (id, club_id)
);
create index if not exists club_meetings_club_idx on public.club_meetings (club_id, starts_at desc);

create table if not exists public.club_attendance (
  meeting_id uuid not null,
  roster_id  uuid not null,
  club_id    uuid not null,
  mark       text not null check (mark in ('present', 'late', 'excused', 'absent')),
  primary key (meeting_id, roster_id),
  foreign key (meeting_id, club_id) references public.club_meetings (id, club_id) on delete cascade,
  foreign key (roster_id, club_id) references public.club_roster (id, club_id) on delete cascade
);
create index if not exists club_attendance_club_idx on public.club_attendance (club_id);
create index if not exists club_attendance_roster_idx on public.club_attendance (roster_id);

-- ---------------------------------------------------------------------------------------------------
-- 9. News and notices.
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_posts (
  id         uuid primary key default gen_random_uuid(),
  club_id    uuid not null references public.clubs (id) on delete cascade,
  kind       text not null default 'notice' check (kind in ('news', 'notice')),
  title      text not null check (char_length(title) between 1 and 200),
  body       text not null check (char_length(body) between 1 and 10000),
  image_path text,
  pinned     boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists club_posts_club_idx on public.club_posts (club_id, created_at desc);
drop trigger if exists club_posts_touch on public.club_posts;
create trigger club_posts_touch before update on public.club_posts
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------------------------------
-- 10. Events (extends the table if it already exists) and registrations.
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.events (
  id      uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade
);
alter table public.events
  add column if not exists club_id          uuid references public.clubs (id) on delete cascade,
  add column if not exists title            text,
  add column if not exists description      text,
  add column if not exists location         text,
  add column if not exists starts_at        timestamptz,
  add column if not exists ends_at          timestamptz,
  add column if not exists image_path       json,
  add column if not exists status           text,
  add column if not exists price            int  not null default 0,
  add column if not exists seats            int  not null default 100,
  add column if not exists registered_count int  not null default 0,
  add column if not exists created_at       timestamptz not null default now();
do $$
begin
  alter table public.events add constraint events_numbers_check
    check (price >= 0 and seats between 1 and 100000 and char_length(coalesce(title, '')) <= 200) not valid;
exception when duplicate_object then null; end $$;
create index if not exists events_club_idx on public.events (club_id, starts_at);
create index if not exists events_starts_idx on public.events (starts_at);

create or replace function public.events_protect_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and pg_trigger_depth() = 1 then
    new.registered_count := case when tg_op = 'INSERT' then 0 else old.registered_count end;
  end if;
  return new;
end;
$$;
drop trigger if exists events_protect_count on public.events;
create trigger events_protect_count before insert or update on public.events
  for each row execute function public.events_protect_count();

create table if not exists public.event_registrations (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid not null references public.events (id) on delete cascade,
  club_id    uuid not null references public.clubs (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 120),
  phone      text not null check (phone ~ '^[0-9]{8}$'),
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);
create index if not exists event_registrations_club_idx on public.event_registrations (club_id);
create index if not exists event_registrations_user_idx on public.event_registrations (user_id);

create or replace function public.event_registrations_count()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_event uuid := coalesce(new.event_id, old.event_id);
begin
  update public.events e set registered_count =
    (select count(*) from public.event_registrations r where r.event_id = v_event)
   where e.id = v_event;
  return null;
end;
$$;
drop trigger if exists event_registrations_count on public.event_registrations;
create trigger event_registrations_count after insert or delete on public.event_registrations
  for each row execute function public.event_registrations_count();

-- ---------------------------------------------------------------------------------------------------
-- 11. Reviews written by club members (replaces the made-up testimonials).
-- ---------------------------------------------------------------------------------------------------
create table if not exists public.club_reviews (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  rating      int  not null check (rating between 1 and 5),
  title       text not null check (char_length(title) between 1 and 120),
  body        text not null check (char_length(body) between 1 and 2000),
  author_name text not null default '' check (char_length(author_name) <= 120),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (club_id, user_id)
);
create index if not exists club_reviews_club_idx on public.club_reviews (club_id, created_at desc);

-- ---------------------------------------------------------------------------------------------------
-- 12. Functions the app calls (RPC).
-- ---------------------------------------------------------------------------------------------------

-- Signed-in student submits a club's анкет. Checks: club active, form open, deadline, not already a
-- member / applied, required answers, choice answers are real options, lengths and formats.
create or replace function public.submit_club_application(p_club uuid, p_answers jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := auth.uid();
  v_pub    boolean;
  v_form   public.recruit_forms;
  v_q      jsonb;
  v_val    jsonb;
  v_text   text;
  v_type   text;
  v_req    boolean;
  v_opts   jsonb;
  v_out    jsonb := '[]'::jsonb;
  v_name   text := '';
  v_school text := '';
  v_year   text := '';
  v_id     uuid;
begin
  if v_uid is null then raise exception 'not_signed_in'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then raise exception 'invalid_answer'; end if;

  select is_published into v_pub from public.clubs where id = p_club;
  if not found then raise exception 'not_found'; end if;
  if not coalesce(v_pub, false) then raise exception 'club_inactive'; end if;

  select * into v_form from public.recruit_forms where club_id = p_club;
  if not found or not v_form.open then raise exception 'form_closed'; end if;
  if v_form.deadline is not null and v_form.deadline < (now() at time zone 'Asia/Ulaanbaatar')::date then
    raise exception 'deadline_passed';
  end if;

  if exists (select 1 from public.club_roster where club_id = p_club and user_id = v_uid and status <> 'left') then
    raise exception 'already_member';
  end if;
  if exists (select 1 from public.club_applications where club_id = p_club and user_id = v_uid and state in ('pending', 'ok')) then
    raise exception 'already_applied';
  end if;
  if (select count(*) from public.club_applications where user_id = v_uid and submitted_at > now() - interval '1 day') >= 20 then
    raise exception 'too_many';
  end if;

  for v_q in select q from jsonb_array_elements(v_form.questions) q loop
    -- the same questions the public form shows
    continue when coalesce((v_q ->> 'hidden')::boolean, false);
    continue when coalesce(btrim(v_q ->> 'label'), '') = '';
    v_type := v_q ->> 'type';
    v_req  := coalesce((v_q ->> 'required')::boolean, false);
    v_opts := coalesce((
      select jsonb_agg(o) from jsonb_array_elements(case when jsonb_typeof(v_q -> 'options') = 'array' then v_q -> 'options' else '[]'::jsonb end) o
       where jsonb_typeof(o) = 'string' and btrim(o #>> '{}') <> ''
    ), '[]'::jsonb);
    continue when v_type in ('select', 'radio', 'checkbox') and jsonb_array_length(v_opts) = 0;

    v_val := p_answers -> (v_q ->> 'id');
    if v_type = 'checkbox' then
      if v_val is null or jsonb_typeof(v_val) = 'null' then v_val := '[]'::jsonb; end if;
      if jsonb_typeof(v_val) <> 'array' or jsonb_array_length(v_val) > 50 then raise exception 'invalid_answer'; end if;
      if exists (select 1 from jsonb_array_elements(v_val) x where not (v_opts @> jsonb_build_array(x))) then
        raise exception 'invalid_answer';
      end if;
      if v_req and jsonb_array_length(v_val) = 0 then raise exception 'missing_answer'; end if;
    else
      if v_val is null or jsonb_typeof(v_val) = 'null' then v_val := to_jsonb(''::text); end if;
      if jsonb_typeof(v_val) <> 'string' then raise exception 'invalid_answer'; end if;
      v_text := btrim(v_val #>> '{}');
      if char_length(v_text) > 5000 then raise exception 'invalid_answer'; end if;
      if v_req and v_text = '' then raise exception 'missing_answer'; end if;
      if v_text <> '' then
        if v_type in ('select', 'radio') and not (v_opts @> jsonb_build_array(v_text)) then raise exception 'invalid_answer'; end if;
        if v_type = 'phone'  and v_text !~ '^[0-9]{8}$' then raise exception 'invalid_answer'; end if;
        if v_type = 'email'  and v_text !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'invalid_answer'; end if;
        if v_type = 'number' and v_text !~ '^-?[0-9]+([.,][0-9]+)?$' then raise exception 'invalid_answer'; end if;
        if v_type = 'date'   and v_text !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception 'invalid_answer'; end if;
      end if;
      v_val := to_jsonb(v_text);
      case v_q ->> 'core'
        when 'name'   then v_name := v_text;
        when 'school' then v_school := v_text;
        when 'year'   then v_year := v_text;
        else null;
      end case;
    end if;

    v_out := v_out || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
      'qid', v_q ->> 'id', 'core', v_q ->> 'core', 'label', btrim(v_q ->> 'label'), 'value', v_val)));
  end loop;

  insert into public.club_applications (club_id, user_id, email, name, school, answers)
  values (
    p_club, v_uid, coalesce(auth.jwt() ->> 'email', ''),
    left(coalesce(nullif(v_name, ''), 'Нэргүй'), 120),
    left(concat_ws(' · ', nullif(v_school, ''), nullif(v_year, '')), 120),
    v_out
  )
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.withdraw_club_application(p_application uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.club_applications set state = 'withdrawn'
   where id = p_application and user_id = auth.uid() and state = 'pending';
  if not found then raise exception 'not_found'; end if;
end;
$$;

-- Accept an application: creates (or revives) the roster row and links it. Returns the member id.
create or replace function public.approve_club_application(p_application uuid, p_member uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_app    public.club_applications;
  v_ans    jsonb;
  v_member uuid;
  v_role   text;
  v_today  date := (now() at time zone 'Asia/Ulaanbaatar')::date;
begin
  select * into v_app from public.club_applications where id = p_application for update;
  if not found or v_app.state = 'withdrawn' then raise exception 'not_found'; end if;
  if not public.has_club_permission(v_app.club_id, 'members.manage') then raise exception 'not_allowed'; end if;
  if v_app.state = 'ok' and v_app.member_id is not null then return v_app.member_id; end if;

  select case
           when 'Гишүүн' = any (roles) then 'Гишүүн'
           when cardinality(roles) > 0 then roles[cardinality(roles)]
         end
    into v_role from public.club_settings where club_id = v_app.club_id;
  v_role := coalesce(v_role, 'Гишүүн');

  -- {"studentId": "...", "phone": "...", ...} from the answers that belong to core questions
  select coalesce(jsonb_object_agg(a ->> 'core', a -> 'value' #>> '{}'), '{}'::jsonb) into v_ans
    from jsonb_array_elements(v_app.answers) a where a ? 'core';

  select id into v_member from public.club_roster where club_id = v_app.club_id and user_id = v_app.user_id;
  if v_member is not null then
    -- a returning member: revive the old row (keeps attendance history)
    update public.club_roster set status = 'probation', leave_term = '', joined_at = v_today
     where id = v_member;
  else
    v_member := p_member;
    insert into public.club_roster (id, club_id, user_id, name, student_id, school, year, role, status, phone, email, joined_at)
    values (
      v_member, v_app.club_id, v_app.user_id, left(v_app.name, 120),
      left(coalesce(v_ans ->> 'studentId', ''), 40),
      left(coalesce(nullif(v_ans ->> 'school', ''), split_part(v_app.school, ' · ', 1)), 60),
      left(coalesce(v_ans ->> 'year', ''), 40),
      v_role, 'probation',
      left(coalesce(v_ans ->> 'phone', ''), 30),
      left(coalesce(nullif(v_ans ->> 'email', ''), v_app.email), 200),
      v_today
    );
  end if;

  update public.club_applications
     set state = 'ok', member_id = v_member, decided_at = now(), decided_by = auth.uid()
   where id = p_application;
  return v_member;
end;
$$;

-- Reject, or put back to pending. Leaving "ok" removes the member it created
-- (or marks them "left" if they already have attendance history).
create or replace function public.set_club_application_state(p_application uuid, p_state text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_app public.club_applications;
begin
  if p_state not in ('pending', 'no') then raise exception 'invalid_state'; end if;
  select * into v_app from public.club_applications where id = p_application for update;
  if not found or v_app.state = 'withdrawn' then raise exception 'not_found'; end if;
  if not public.has_club_permission(v_app.club_id, 'members.manage') then raise exception 'not_allowed'; end if;

  update public.club_applications
     set state = p_state, member_id = null,
         decided_at = case when p_state = 'pending' then null else now() end,
         decided_by = case when p_state = 'pending' then null else auth.uid() end
   where id = p_application;

  if v_app.state = 'ok' and v_app.member_id is not null then
    if exists (select 1 from public.club_attendance where roster_id = v_app.member_id) then
      update public.club_roster set status = 'left' where id = v_app.member_id;
    else
      delete from public.club_roster where id = v_app.member_id;
    end if;
  end if;
end;
$$;

create or replace function public.my_club_applications()
returns table (id uuid, club_id uuid, club_slug text, club_name text, club_logo text, state text, submitted_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.id, a.club_id, c.slug, coalesce(c.name, c.slug), nullif(c.profile_picture, ''), a.state, a.submitted_at
    from public.club_applications a
    join public.clubs c on c.id = a.club_id
   where a.user_id = (select auth.uid())
   order by a.submitted_at desc;
$$;

create or replace function public.my_club_memberships()
returns table (club_id uuid, status text, role text)
language sql stable security definer set search_path = '' as $$
  select r.club_id, r.status, r.role from public.club_roster r where r.user_id = (select auth.uid());
$$;

-- Signed-in user registers for an event. The row lock on the event prevents overbooking.
create or replace function public.register_for_event(p_event uuid, p_name text, p_phone text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := auth.uid();
  v_event public.events;
  v_id    uuid;
begin
  if v_uid is null then raise exception 'not_signed_in'; end if;
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 120 then raise exception 'invalid_answer'; end if;
  if coalesce(p_phone, '') !~ '^[0-9]{8}$' then raise exception 'invalid_answer'; end if;

  select * into v_event from public.events where id = p_event for update;
  if not found or v_event.starts_at is null or v_event.status is distinct from 'published' then raise exception 'not_found'; end if;
  if not exists (select 1 from public.clubs where id = v_event.club_id and is_published) then raise exception 'not_found'; end if;
  if v_event.starts_at < now() then raise exception 'event_started'; end if;
  if exists (select 1 from public.event_registrations where event_id = p_event and user_id = v_uid) then
    raise exception 'already_registered';
  end if;
  if v_event.registered_count >= v_event.seats then raise exception 'event_full'; end if;

  insert into public.event_registrations (event_id, club_id, user_id, name, phone)
  values (p_event, v_event.club_id, v_uid, btrim(p_name), p_phone)
  returning id into v_id;
  return v_id;
end;
$$;

-- Members (roster rows linked to the account) write one review per club.
create or replace function public.save_club_review(p_club uuid, p_rating int, p_title text, p_body text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid  uuid := auth.uid();
  v_name text;
  v_id   uuid;
begin
  if v_uid is null then raise exception 'not_signed_in'; end if;
  select name into v_name from public.club_roster where club_id = p_club and user_id = v_uid and status <> 'left';
  if not found then raise exception 'not_member'; end if;
  insert into public.club_reviews (club_id, user_id, rating, title, body, author_name)
  values (p_club, v_uid, p_rating, btrim(p_title), btrim(p_body), left(v_name, 120))
  on conflict (club_id, user_id) do update
     set rating = excluded.rating, title = excluded.title, body = excluded.body,
         author_name = excluded.author_name, updated_at = now()
  returning id into v_id;
  return v_id;
end;
$$;

-- Super admin: replace the category and school lists (order = position).
create or replace function public.admin_save_lookups(p_categories text[], p_schools text[])
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_super_admin() then raise exception 'not_allowed'; end if;
  if cardinality(p_categories) = 0 or cardinality(p_schools) = 0 then raise exception 'empty_list'; end if;
  delete from public.club_categories where name <> all (p_categories);
  insert into public.club_categories (name, position)
  select v, i from unnest(p_categories) with ordinality as t(v, i)
  on conflict (name) do update set position = excluded.position;
  delete from public.club_schools where code <> all (p_schools);
  insert into public.club_schools (code, position)
  select v, i from unnest(p_schools) with ordinality as t(v, i)
  on conflict (code) do update set position = excluded.position;
end;
$$;

-- Super admin: delete a club with everything in it. The older tables (club_members, events, forms…)
-- reference clubs without ON DELETE CASCADE, so they are cleared first; the new tables cascade.
create or replace function public.admin_delete_club(p_club uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_super_admin() then raise exception 'not_allowed'; end if;
  if to_regclass('public.forms') is not null then
    if to_regclass('public.form_submissions') is not null then
      execute 'delete from public.form_submissions where form_id in (select id from public.forms where club_id = $1 or event_id in (select id from public.events where club_id = $1))' using p_club;
    end if;
    if to_regclass('public.form_fields') is not null then
      execute 'delete from public.form_fields where form_id in (select id from public.forms where club_id = $1 or event_id in (select id from public.events where club_id = $1))' using p_club;
    end if;
    execute 'delete from public.forms where club_id = $1 or event_id in (select id from public.events where club_id = $1)' using p_club;
  end if;
  delete from public.events where club_id = p_club;
  delete from public.club_members where club_id = p_club;
  delete from public.clubs where id = p_club;
  if not found then raise exception 'not_found'; end if;
end;
$$;

-- Super admin: who runs a club.
create or replace function public.admin_list_club_staff(p_club uuid)
returns table (user_id uuid, email text, full_name text, role text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_super_admin() then raise exception 'not_allowed'; end if;
  return query
    select m.user_id, u.email::text, (u.raw_user_meta_data ->> 'full_name')::text, m.role::text
      from public.club_members m
      join auth.users u on u.id = m.user_id
     where m.club_id = p_club
     order by m.role::text, u.email;
end;
$$;

-- Super admin: give an existing account a club role ('admin' | 'editor' | 'viewer'), or remove it ('none').
create or replace function public.admin_set_club_staff(p_club uuid, p_email text, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
  v_type text;
begin
  if not public.is_super_admin() then raise exception 'not_allowed'; end if;
  if p_role not in ('admin', 'editor', 'viewer', 'none') then raise exception 'invalid_role'; end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
  if not found then raise exception 'user_not_found'; end if;

  delete from public.club_members where club_id = p_club and user_id = v_user;
  if p_role <> 'none' then
    -- club_members.role may be an enum: cast to whatever type the column has
    select format_type(atttypid, atttypmod) into v_type
      from pg_attribute where attrelid = 'public.club_members'::regclass and attname = 'role';
    execute format('insert into public.club_members (club_id, user_id, role) values ($1, $2, $3::%s)', v_type)
      using p_club, v_user, p_role;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------------------------------
-- 13. Row Level Security.
-- ---------------------------------------------------------------------------------------------------
alter table public.clubs               enable row level security;
alter table public.club_categories     enable row level security;
alter table public.club_schools        enable row level security;
alter table public.club_settings       enable row level security;
alter table public.recruit_forms       enable row level security;
alter table public.club_applications   enable row level security;
alter table public.club_roster         enable row level security;
alter table public.club_meetings       enable row level security;
alter table public.club_attendance     enable row level security;
alter table public.club_posts          enable row level security;
alter table public.events              enable row level security;
alter table public.event_registrations enable row level security;
alter table public.club_reviews        enable row level security;

-- clubs: reading and updating stay with the project's existing policies (published clubs for everyone,
-- club.access / club.update for the club's people). Only the super admin creates and deletes clubs.
drop policy if exists clubs_insert on public.clubs;
create policy clubs_insert on public.clubs for insert to authenticated with check (public.is_super_admin());
drop policy if exists clubs_delete on public.clubs;
create policy clubs_delete on public.clubs for delete to authenticated using (public.is_super_admin());

-- lookups
drop policy if exists club_categories_read on public.club_categories;
create policy club_categories_read on public.club_categories for select to anon, authenticated using (true);
drop policy if exists club_categories_write on public.club_categories;
create policy club_categories_write on public.club_categories for all to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());
drop policy if exists club_schools_read on public.club_schools;
create policy club_schools_read on public.club_schools for select to anon, authenticated using (true);
drop policy if exists club_schools_write on public.club_schools;
create policy club_schools_write on public.club_schools for all to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());

-- settings: dashboard reads, members.manage writes
drop policy if exists club_settings_read on public.club_settings;
create policy club_settings_read on public.club_settings for select to authenticated
  using (public.has_club_permission(club_id, 'club.access'));
drop policy if exists club_settings_write on public.club_settings;
create policy club_settings_write on public.club_settings for all to authenticated
  using (public.has_club_permission(club_id, 'members.manage'))
  with check (public.has_club_permission(club_id, 'members.manage'));

-- recruitment form: public (applicants must see it), forms.manage edits
drop policy if exists recruit_forms_read on public.recruit_forms;
create policy recruit_forms_read on public.recruit_forms for select to anon, authenticated using (true);
drop policy if exists recruit_forms_insert on public.recruit_forms;
create policy recruit_forms_insert on public.recruit_forms for insert to authenticated
  with check (public.has_club_permission(club_id, 'forms.manage'));
drop policy if exists recruit_forms_update on public.recruit_forms;
create policy recruit_forms_update on public.recruit_forms for update to authenticated
  using (public.has_club_permission(club_id, 'forms.manage'))
  with check (public.has_club_permission(club_id, 'forms.manage'));

-- applications: reviewers read and add notes (guard trigger limits columns); no direct insert.
drop policy if exists club_applications_read on public.club_applications;
create policy club_applications_read on public.club_applications for select to authenticated
  using (public.has_club_permission(club_id, 'responses.read'));
drop policy if exists club_applications_update on public.club_applications;
create policy club_applications_update on public.club_applications for update to authenticated
  using (public.has_club_permission(club_id, 'responses.read'))
  with check (public.has_club_permission(club_id, 'responses.read'));
drop policy if exists club_applications_delete on public.club_applications;
create policy club_applications_delete on public.club_applications for delete to authenticated
  using (public.has_club_permission(club_id, 'members.manage'));

-- roster: personal data, dashboard only
drop policy if exists club_roster_read on public.club_roster;
create policy club_roster_read on public.club_roster for select to authenticated
  using (public.has_club_permission(club_id, 'club.access'));
drop policy if exists club_roster_write on public.club_roster;
create policy club_roster_write on public.club_roster for all to authenticated
  using (public.has_club_permission(club_id, 'members.manage'))
  with check (public.has_club_permission(club_id, 'members.manage'));

-- meetings and attendance
drop policy if exists club_meetings_read on public.club_meetings;
create policy club_meetings_read on public.club_meetings for select to authenticated
  using (public.has_club_permission(club_id, 'club.access'));
drop policy if exists club_meetings_write on public.club_meetings;
create policy club_meetings_write on public.club_meetings for all to authenticated
  using (public.has_club_permission(club_id, 'members.manage'))
  with check (public.has_club_permission(club_id, 'members.manage'));
drop policy if exists club_attendance_read on public.club_attendance;
create policy club_attendance_read on public.club_attendance for select to authenticated
  using (public.has_club_permission(club_id, 'club.access'));
drop policy if exists club_attendance_write on public.club_attendance;
create policy club_attendance_write on public.club_attendance for all to authenticated
  using (public.has_club_permission(club_id, 'members.manage'))
  with check (public.has_club_permission(club_id, 'members.manage'));

-- posts: public; content.publish writes; content.delete deletes
drop policy if exists club_posts_read on public.club_posts;
create policy club_posts_read on public.club_posts for select to anon, authenticated using (true);
drop policy if exists club_posts_insert on public.club_posts;
create policy club_posts_insert on public.club_posts for insert to authenticated
  with check (public.has_club_permission(club_id, 'content.publish'));
drop policy if exists club_posts_update on public.club_posts;
create policy club_posts_update on public.club_posts for update to authenticated
  using (public.has_club_permission(club_id, 'content.publish'))
  with check (public.has_club_permission(club_id, 'content.publish'));
drop policy if exists club_posts_delete on public.club_posts;
create policy club_posts_delete on public.club_posts for delete to authenticated
  using (public.has_club_permission(club_id, 'content.delete'));

-- events: same rules as posts
-- Public read stays with the existing events_public_select (published event of a published club);
-- the club's own people also see the rest in their dashboard.
drop policy if exists events_read on public.events;
create policy events_read on public.events for select to authenticated
  using (public.has_club_permission(club_id, 'club.access'));
drop policy if exists events_insert on public.events;
create policy events_insert on public.events for insert to authenticated
  with check (public.has_club_permission(club_id, 'content.publish'));
drop policy if exists events_update on public.events;
create policy events_update on public.events for update to authenticated
  using (public.has_club_permission(club_id, 'content.publish'))
  with check (public.has_club_permission(club_id, 'content.publish'));
drop policy if exists events_delete on public.events;
create policy events_delete on public.events for delete to authenticated
  using (public.has_club_permission(club_id, 'content.delete'));

-- registrations: own rows, or the club's dashboard; insert only via register_for_event()
drop policy if exists event_registrations_read on public.event_registrations;
create policy event_registrations_read on public.event_registrations for select to authenticated
  using (user_id = (select auth.uid()) or public.has_club_permission(club_id, 'club.access'));
drop policy if exists event_registrations_delete on public.event_registrations;
create policy event_registrations_delete on public.event_registrations for delete to authenticated
  using (user_id = (select auth.uid()) or public.has_club_permission(club_id, 'content.delete'));

-- reviews: public; author or moderator deletes; write via save_club_review()
drop policy if exists club_reviews_read on public.club_reviews;
create policy club_reviews_read on public.club_reviews for select to anon, authenticated using (true);
drop policy if exists club_reviews_delete on public.club_reviews;
create policy club_reviews_delete on public.club_reviews for delete to authenticated
  using (user_id = (select auth.uid()) or public.has_club_permission(club_id, 'content.delete'));

-- ---------------------------------------------------------------------------------------------------
-- 14. Grants. anon gets read access to public tables only; everything else needs a session.
-- ---------------------------------------------------------------------------------------------------
revoke all on public.club_settings, public.club_applications, public.club_roster, public.club_meetings,
              public.club_attendance, public.event_registrations from anon;
revoke insert, update, delete, truncate on public.club_categories, public.club_schools, public.recruit_forms,
              public.club_posts, public.club_reviews from anon;
grant select on public.clubs, public.club_categories, public.club_schools, public.recruit_forms,
               public.club_posts, public.events, public.club_reviews to anon, authenticated;
grant select, insert, update, delete on public.club_settings, public.recruit_forms, public.club_applications,
               public.club_roster, public.club_meetings, public.club_attendance, public.club_posts,
               public.events, public.event_registrations, public.club_reviews, public.club_categories,
               public.club_schools to authenticated;

revoke execute on function
  public.submit_club_application(uuid, jsonb), public.withdraw_club_application(uuid),
  public.approve_club_application(uuid, uuid), public.set_club_application_state(uuid, text),
  public.my_club_applications(), public.my_club_memberships(),
  public.register_for_event(uuid, text, text), public.save_club_review(uuid, int, text, text),
  public.admin_save_lookups(text[], text[]), public.admin_list_club_staff(uuid),
  public.admin_set_club_staff(uuid, text, text), public.admin_delete_club(uuid)
  from public, anon;
grant execute on function
  public.submit_club_application(uuid, jsonb), public.withdraw_club_application(uuid),
  public.approve_club_application(uuid, uuid), public.set_club_application_state(uuid, text),
  public.my_club_applications(), public.my_club_memberships(),
  public.register_for_event(uuid, text, text), public.save_club_review(uuid, int, text, text),
  public.admin_save_lookups(text[], text[]), public.admin_list_club_staff(uuid),
  public.admin_set_club_staff(uuid, text, text), public.admin_delete_club(uuid)
  to authenticated;
-- policy helpers are evaluated for anonymous visitors too (they answer false)
grant execute on function public.is_super_admin(), public.has_club_permission(uuid, text),
  public.club_media_can_write(text) to anon, authenticated;

-- ---------------------------------------------------------------------------------------------------
-- 15. Storage: public bucket for logos, covers, post and event images (WebP, made in the browser).
-- ---------------------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('club-media', 'club-media', true, 524288, array['image/webp'])
on conflict (id) do nothing;

-- Files are served by public URL; SELECT here is only needed to delete (remove() looks the file up).
drop policy if exists club_media_read on storage.objects;
create policy club_media_read on storage.objects for select to authenticated
  using (bucket_id = 'club-media' and public.club_media_can_write(name));
drop policy if exists club_media_insert on storage.objects;
create policy club_media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'club-media' and public.club_media_can_write(name));
drop policy if exists club_media_delete on storage.objects;
create policy club_media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'club-media' and public.club_media_can_write(name));

-- ---------------------------------------------------------------------------------------------------
-- 16. Recount cached numbers once (safe to repeat).
-- ---------------------------------------------------------------------------------------------------
update public.clubs c set member_count =
  (select count(*) from public.club_roster r where r.club_id = c.id and r.status <> 'left');
update public.events e set registered_count =
  (select count(*) from public.event_registrations r where r.event_id = e.id);

commit;
