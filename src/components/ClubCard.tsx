"use client";
import Link from "next/link";
import type { Club } from "@/types/club";
import { useT } from "@/i18n/client";
import ClubLogo from "./ClubLogo";
import TiltCard from "./motion/TiltCard";

/** Club card: logo, name and tags on a lifted white card that tilts toward the pointer. */
export default function ClubCard({ club, note }: { club: Club; note?: string }) {
  const t = useT().card;
  return (
    <Link href={`/clubs/${club.slug}`} aria-label={club.name} className="group block h-full rounded-[22px]">
      <TiltCard className="h-full rounded-[22px]">
        <article className="relative flex h-full flex-col gap-4 overflow-hidden rounded-[22px] bg-card p-5 shadow-card transition-shadow duration-300 group-hover:shadow-[0_24px_50px_-18px_rgb(0_0_0/0.3)] sm:p-6">
          <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-[radial-gradient(circle,rgb(0_171_132/0.14),transparent_70%)] transition-transform duration-500 group-hover:scale-125" />
          <div className="relative flex items-start gap-3">
            <ClubLogo club={club} size={48} />
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-black leading-tight sm:text-xl">{club.name}</h3>
              <p className="mt-1 text-sm font-semibold text-mute">{[club.category, club.school].filter(Boolean).join(" · ")}</p>
            </div>
            {club.status === "pending" && <span className="pill pill-wait shrink-0">{t.unpublished}</span>}
          </div>
          {club.desc && <p className="relative line-clamp-3 text-sm leading-relaxed text-mute">{club.desc}</p>}
          <div className="relative mt-auto flex flex-wrap items-center gap-1.5">
            {club.tags.slice(0, 2).map((tag) => <span key={tag} className="chip">{tag}</span>)}
            <span className="ml-auto text-xs font-semibold text-faint">{note ?? t.members(club.members)}</span>
          </div>
          <div className="relative flex items-center justify-between border-t border-line pt-4 text-sm font-bold">
            <span>{t.details}</span>
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-brand-tint transition-transform duration-300 group-hover:-rotate-45">→</span>
          </div>
        </article>
      </TiltCard>
    </Link>
  );
}
