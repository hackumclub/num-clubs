import Link from "next/link";
import { price } from "@/lib/data";
import { clubImageUrl } from "@/lib/storage/paths";
import type { EventWithClub } from "@/types/club";
import EventCard from "@/components/EventCard";
import EventRegister from "@/components/EventRegister";
import ClubLogo from "@/components/ClubLogo";

export default function EventView({ event, more, signedIn, registered, defaultName }: {
  event: EventWithClub; more: EventWithClub[]; signedIn: boolean; registered: boolean; defaultName: string;
}) {
  const left = Math.max(0, event.seats - event.taken);
  const past = event.startsAt < new Date().toISOString();
  return (
    <>
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:px-[100px] lg:grid-cols-[582px_1fr] lg:gap-16">
        <div className="relative h-[320px] overflow-hidden rounded-lg bg-black lg:h-[455px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={clubImageUrl(event.cover) ?? "/assets/c9492.png"} alt="" className="size-full object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-6">
          <div className="flex flex-col gap-4">
            <Link href={`/clubs/${event.club.slug}`} className="flex w-fit items-center gap-2 font-semibold hover:opacity-70">
              <ClubLogo club={event.club} size={24} />
              {event.club.name}
            </Link>
            <h1 className="text-5xl font-bold leading-tight tracking-[-0.96px]">{event.title}</h1>
            <div className="flex flex-wrap gap-1">
              <span className="chip">{event.date}</span>
              <span className="chip">{event.place}</span>
              <span className="chip">{past ? "Болж өнгөрсөн" : left > 0 ? `${left} суудал үлдсэн` : "Дүүрсэн"}</span>
            </div>
            {event.desc && <p className="max-w-xl whitespace-pre-wrap leading-relaxed">{event.desc}</p>}
            <p className="text-2xl font-semibold">{price(event.price)}</p>
          </div>
          <EventRegister
            eventId={event.id}
            title={event.title}
            full={left <= 0}
            past={past}
            signedIn={signedIn}
            registered={registered}
            defaultName={defaultName}
          />
        </div>
      </section>
      {more.length > 0 && (
        <section className="bg-wash">
          <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-[100px]">
            <h2 className="mb-6 text-3xl font-bold tracking-tight">Бусад арга хэмжээ</h2>
            <div className="grid gap-6 md:grid-cols-3">{more.map((e) => <EventCard key={e.id} event={e} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
