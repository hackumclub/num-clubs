"use client";

import Link from "next/link";
import { price } from "@/lib/data";
import { useAllEvents, useClubView, useHydrated } from "@/hooks/use-club";
import type { ClubEvent } from "@/types/club";
import EventCard from "@/components/EventCard";
import EventRegister from "@/components/EventRegister";
import ClubLogo from "@/components/ClubLogo";

export default function EventView({ id }: { id: string }) {
  const events = useAllEvents();
  const hydrated = useHydrated();
  const event = events.find((e) => e.id === id);

  if (!event)
    return hydrated ? (
      <div className="px-5 py-32 text-center">
        <p className="text-xl">Арга хэмжээ олдсонгүй.</p>
        <p className="mt-2 text-mute">Устгагдсан эсвэл холбоос буруу байж магадгүй.</p>
        <Link href="/events" className="btn mt-6">Бүх арга хэмжээ</Link>
      </div>
    ) : (
      <div className="min-h-[60vh]" aria-busy="true" />
    );

  return <EventDetails event={event} more={events.filter((e) => e.id !== event.id).slice(0, 3)} />;
}

function EventDetails({ event, more }: { event: ClubEvent; more: ClubEvent[] }) {
  const club = useClubView(event.clubId);
  const left = event.seats - event.taken;
  return (
    <>
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:px-[100px] lg:grid-cols-[582px_1fr] lg:gap-16">
        <div className="relative h-[320px] overflow-hidden rounded-lg bg-black lg:h-[455px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={event.cover ?? "/assets/c9492.png"} alt="" className="size-full object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-6">
          <div className="flex flex-col gap-4">
            <Link href={`/clubs/${club.id}`} className="flex w-fit items-center gap-2 font-semibold hover:opacity-70">
              <ClubLogo club={club} size={24} />
              {club.name}
            </Link>
            <h1 className="text-5xl font-bold leading-tight tracking-[-0.96px]">{event.title}</h1>
            <div className="flex flex-wrap gap-1">
              <span className="chip">{event.date}</span>
              <span className="chip">{event.place}</span>
              <span className="chip">{left > 0 ? `${left} суудал үлдсэн` : "Дүүрсэн"}</span>
            </div>
            {event.desc && <p className="max-w-xl whitespace-pre-wrap leading-relaxed">{event.desc}</p>}
            <p className="text-2xl font-semibold">{price(event.price)}</p>
          </div>
          <EventRegister full={left <= 0} title={event.title} clubId={event.clubId} eventId={event.id} />
        </div>
      </section>
      <section className="bg-wash">
        <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-[100px]">
          <h2 className="mb-6 text-3xl font-bold tracking-tight">Бусад арга хэмжээ</h2>
          <div className="grid gap-6 md:grid-cols-3">{more.map((e) => <EventCard key={e.id} event={e} />)}</div>
        </div>
      </section>
    </>
  );
}
