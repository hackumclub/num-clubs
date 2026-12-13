import Link from "next/link"
import HeroSearch from "@/components/HeroSearch"
import ClubCard from "@/components/ClubCard"
import EventCard from "@/components/EventCard"
import JoinBand from "@/components/JoinBand"
import Split from "@/components/motion/Split"
import RotatingWords from "@/components/motion/RotatingWords"
import RevealGroup from "@/components/motion/RevealGroup"
import CountUp from "@/components/motion/CountUp"
import { getLookups, listClubs, listEvents } from "@/lib/clubs/queries"
import { getDict } from "@/i18n/server"

const TILT = [-1.2, 0.8, -0.4]
const rise = (i: number) => ({ "--i": i }) as React.CSSProperties

/** Shared section heading: small kicker, display title with a highlighted [keyword], optional link on the right. */
function SectionHead({ kicker, title, href, link }: { kicker?: string; title: string; href?: string; link?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        {kicker && <p className="eyebrow">{kicker}</p>}
        <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,44px)] font-black leading-tight">{title}</Split>
      </div>
      {href && link && (
        <Link href={href} className="text-[15px] font-bold underline decoration-2 underline-offset-4 hover:decoration-4">{link} →</Link>
      )}
    </div>
  )
}

export default async function Home() {
  const [allClubs, events, lookups, t] = await Promise.all([listClubs(), listEvents(true), getLookups(), getDict()])
  const h = t.home
  const clubs = allClubs.filter((c) => c.status === "active")
  const memberCount = clubs.reduce((sum, club) => sum + club.members, 0)
  const categories = lookups.categories
    .map((c) => ({ name: c, count: clubs.filter((x) => x.category === c).length }))
    .filter((c) => c.count > 0)

  return (
    <>
      <section className="px-2 pt-2 md:px-4">
        <div className="hero-panel relative isolate overflow-hidden rounded-[32px] px-5 pb-12 pt-14 text-white sm:px-8 md:flex md:min-h-[min(84vh,780px)] md:items-center md:rounded-[40px] md:px-12 md:py-20">
          <div aria-hidden className="hero-glow hero-glow-one" />
          <div aria-hidden className="hero-glow hero-glow-two" />

          <div className="relative z-10 mx-auto w-full max-w-[1200px]">
            <p className="overflow-hidden text-base font-bold text-white/80 md:text-lg"><span data-rise className="block" style={rise(0)}>{h.kicker}</span></p>
            <h1 className="mt-4 max-w-[12ch] font-display text-[clamp(40px,7vw,96px)] font-black leading-[0.96] tracking-[-0.02em]">
              {h.title.map((l, i) => (
                <span key={l} className="block overflow-hidden pb-[0.06em]"><span data-rise className="block" style={rise(i + 1)}>{l}</span></span>
              ))}
            </h1>
            <p className="mt-4 overflow-hidden font-display text-[clamp(22px,2.4vw,32px)] font-black">
              <span data-rise className="block" style={rise(3)}>{h.rotateLead} <RotatingWords words={h.rotate} className="text-[#c7ff99]" /></span>
            </p>
            <p className="mt-4 max-w-md overflow-hidden text-base leading-relaxed text-white/85 md:text-lg">
              <span data-rise className="block" style={rise(4)}>{h.lead}</span>
            </p>
            <div className="-mx-2 -mb-2 mt-8 overflow-hidden p-2">
              <span data-rise className="flex flex-col gap-3 sm:flex-row" style={rise(5)}>
                <Link href="/clubs" className="btn-white h-12 rounded-full px-6 text-[15px]">{h.ctaClubs}</Link>
                <Link href="/events" className="btn-glass h-12 rounded-full px-6 text-[15px]">{h.ctaEvents}</Link>
              </span>
            </div>
            <div data-rise className="mt-8 max-w-2xl md:mt-10" style={rise(6)}>
              <HeroSearch categories={lookups.categories} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 md:py-24">
        <Split mode="scrub" className="max-w-[24ch] font-display text-[clamp(26px,3.8vw,48px)] font-black leading-[1.12] tracking-[-0.01em]">
          {h.statement}
        </Split>
        <RevealGroup className="mt-10 grid grid-cols-3 gap-3 md:mt-12 md:gap-5">
          {[
            { value: clubs.length, label: h.stats.clubs },
            { value: memberCount, label: h.stats.members },
            { value: events.length, label: h.stats.events },
          ].map((s) => (
            <div key={s.label} className="glass rounded-[22px] p-4 sm:p-6">
              <p className="font-display text-3xl font-black leading-none tracking-tight sm:text-4xl"><CountUp value={s.value} /></p>
              <p className="mt-2 text-xs font-semibold leading-snug text-mute sm:text-sm">{s.label}</p>
            </div>
          ))}
        </RevealGroup>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-6 md:pb-24">
        <SectionHead kicker={h.featuredKicker} title={h.featuredTitle} href="/clubs" link={h.allClubs} />
        {!clubs.length && <p className="mt-8 rounded-[22px] border border-dashed border-line p-10 text-center text-mute">{h.noClubs}</p>}
        <RevealGroup className="mt-8 grid gap-5 md:mt-10 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {clubs.slice(0, 6).map((club) => <ClubCard key={club.id} club={club} />)}
        </RevealGroup>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-6 md:pb-24">
          <SectionHead title={h.categoriesTitle} />
          <p className="mt-3 max-w-xl text-base text-mute md:text-lg">{h.categoriesLead}</p>
          <ul className="mt-8 border-t-2 border-ink md:mt-10">
            {categories.map((c) => (
              <li key={c.name} className="group border-b border-line">
                <Link href={`/clubs?cat=${encodeURIComponent(c.name)}`} className="flex items-center justify-between gap-4 py-5 md:py-6">
                  <span className="font-display text-xl font-black transition-transform duration-300 group-hover:translate-x-2 md:text-3xl">{c.name}</span>
                  <span className="shrink-0 text-sm text-mute md:text-base">{h.categoryCount(c.count)} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-6 md:pb-24">
        <SectionHead kicker={h.upcomingKicker} title={h.upcomingTitle} href="/events" link={h.allEvents} />
        {!events.length && <p className="mt-8 rounded-[22px] border border-dashed border-line p-10 text-center text-mute">{h.noEvents}</p>}
        <RevealGroup className="mt-8 grid gap-6 md:mt-10 md:grid-cols-2 xl:grid-cols-3">
          {events.slice(0, 3).map((event, i) => <EventCard key={event.id} event={event} tilt={TILT[i]} />)}
        </RevealGroup>
      </section>

      <JoinBand />
    </>
  )
}
