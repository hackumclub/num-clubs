"use client";
import Link from "next/link";
import type { EventWithClub } from "@/types/club";
import { useT } from "@/i18n/client";
import ClubLogo from "./ClubLogo";
import EventCover from "./EventCover";
import TiltCard from "./motion/TiltCard";

/**
 * Event as a ticket: cover on top, then the body and a perforated stub with the date, time and price.
 * The whole ticket links to the event page and tilts toward the pointer on desktop.
 */
export default function EventCard({ event, registered, tilt = 0 }: { event: EventWithClub; registered?: boolean; tilt?: number }) {
  const t = useT().card;
  const full = event.taken >= event.seats;
  const past = event.startsAt < new Date().toISOString();
  // event.date is "2026.10.18 18:00" (Ulaanbaatar time)
  const [y, m, d] = event.date.slice(0, 10).split(".");
  const time = event.date.slice(11, 16);
  const status = past ? t.past : full ? t.full : registered ? t.registered : null;
  const action = registered || full || past ? t.details : t.register;

  return (
    <Link
      href={`/events/${event.id}`}
      aria-label={`${event.title}, ${event.date}`}
      className="group block h-full rounded-[22px] md:[rotate:var(--tilt)]"
      style={tilt ? ({ "--tilt": `${tilt}deg` } as React.CSSProperties) : undefined}
    >
      <TiltCard className="h-full rounded-[22px]">
        <article className="flex h-full flex-col overflow-hidden rounded-[22px] bg-card text-ink shadow-card transition-shadow duration-300 group-hover:shadow-[0_24px_50px_-18px_rgb(0_0_0/0.3)]">
          <div className="relative m-2 mb-0 h-40 overflow-hidden rounded-[16px] bg-wash">
            <EventCover cover={event.cover} className="transition-transform duration-500 group-hover:scale-[1.04]" />
            {status && <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-black">{status}</span>}
          </div>
          <div className="flex flex-1">
            <div className="flex min-w-0 flex-1 flex-col gap-2 p-5">
              <p className="flex items-center gap-2 text-sm font-bold text-mute">
                <ClubLogo club={event.club} size={20} />
                <span className="truncate">{event.club.name}</span>
              </p>
              <h3 className={`font-display font-black leading-[1.1] [overflow-wrap:anywhere] ${event.title.length > 28 ? "text-lg" : "text-xl"}`}>{event.title}</h3>
              {event.place && <p className="text-sm text-mute">📍 {event.place}</p>}
              {event.desc && <p className="line-clamp-2 text-sm leading-relaxed text-mute">{event.desc}</p>}
              <p className="mt-auto pt-2 text-sm font-bold">
                {action} <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </p>
            </div>
            <div aria-hidden className="perforation w-4 shrink-0 bg-card" />
            <div className="flex w-[5.5rem] shrink-0 flex-col justify-between border-l-2 border-dashed border-fur p-4">
              <div>
                <p className="font-display text-3xl font-black leading-none">{d}</p>
                <p className="mt-1 text-xs font-bold text-faint">{t.month(Number(m))}</p>
                <p className="text-xs text-faint">{y}</p>
                {time && <p className="mt-2 text-xs font-bold">{time}</p>}
              </div>
              <span className="self-start rounded-full bg-brand-tint px-2.5 py-1 text-[11px] font-bold">{event.price === 0 ? t.free : `${event.price.toLocaleString("en-US")}₮`}</span>
            </div>
          </div>
        </article>
      </TiltCard>
    </Link>
  );
}
