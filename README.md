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

## Project structure

```
src/
  app/
    (site)/          Public pages: home, clubs, events, sign-in, sign-up, profile
    admin/           Admin dashboard
    club-admin/      Club admin dashboard
    layout.tsx       Root layout (fonts, auth provider)
    globals.css      Tailwind import, theme colors and global styles
  components/        Shared UI (Header, Footer, ClubCard, EventCard, ...)
    motion/          GSAP animation wrappers (HeroMotion)
    club-admin/      Club president dashboard tabs (page editor, posts, events, form builder,
                     requests, members, attendance)
  motion/            GSAP setup (gsap.ts) and shared timings and easings (config.ts)
  lib/
    data.ts          Club and event data
    auth.tsx         Demo sign-in, stored in the browser's localStorage
    club-seed.ts     Starting data for each club (default form, members, meetings, posts)
    club-ops.ts      Helpers for club data (labels, dates, attendance, approving requests, CSV)
  stores/
    club.store.ts    Everything a club president edits, saved in the browser's localStorage
public/assets/       Images and icons
```

## Notes

- **Animations** use GSAP. Import it from `@/motion/gsap`, not from `gsap` directly, so plugins are only registered once. Use the timings in `@/motion/config` to keep motion consistent.
- **Sign-in is a demo.** There is no backend yet; the user is saved in `localStorage`.
- **Club data is a demo store.** What a club president edits in `/club-admin` (cover photo, texts, posts and notices, events, the recruitment form, join requests, member statuses, attendance) is saved in the browser's `localStorage` through `src/stores/club.store.ts`, so it is not shared between devices yet. Every change goes through the store's `update` function, which is the one place to swap for Supabase server actions. The signed-in president manages the club in `presidentClubId` (`src/lib/data.ts`).
- **Don't commit build output.** `.next/`, `node_modules/` and `dist/` are listed in `.gitignore`.
- If `npm run build` fails with **"Failed to fetch … from Google Fonts"**, the machine can't reach `fonts.googleapis.com`. Check your internet connection, VPN or proxy.

## Supabase sign-up

Бүртгэл болон имэйл баталгаажуулах тохиргоо: [docs/signup.md](docs/signup.md).
