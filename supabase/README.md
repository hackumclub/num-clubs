# Supabase

Everything the site shows and every dashboard edit lives here. Nothing is stored in the browser.

## Apply the database changes

1. Supabase Dashboard → **SQL Editor** → New query.
2. Paste `migrations/20261121000000_club_data.sql` and run it. It is one transaction and can be run
   again safely (it only creates what is missing; nothing is dropped).
3. Optional: run `seed/old-static-content.sql` to copy the old hardcoded descriptions into the
   `hackum-club` and `chess-num-club` rows.
   Run `seed/hackum-website.sql` to give `hackum-club` its website link
   (https://hackum-landing-chi.vercel.app/mn).
4. In **Table Editor → clubs**, check every club has `name`, `category`, `school` and a `slug`
   (the URL is `/clubs/<slug>`). New clubs can be created from `/admin`.

The migration reads permissions from the existing `user_roles`, `club_members` and
`club_role_permissions` tables:

| Permission        | Lets a club role…                                          |
| ----------------- | ---------------------------------------------------------- |
| `club.access`     | open `/club-admin` for that club, read roster / attendance |
| `club.update`     | edit the club page, logo and cover                         |
| `content.publish` | create / edit news, notices and events                    |
| `content.delete`  | delete news, notices, events and reviews                  |
| `forms.manage`    | edit and open / close the recruitment form (анкет)         |
| `responses.read`  | read submitted анкет and write internal notes             |
| `members.manage`  | approve / reject анкет, edit the roster and attendance     |

A `super_admin` in `user_roles` can do everything and manages clubs, club staff and the
category / school lists in `/admin`.

## What the migration adds

- `clubs`: page columns (`description`, `vision`, `tags`, `cover_path`, `theme`, `requirements`,
  `activities`, `socials`, `status`, `member_count`, …).
- `recruit_forms` (one per club), `club_applications` (submitted анкет),
  `club_roster` (the member list), `club_settings` (roles, leave terms, meeting kinds),
  `club_meetings` + `club_attendance`, `club_posts`, `events` (+ columns) and
  `event_registrations`, `club_reviews`, `club_categories`, `club_schools`.
- Functions called by the app: `submit_club_application`, `withdraw_club_application`,
  `approve_club_application`, `set_club_application_state`, `register_for_event`,
  `save_club_review`, `my_club_applications`, `my_club_memberships`, `admin_*`.
- Row Level Security on every table, and storage policies for the public `club-media` bucket.

## Tests

`tests/` runs the migration twice on a plain Postgres 15+ with a small Supabase look-alike and then
checks ~60 rules (who can read/write what, анкет validation, approvals, seat limits, storage paths):

```bash
createdb clubs_test
psql -d clubs_test -f supabase/tests/00_supabase_stub.sql
psql -d clubs_test -f supabase/migrations/20261121000000_club_data.sql
psql -d clubs_test -f supabase/migrations/20261121000000_club_data.sql   # idempotent
psql -d clubs_test -v ON_ERROR_STOP=1 -f supabase/tests/10_club_data.test.sql   # ends with "ALL TESTS PASSED"
```

Never run the test files against the real project: they insert fake users and clubs.
