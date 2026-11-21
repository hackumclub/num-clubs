import Link from "next/link";
import { roleLabel } from "@/lib/data";
import type { User } from "@/lib/auth/profile-user";

/** Blue banner at the top of the profile: avatar, name, role and the role's main actions. */
export default function ProfileHero({ user, subtitle, chips, actions }: {
  user: User; subtitle: string; chips: string[]; actions: { href: string; label: string }[];
}) {
  return (
    <section className="px-2 pt-2 md:px-4 md:pt-4">
      <div className="page-hero rounded-[28px] px-6 py-10 md:rounded-[40px] md:px-12 md:py-14">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-5 md:gap-7">
            <span aria-hidden="true" className="grid size-24 shrink-0 place-items-center rounded-full border-4 border-white/25 bg-white/10 text-4xl font-black md:size-32 md:text-5xl">
              {user.name.trim()[0]?.toUpperCase() ?? "?"}
            </span>
            <div className="min-w-0">
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] backdrop-blur">
                {roleLabel[user.role]}
              </span>
              <h1 className="mt-3 truncate text-[clamp(2.2rem,5vw,3.75rem)] font-black leading-none tracking-[-0.06em]">{user.name}</h1>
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
                {a.label} {i === 0 && <span aria-hidden="true">↗</span>}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
