import { notFound } from "next/navigation";
import { events, getClub, getEvent } from "@/lib/data";
import EventCard from "@/components/EventCard";
import EventRegister from "@/components/EventRegister";
import ClubLogo from "@/components/ClubLogo";
import Link from "next/link";

export const generateStaticParams = () => events.map((e) => ({ id: e.id }));

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) notFound();
  const club = getClub(event.clubId)!;
  const more = events.filter((e) => e.id !== event.id).slice(0, 3);
  return (
    <>
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:px-[100px] lg:grid-cols-[582px_1fr] lg:gap-16">
        <div className="relative h-[320px] overflow-hidden rounded-lg bg-black lg:h-[455px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/c9492.png" alt="" className="size-full object-cover" />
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
              <span className="chip">{event.seats - event.taken > 0 ? `${event.seats - event.taken} суудал үлдсэн` : "Дүүрсэн"}</span>
            </div>
            <p className="max-w-xl leading-relaxed">{event.desc}</p>
            <p className="text-2xl font-semibold">{event.price === 0 ? "Үнэгүй" : `${event.price.toLocaleString("en-US")}₮`}</p>
          </div>
          <EventRegister full={event.taken >= event.seats} title={event.title} />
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
