# NUM Clubs

Website for NUM (National University of Mongolia) student clubs: browse clubs, view events, apply to join a club, and sign in to a member or admin dashboard.

Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **TypeScript** and **GSAP**. This is the same stack as [hackum-landing](https://github.com/hackumclub/hackum-landing).

## Requirements

- **Node.js 20.9 or newer** (22 LTS recommended). Check with `node -v`.
- **npm**, which comes with Node.js.
- An internet connection for the first install and for builds, because fonts are downloaded from Google Fonts.

## Run it locally

```bash
# 1. Clone the repo
git clone https://github.com/hackumclub/num-clubs.git
cd num-clubs

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The page reloads automatically when you save a file.

To use a different port, run `npm run dev -- -p 4000`.

## Scripts

| Command         | What it does                                          |
| --------------- | ----------------------------------------------------- |
| `npm run dev`   | Starts the development server with hot reload         |
| `npm run build` | Builds the production version into `.next/`           |
| `npm run start` | Serves the production build (run `build` first)       |
| `npm run lint`  | Checks the code with ESLint                           |

To test the production version locally:

```bash
npm run build
npm run start
```

## Supabase

Copy `.env.example` to `.env` (or `.env.local`) and fill in your project URL and publishable key.
Before the first run, apply the database migration — see [`supabase/README.md`](supabase/README.md).

For Vercel, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the project's Production or Preview environment before deploying. A legacy anon key in `NEXT_PUBLIC_SUPABASE_ANON_KEY` also works. Use only public keys in these fields. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin for sign-up confirmation links. Redeploy after changing these values because Next.js embeds public variables at build time.

## Project structure

```
src/
  app/
    (site)/          Public pages: home, clubs, club page, анкет (apply), events, sign-in, sign-up, profile
    admin/           Super admin: clubs, who runs them, category / school lists
    club-admin/      Club dashboard (page editor, posts, events, form builder, requests, members, attendance)
    layout.tsx       Root layout (fonts, auth provider)
  components/
    club-admin/      Dashboard tabs; store.tsx keeps the open club and saves edits to Supabase
    club/            Public club page and event page
  lib/
    clubs/queries.ts Server reads (run as the signed-in user, so RLS applies)
    clubs/mappers.ts Database rows <-> UI types
    actions/         Server actions: club-admin.ts (dashboard), club-public.ts (apply, register,
                     review), site-admin.ts (super admin), club-logo.ts, auth.ts
    validations/     zod schemas for every action
    club-defaults.ts Starting form, roles and question bank for a new club
    club-ops.ts      Labels, attendance maths, CSV export
    dates.ts         Ulaanbaatar-time formatting
  types/club.ts      Shapes the UI works with
supabase/
  migrations/        SQL to run in the Supabase SQL editor
  tests/             SQL tests for the migration (local Postgres only)
docs/                Sign-up setup, pre-launch checklist
public/assets/       Images and icons
```

## Notes

- **Animations** use GSAP. Import it from `@/motion/gsap`, not from `gsap` directly, so plugins are only registered once. Use the timings in `@/motion/config` to keep motion consistent.
- **All data is in Supabase.** Pages read it on the server as the visitor (Row Level Security decides what they see). Dashboard edits are optimistic: they show at once and are saved through server actions, which re-check permissions; typing is saved after a short pause.
- **Applying to a club needs an account.** The анкет is checked again in the database (`submit_club_application`): form open, deadline, required answers, real options, one open application per person.
- **Images** are compressed to WebP in the browser and uploaded to the `club-media` bucket; the database stores the path.
- **Don't commit build output.** `.next/`, `node_modules/` and `dist/` are listed in `.gitignore`.
- If `npm run build` fails with **"Failed to fetch … from Google Fonts"**, the machine can't reach `fonts.googleapis.com`. Check your internet connection, VPN or proxy.
