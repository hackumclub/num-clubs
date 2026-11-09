"use client";
import Link from "next/link";
import { roleLabel } from "@/lib/data";
import { useClubView, useManagedClubId } from "@/hooks/use-club";
import type { User } from "@/lib/auth";

/** Blue banner at the top of the profile: avatar, name, role and the role's main actions. */
export default function ProfileHero({ user }: { user: User }) {
  const clubId = useManagedClubId();
  const club = useClubView(clubId);
  const details = {
    client: {
      subtitle: "Шинээр нэгдсэн гишүүн",
      chips: ["ИТС", "3-р курс", "Програм хангамж"],
      actions: [
        { href: "/clubs", label: "Клуб хайх" },
        { href: "/events", label: "Эвентүүд" },
      ],
    },
    "club-admin": {
      subtitle: `${club?.name}-ийн ерөнхийлөгч`,
      chips: [
        club?.school ?? "",
        `${club?.members} гишүүн`,
        `${club?.founded} оноос`,
      ],
      actions: [
        { href: "/club-admin", label: "Клубын самбар" },
        { href: `/clubs/${clubId}`, label: "Клубын хуудас" },
      ],
    },
    admin: {
      subtitle: "Системийн админ · бүх клубыг удирдана",
      chips: ["МУИС", "Бүх эрх"],
      actions: [
        { href: "/admin", label: "Админ самбар" },
        { href: "/clubs", label: "Клубүүд" },
      ],
    },
  }[user.role];

  return (
    <section className="px-2 pt-2 md:px-4 md:pt-4">
      <div className="page-hero rounded-[28px] px-6 py-10 md:rounded-[40px] md:px-12 md:py-14">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-5 md:gap-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/6d27f.png"
              alt=""
              className="size-24 shrink-0 rounded-full border-4 border-white/25 bg-white/10 object-cover md:size-32"
            />
            <div className="min-w-0">
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] backdrop-blur">
                {roleLabel[user.role]}
              </span>
              <h1 className="mt-3 truncate text-[clamp(2.2rem,5vw,3.75rem)] font-black leading-none tracking-[-0.06em]">
                {user.name}
              </h1>
              <p className="mt-2 text-white/75">{details.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {details.chips.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-white/20 px-3 py-1 text-sm text-white/85"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={details.actions[0].href}
              className="hero-button-primary"
            >
              {details.actions[0].label} <span aria-hidden="true">↗</span>
            </Link>
            <Link
              href={details.actions[1].href}
              className="hero-button-secondary"
            >
              {details.actions[1].label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
