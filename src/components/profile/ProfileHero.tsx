import Link from "next/link";
import { getDict } from "@/i18n/server";
import type { User } from "@/lib/auth/profile-user";

/** Blue banner at the top of the profile: avatar, name, role and the role's main actions. */
export default async function ProfileHero({ user, subtitle, chips, actions }: {
  user: User; subtitle: string; chips: string[]; actions: { href: string; label: string }[];
}) {
  const T = await getDict();
  return (
    <section className="px-2 pt-2 md:px-4">
      <div className="page-hero rounded-[32px] px-5 py-9 sm:px-8 md:rounded-[40px] md:px-12 md:py-12">
        <div aria-hidden className="hero-glow hero-glow-one" />
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-5 md:gap-7">
            <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-full border-4 border-white/30 bg-white/15 font-display text-4xl font-black shadow-[inset_0_1px_0_rgb(255_255_255/0.4)] md:size-28 md:text-5xl">
              {user.name.trim()[0]?.toUpperCase() ?? "?"}
            </span>
            <div className="min-w-0">
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold">
                {T.role[user.role]}
              </span>
              <h1 className="mt-3 truncate font-display text-[clamp(2.2rem,5vw,3.75rem)] font-black leading-none tracking-[-0.02em]">{user.name}</h1>
              <p className="mt-2 text-white/75">{subtitle}</p>
              {chips.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {chips.map((c) => (
                    <span key={c} className="rounded-full border border-white/20 px-3 py-1 text-sm text-white/85">{c}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {actions.map((a, i) => (
              <Link key={a.href} href={a.href} className={i === 0 ? "hero-button-primary" : "hero-button-secondary"}>
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
