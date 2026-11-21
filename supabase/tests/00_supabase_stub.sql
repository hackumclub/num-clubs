-- Minimal Supabase look-alike: roles, auth schema, storage schema, and the tables the app already has.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
grant execute on function auth.uid(), auth.jwt() to anon, authenticated;

create schema storage;
grant usage on schema storage to anon, authenticated;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant all on storage.objects to anon, authenticated;
create function storage.foldername(name text) returns text[] language sql as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;

-- The project's tables, functions and policies as they were on 2026-11-21 (read from the live database).
create type public.club_role as enum ('admin', 'editor', 'viewer');
create type public.system_role as enum ('student', 'super_admin');
create table public.clubs (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  name text not null unique, slug text unique, description text, profile_picture text not null,
  email text, phone text, is_published boolean not null
);
create table public.club_members (
  club_id uuid not null references public.clubs, created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users,
  role public.club_role not null default 'viewer', primary key (club_id, user_id)
);
create table public.club_role_permissions (role public.club_role not null, permission_key text not null, primary key (role, permission_key));
create table public.user_roles (user_id uuid primary key references auth.users on delete cascade, role public.system_role not null default 'student', created_at timestamptz not null default now());
create table public.events (
  created_at timestamptz not null default now(), club_id uuid not null references public.clubs,
  title text, description text, location text, starts_at timestamptz, ends_at timestamptz, image_path json, status text,
  id uuid primary key default gen_random_uuid()
);
create table public.forms (id bigint generated always as identity primary key, created_at timestamptz not null default now(),
  club_id uuid references public.clubs, title text, description text, is_open boolean, closes_at timestamptz, event_id uuid references public.events);
create table public.form_fields (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  form_id bigint references public.forms, label text, field_type text, options jsonb, is_required boolean, sort_order text);
create table public.form_submissions (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  form_id bigint references public.forms, user_id uuid references auth.users, answers jsonb);
insert into storage.buckets values ('club-media', 'club-media', true, 524288, array['image/webp']);

create function public.has_club_permission(p_club_id uuid, p_permission text) returns boolean language sql stable set search_path to '' as $$
  select exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = 'super_admin')
      or exists (select 1 from public.club_members cm join public.club_role_permissions crp on crp.role = cm.role
                  where cm.club_id = p_club_id and cm.user_id = (select auth.uid()) and crp.permission_key = p_permission);
$$;
create function public.can_write_club_media(object_name text) returns boolean language plpgsql stable set search_path to '' as $$
declare folders text[] := storage.foldername(object_name); needed text;
begin
  if folders[1] is null or folders[1] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  needed := case folders[2] when 'logo' then 'club.update' when 'events' then 'content.create' end;
  if needed is null then return false; end if;
  return public.has_club_permission(folders[1]::uuid, needed);
end; $$;
create schema private;
grant usage on schema private to anon, authenticated;
create function private.can_manage_club(p_club uuid) returns boolean language sql stable security definer set search_path to '' as $$
  select public.has_club_permission(p_club, 'club.update');
$$;
grant execute on function private.can_manage_club(uuid) to anon, authenticated;

alter table public.clubs enable row level security;
alter table public.events enable row level security;
alter table public.club_members enable row level security;
alter table public.club_role_permissions enable row level security;
alter table public.user_roles enable row level security;
create policy clubs_public_select on public.clubs for select to anon, authenticated using (is_published = true);
create policy "clubs members select" on public.clubs for select to authenticated using (public.has_club_permission(id, 'club.access'));
create policy clubs_manager_select on public.clubs for select to authenticated using (private.can_manage_club(id));
create policy clubs_manager_update on public.clubs for update to authenticated using (private.can_manage_club(id)) with check (private.can_manage_club(id));
create policy "clubs editors update" on public.clubs for update to authenticated using (public.has_club_permission(id, 'club.update')) with check (public.has_club_permission(id, 'club.update'));
create policy events_public_select on public.events for select to anon, authenticated
  using (status = 'published' and exists (select 1 from public.clubs c where c.id = events.club_id and c.is_published = true));
create policy events_manager_all on public.events for all to authenticated using (private.can_manage_club(club_id)) with check (private.can_manage_club(club_id));
create policy members_select_own on public.club_members for select to authenticated using (user_id = (select auth.uid()));
create policy club_role_permissions_select_authenticated on public.club_role_permissions for select to authenticated using (true);
create policy user_roles_select_own on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "club-media select" on storage.objects for select to authenticated using (bucket_id = 'club-media' and public.can_write_club_media(name));
create policy "club-media insert" on storage.objects for insert to authenticated with check (bucket_id = 'club-media' and public.can_write_club_media(name));
create policy "club-media delete" on storage.objects for delete to authenticated using (bucket_id = 'club-media' and public.can_write_club_media(name));
grant select on public.clubs, public.events to anon;
grant select, insert, update, delete on public.clubs, public.events, public.club_members to authenticated;
grant select on public.club_role_permissions, public.user_roles to authenticated;

-- the live permission matrix
insert into public.club_role_permissions values
 ('admin','club.access'),('admin','club.update'),('admin','content.create'),('admin','content.delete'),('admin','content.publish'),
 ('admin','content.read_internal'),('admin','content.update_draft'),('admin','forms.manage'),('admin','members.manage'),('admin','responses.read'),
 ('editor','club.access'),('editor','content.create'),('editor','content.read_internal'),('editor','content.update_draft'),
 ('viewer','content.read_internal');
