# Pre-launch checklist

Everything the site shows now comes from Supabase, so most of this list is about the database,
accounts and content. Work top to bottom: **Must** blocks launch, **Should** is for the first weeks.

## 1. Database (Must)

- [x] Run `supabase/migrations/20261121000000_club_data.sql` in the Supabase SQL editor (done on 2026-11-21 for project `gmdfqptdnmhwsokdlbbt`). Run it again on any other environment (staging, a new project); it is safe to repeat.
- [ ] Optional: run `supabase/seed/old-static-content.sql` to copy the old texts into `hackum-club` and `chess-num-club`.
- [ ] Check the permission matrix in `club_role_permissions`. `admin` already has everything. Today `editor` has only `club.access`, `content.create`, `content.update_draft`, `content.read_internal`, so editors can open the dashboard but can't publish posts/events or read анкет; `viewer` has only `content.read_internal`, so viewers can't open the dashboard at all. Add `content.publish` / `responses.read` / `club.access` if that's not what you want.
- [ ] The older `forms`, `form_fields`, `form_submissions` tables are empty and unused (the анкет now lives in `recruit_forms` / `club_applications`). Agree with the team, then drop them.
- [ ] List every policy (`select tablename, policyname, cmd, roles, qual from pg_policies where schemaname in ('public','storage')`) and delete older, looser ones on `clubs`, `events` and `storage.objects` (for example an update policy with `using (true)`). Policies add up, so one loose policy opens the table.
- [ ] Run **Advisors → Security** and **Performance** in the dashboard and fix what they flag.
- [ ] Add yourself to `user_roles` as `super_admin`, open `/admin`, and give each club its president (**Клубууд → Удирдлага**, role «Админ»). The president must have signed up first.
- [ ] Every club has a `slug`, `name`, `category`, `school` and is `active` (new clubs start as `pending` and can't take анкет until approved). Delete test clubs.
- [ ] Plan: free projects pause after a week without traffic and have no daily backups. Use Pro for production and confirm backups (or PITR) are on.

## 2. Accounts and e-mail (Must)

- [ ] Authentication → URL Configuration: production Site URL and `https://<domain>/auth/confirm` in Redirect URLs (details in `docs/signup.md`).
- [ ] Set `NEXT_PUBLIC_SITE_URL=https://<domain>` in the hosting environment.
- [ ] Custom SMTP (the built-in mailer only sends a few e-mails per hour) and the confirm-email template from `docs/signup.md`.
- [ ] Turn on CAPTCHA for sign-up (Turnstile or hCaptcha) and leaked-password protection; set a minimum password length.
- [ ] Decide whether only `@num.edu.mn` addresses may sign up; if so, enforce it (Auth hook or a check in `signupAction`).

## 3. Privacy and content (Must)

- [ ] The анкет collects names, student codes and phone numbers. Add a short notice on the apply page (who sees it, how long it is kept) and a privacy policy page; link it from the footer.
- [ ] Decide how long rejected / withdrawn applications are kept and delete old ones on a schedule.
- [ ] Footer social icons point to `#`. Add the real links or remove them (`src/components/Footer.tsx`).
- [ ] Confirm you may use the NUM name and any university logos.
- [ ] Each president fills in their club page (cover, logo, description, requirements, socials), builds the анкет and opens it.
- [ ] Add a favicon and app icons (`src/app/icon.png`, `apple-icon.png`).

## 4. Deploy (Must)

- [ ] Hosting (e.g. Vercel) with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL`. Never commit `.env`; `.env.example` lists the names.
- [ ] Custom domain with HTTPS.
- [ ] `npm run lint`, `npx tsc --noEmit` and `npm run build` pass on the deploy machine (the build downloads Google Fonts).
- [ ] Commit and push the work; check the deploy preview before pointing the domain.

## 5. Smoke test on the live site (Must)

Use real phones as well as a laptop.

- [ ] **Student:** sign up → confirm e-mail → open a club → fill the анкет (name and student code are prefilled) → see «Хүлээгдэж буй» on the profile → register for an event → cancel it.
- [ ] **President:** `/club-admin` → open the анкет, add / reorder / hide questions, check the preview → see the student's анкет under «Элсэх хүсэлт», write a note, approve → the student appears in «Гишүүд» as «Туршилтын» → take attendance → publish a notice and an event with a picture → check the public page.
- [ ] **Student again:** the club page shows «Та энэ клубын гишүүн» and lets them leave a review; the profile lists the club.
- [ ] **Editor / viewer:** only the tabs their permissions allow are shown, and saving outside them fails.
- [ ] **Super admin:** create a club, assign its president, hide a club (it disappears from the public list), edit the category and school lists.
- [ ] Pull the network cable while typing in the dashboard: an error with «Дахин хадгалах» appears and nothing typed is lost.

## 6. First weeks (Should)

- [ ] Friendly error and not-found pages (`src/app/error.tsx`, `not-found.tsx`) and loading skeletons for club and event pages.
- [ ] Error monitoring (Sentry or the host's logs) and Supabase log alerts.
- [ ] E-mail the applicant when their анкет is approved or rejected (today they see it on their profile).
- [ ] CI on GitHub: lint, typecheck, build, and the SQL tests in `supabase/tests`.
- [ ] `sitemap.ts`, `robots.ts` and Open Graph images for club and event pages.
- [ ] Clean up storage: images of deleted clubs and images uploaded for drafts that were never saved stay in `club-media`.
- [ ] A way for students to report a review; moderators (`content.delete`) can already delete them.
- [ ] Self-host the fonts with `next/font/local`, so builds don't depend on Google.
- [ ] Accessibility pass (keyboard-only use of the dashboard, colour contrast of pills and buttons).
