import Link from "next/link";
import { getDict } from "@/i18n/server";
import { Logo } from "./Header";

const ICONS: Record<string, React.ReactNode> = {
  X: <path d="M4 4l16 16M20 4 4 20" />,
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></>,
  YouTube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9.5 5 2.5-5 2.5v-5Z" fill="currentColor" /></>,
  LinkedIn: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
};
const socials = ["X", "Instagram", "YouTube", "LinkedIn"];

/** Footer: headline + socials on the left, link columns on the right, on a plain white ground. */
export default async function Footer() {
  const t = await getDict();
  const platform: [string, string][] = [
    [t.nav.clubs, "/clubs"],
    [t.nav.events, "/events"],
    [t.nav.signIn, "/sign-in"],
    [t.nav.signUp, "/sign-up"],
  ];
  return (
    <footer className="mt-20 border-t border-line bg-white md:mt-24">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr] md:gap-12 md:py-16">
        <div>
          <p className="max-w-[18ch] font-display text-[clamp(26px,3.4vw,40px)] font-black leading-[1.1]">{t.footer.headline}</p>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-mute">{t.footer.about}</p>
          <ul className="mt-6 flex gap-2">
            {socials.map((label) => (
              <li key={label}>
                <a
                  href="#"
                  aria-label={label}
                  className="grid size-10 place-items-center rounded-full bg-white text-ink ring-1 ring-line transition hover:bg-brand hover:text-white hover:ring-brand dark:hover:text-black"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">{ICONS[label]}</svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <h2 className="mb-4 text-sm font-bold text-faint">{t.footer.platform}</h2>
            <ul className="space-y-2.5 text-[15px] font-semibold">
              {platform.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-mute">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-bold text-faint">{t.footer.featured}</h2>
            <ul className="space-y-2.5 text-[15px] font-semibold">
              <li><Link href="/clubs/hackum-club" className="hover:text-mute">Hackum</Link></li>
              <li>
                <a href="https://hackum-landing-chi.vercel.app/mn" target="_blank" rel="noopener noreferrer" className="hover:text-mute">
                  {t.footer.hackumSite} <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-6 text-sm text-mute sm:px-6">
        <Logo />
        <span>© 2026 Club · {t.footer.rights}</span>
      </div>
    </footer>
  );
}
