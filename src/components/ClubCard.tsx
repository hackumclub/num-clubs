import Link from "next/link";
import type { Club } from "@/types/club";
import ClubLogo from "./ClubLogo";

export default function ClubCard({ club, note }: { club: Club; note?: string }) {
  return (
    <article className="card relative flex h-full flex-col gap-4 p-6">
      <div className="flex items-start gap-3">
        <ClubLogo club={club} size={48} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">
            <Link href={`/clubs/${club.slug}`} className="after:absolute after:inset-0 after:content-['']">{club.name}</Link>
          </h3>
          <p className="text-xs text-mute">{[club.category, club.school].filter(Boolean).join(" · ")}</p>
        </div>
        {club.status === "pending" && <span className="pill pill-wait shrink-0">Нийтлээгүй</span>}
      </div>
      {club.desc && <p className="line-clamp-3 text-sm leading-relaxed text-mute">{club.desc}</p>}
      <div className="flex gap-1">
        {club.tags.slice(0, 2).map((t) => <span key={t} className="chip">{t}</span>)}
        <span className="ml-auto self-center text-xs text-mute">{note ?? `${club.members} гишүүн`}</span>
      </div>
      <div className="relative z-10 mt-auto flex gap-2">
        <Link href={`/clubs/${club.slug}`} className="btn flex-1 !py-2 !text-sm">Дэлгэрэнгүй</Link>
      </div>
    </article>
  );
}
