import Link from "next/link"
import HeroSearch from "@/components/HeroSearch"
import ClubCard from "@/components/ClubCard"
import EventCard from "@/components/EventCard"
import Reveal from "@/components/Reveal"
import RotatingWord from "@/components/RotatingWord"
import { clubs, events } from "@/lib/data"

export default function Home() {
  const memberCount = clubs.reduce((sum, club) => sum + club.members, 0)

  return (
    <>
      <section className="px-2 pt-2 md:px-4 md:pt-4">
        <div className="hero-panel relative isolate overflow-hidden rounded-[28px] px-6 pb-16 pt-20 text-white md:min-h-[min(760px,calc(100vh-120px))] md:rounded-[40px] md:px-12 md:pt-28">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/27c30.png"
            alt=""
            className="absolute inset-0 -z-20 size-full object-cover opacity-35 mix-blend-screen"
          />
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />

          <div className="relative z-10 mx-auto max-w-[1200px]">
            <p className="hero-entrance text-sm font-bold uppercase tracking-[0.16em] text-white/70">
              NUM university community
            </p>
            <h1 className="hero-entrance hero-entrance-delay-1 mt-5 max-w-[10ch] text-[clamp(3.2rem,8.7vw,7.5rem)] font-black leading-[0.88] tracking-[-0.075em]">
              Find your people. Make your mark.
            </h1>
            <p className="hero-entrance hero-entrance-delay-2 mt-7 max-w-[43ch] text-lg leading-relaxed text-white/80 md:text-xl">
              Өөрийн сонирхол, ур чадварт тохирсон клубээ олж, хамтдаа{" "}
              <RotatingWord words={["суралц", "бүтээ", "тэмц", "холбогд"]} />.
            </p>
            <div className="hero-entrance hero-entrance-delay-3 mt-8 flex flex-wrap gap-3">
              <Link href="/clubs" className="hero-button-primary">
                Клубүүдийг нээх <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/events" className="hero-button-secondary">
                Эвентүүдийг үзэх
              </Link>
            </div>
            <div className="hero-entrance hero-entrance-delay-4 mt-12 max-w-3xl">
              <HeroSearch />
            </div>
          </div>

          <div className="hero-orbit hero-orbit-top" aria-hidden="true">
            <span>+</span> meet
          </div>
          <div className="hero-orbit hero-orbit-bottom" aria-hidden="true">
            <span>✦</span> create
          </div>
          <div className="hero-club-card" aria-hidden="true">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
              <span>Next up</span>
              <span>10.18</span>
            </div>
            <p className="mt-5 text-2xl font-bold leading-none">
              Tech
              <br />
              Meetup
            </p>
            <div className="mt-7 flex items-center gap-2 text-sm text-white/70">
              <span className="size-2 rounded-full bg-[#a6ff79]" />
              ИТС, 3-р байр
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] gap-10 px-6 py-24 md:grid-cols-[1.1fr_0.9fr] md:items-end md:py-32">
        <Reveal>
          <p className="eyebrow">НЭГДМЭЛ ОЮУТНЫ АМЬДРАЛ</p>
          <h2 className="mt-4 max-w-[13ch] text-[clamp(2.2rem,5vw,4.7rem)] font-black leading-[0.95] tracking-[-0.06em]">
            Их сургуулийн амьдрал хичээлээр дуусахгүй.
          </h2>
        </Reveal>
        <Reveal delay={120}>
          <p className="max-w-[38ch] text-lg leading-relaxed text-mute">
            Клуб бүр шинэ ур чадвар, шинэ найз, өөрийгөө сорих боломж. Чамд яг
            тохирох орон зай энд байна.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-2 border-t border-ink/15 pt-5">
            <div>
              <p className="text-3xl font-bold tracking-tight">
                {clubs.length}
              </p>
              <p className="mt-1 text-xs text-mute">идэвхтэй клуб</p>
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight">
                {memberCount}+
              </p>
              <p className="mt-1 text-xs text-mute">гишүүд</p>
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight">
                {events.length}
              </p>
              <p className="mt-1 text-xs text-mute">удахгүй эвент</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 pb-24 md:pb-32">
        <Reveal className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">ОНЦЛОХ СОНГОЛТУУД</p>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.5rem)] font-black leading-none tracking-[-0.055em]">
              Эндээс эхэл.
            </h2>
          </div>
          <Link
            href="/clubs"
            className="text-sm font-semibold underline decoration-2 underline-offset-4 transition-all hover:decoration-4"
          >
            Бүх клубийг үзэх →
          </Link>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {clubs.slice(0, 6).map((club, index) => (
            <Reveal key={club.id} delay={index * 65}>
              <ClubCard club={club} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-2 mb-2 overflow-hidden rounded-[28px] bg-[#e4eaff] md:mx-4 md:mb-4 md:rounded-[40px]">
        <div className="mx-auto max-w-[1200px] px-6 py-20 md:py-28">
          <Reveal className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">КАЛЕНДАРТ НЭМЭХ</p>
              <h2 className="mt-3 text-[clamp(2rem,4vw,3.5rem)] font-black leading-none tracking-[-0.055em]">
                Удахгүй болох.
              </h2>
            </div>
            <Link
              href="/events"
              className="text-sm font-semibold underline decoration-2 underline-offset-4 transition-all hover:decoration-4"
            >
              Бүх эвентүүд →
            </Link>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.slice(0, 3).map((event, index) => (
              <Reveal key={event.id} delay={index * 80}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
