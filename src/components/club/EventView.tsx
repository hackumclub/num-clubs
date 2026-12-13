import Link from "next/link";
import { price } from "@/lib/data";
import type { EventWithClub } from "@/types/club";
import EventCard from "@/components/EventCard";
import EventRegister from "@/components/EventRegister";
import ClubLogo from "@/components/ClubLogo";
import EventCover from "@/components/EventCover";
import RevealGroup from "@/components/motion/RevealGroup";
import Split from "@/components/motion/Split";
import { getDict } from "@/i18n/server";

export default async function EventView({ event, more, signedIn, registered, defaultName }: {
  event: EventWithClub; more: EventWithClub[]; signedIn: boolean; registered: boolean; defaultName: string;
}) {
  const T = await getDict();
  const t = T.event;
  const left = Math.max(0, event.seats - event.taken);
  const past = event.startsAt < new Date().toISOString();
  const [y, m, d] = event.date.slice(0, 10).split(".");
  const time = event.date.slice(11, 16);
  return (
    <>
      <section className="px-2 pt-2 md:px-4">
        <div className="hero-panel rounded-[32px] px-5 pb-10 pt-7 sm:px-8 md:rounded-[40px] md:px-12 md:pb-14 md:pt-10">
          <div aria-hidden className="brand-glow -right-[14%] -top-[20%] -z-10 h-[520px] w-[520px] opacity-50" />
          <div className="mx-auto max-w-[1200px]">
            <Link href="/events" className="hero-entrance inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors hover:text-white">
              <span aria-hidden="true">←</span> {t.allEvents}
            </Link>
            <div className="mt-7 grid gap-10 lg:grid-cols-[1fr_440px] lg:items-center lg:gap-14">
              <div className="flex flex-col gap-5">
                <Link href={`/clubs/${event.club.slug}`} className="hero-entrance flex w-fit items-center gap-2 rounded-full bg-white/15 py-1 pl-1 pr-4 font-bold transition-colors hover:bg-white/25">
                  <span className="rounded-full bg-white p-0.5"><ClubLogo club={event.club} size={28} /></span>
                  {event.club.name}
                </Link>
                <h1 className="hero-entrance max-w-[18ch] font-display text-[clamp(34px,5vw,64px)] font-black leading-[1] tracking-[-0.02em] [overflow-wrap:anywhere]">{event.title}</h1>
                <div className="hero-entrance flex flex-wrap gap-2 text-sm font-bold">
                  <span className="inline-flex h-8 items-center rounded-full border border-white/30 bg-white/10 px-3">🗓 {event.date}</span>
                  {event.place && <span className="inline-flex h-8 items-center rounded-full border border-white/30 bg-white/10 px-3">📍 {event.place}</span>}
                  <span className="inline-flex h-8 items-center rounded-full bg-white px-3 text-black">{past ? t.past : left > 0 ? t.seatsLeft(left) : t.full}</span>
                </div>
              </div>
              <div className="hero-entrance relative">
                <div className="relative overflow-hidden rounded-[28px] bg-white/10 shadow-[0_30px_60px_-28px_rgb(0_0_0/0.8)] ring-1 ring-white/25">
                  <div className="aspect-[4/3] w-full"><EventCover cover={event.cover} /></div>
                </div>
                <div className="absolute -bottom-6 -left-4 rounded-[20px] bg-white px-5 py-3 text-ink shadow-card md:-left-8">
                  <p className="font-display text-4xl font-black leading-none">{d}</p>
                  <p className="mt-1 text-xs font-bold text-faint">{y} · {T.card.month(Number(m))}{time ? ` · ${time}` : ""}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div>
          <p className="eyebrow">{t.aboutKicker}</p>
          <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">{t.aboutTitle}</Split>
          {event.desc ? (
            <p className="mt-5 max-w-[62ch] whitespace-pre-wrap text-base leading-relaxed text-mute md:text-lg">{event.desc}</p>
          ) : (
            <p className="mt-5 text-mute">{t.noDesc}</p>
          )}
        </div>
        <div className="surface h-fit p-5 md:p-6">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="text-sm font-bold text-faint">{t.fee}</p>
              <p className="mt-1 font-display text-2xl font-black md:text-3xl">{event.price === 0 ? T.card.free : price(event.price)}</p>
            </div>
            <p className="text-right text-sm text-mute"><span className="font-bold text-ink">{event.taken}</span> / {event.seats} {t.registeredOf}</p>
          </div>
          <div className="mt-5">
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
        </div>
      </section>

      {more.length > 0 && (
        <section className="mx-auto max-w-[1200px] px-5 sm:px-6">
          <Split as="h2" className="font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">{t.more}</Split>
          <RevealGroup className="mt-6 grid gap-6 md:mt-8 md:grid-cols-2 xl:grid-cols-3">
            {more.map((e) => <EventCard key={e.id} event={e} />)}
          </RevealGroup>
        </section>
      )}
    </>
  );
}
