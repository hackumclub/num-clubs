"use client";
import Link from "next/link";
import { price } from "@/lib/data";
import { useClubView } from "@/hooks/use-club";
import type { ClubEvent } from "@/types/club";
import ClubLogo from "./ClubLogo";

export default function EventCard({ event, onCancel }: { event: ClubEvent; onCancel?: () => void }) {
  const club = useClubView(event.clubId);
  const full = event.taken >= event.seats;
  return (
    <article className="card relative flex flex-col p-2">
      <div className="relative h-44 overflow-hidden rounded bg-wash">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={event.cover ?? "/assets/c9492.png"} alt="" className="size-full object-cover" />
        {full && <span className="absolute right-2 top-2 rounded bg-white px-2 py-1 text-xs">Дүүрсэн</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <ClubLogo club={club} size={20} />
          <span className="truncate">{club.name}</span>
        </div>
        <h3 className="text-xl font-semibold leading-tight tracking-[-0.48px]">
          <Link href={`/events/${event.id}`} className="after:absolute after:inset-0 after:content-['']">{event.title}</Link>
        </h3>
        <p className="text-xs text-mute">{event.date}</p>
        <p className="line-clamp-2 text-sm leading-relaxed">{event.desc}</p>
        <p className="mt-1 font-semibold">{price(event.price)}</p>
        <div className="relative z-10 mt-auto flex gap-2 pt-3">
          {onCancel && <button onClick={onCancel} className="btn-ghost flex-1 !py-2 !text-sm">Цуцлах</button>}
          <Link href={`/events/${event.id}`} className="btn flex-1 !py-2 !text-sm">{onCancel ? "Дэлгэрэнгүй" : full ? "Дэлгэрэнгүй" : "Бүртгүүлэх"}</Link>
        </div>
      </div>
    </article>
  );
}
