"use client";
import Link from "next/link";
import { useState } from "react";
import { Club } from "@/lib/data";
import { useClubView } from "@/hooks/use-club";
import ClubLogo from "./ClubLogo";

export default function ClubCard({ club: base, onLeave }: { club: Club; onLeave?: () => void }) {
  // Show the president's latest edits (name, logo, description, member count).
  const club = useClubView(base.id);
  const [liked, setLiked] = useState(false);
  return (
    <article className="card relative flex flex-col gap-4 p-6">
      <div className="flex items-start gap-3">
        <ClubLogo club={club} size={48} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">
            <Link href={`/clubs/${club.id}`} className="after:absolute after:inset-0 after:content-['']">{club.name}</Link>
          </h3>
          <p className="text-xs text-mute">{club.category} · {club.school}</p>
        </div>
        <button
          onClick={() => setLiked(!liked)}
          aria-pressed={liked}
          aria-label="Хадгалах"
          className="relative z-10 -m-1 p-1 transition-transform hover:scale-110"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill={liked ? "#1e1e1e" : "none"} stroke="#1e1e1e" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M10 16.5s-6.5-3.8-6.5-8.4A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 6.5 2.1c0 4.6-6.5 8.4-6.5 8.4Z" />
          </svg>
        </button>
      </div>
      <p className="line-clamp-3 text-sm leading-relaxed text-mute">{club.desc}</p>
      <div className="flex gap-1">
        {club.tags.slice(0, 2).map((t) => <span key={t} className="chip">{t}</span>)}
        <span className="ml-auto self-center text-xs text-mute">{club.members} гишүүн</span>
      </div>
      <div className="relative z-10 mt-auto flex gap-2">
        {onLeave && <button onClick={onLeave} className="btn-ghost flex-1 !py-2 !text-sm">Гарах</button>}
        <Link href={`/clubs/${club.id}`} className="btn flex-1 !py-2 !text-sm">Дэлгэрэнгүй</Link>
      </div>
    </article>
  );
}
