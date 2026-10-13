import Link from "next/link";
import { notFound } from "next/navigation";
import { activitiesFor, clubs, events, getClub, questions, reviews } from "@/lib/data";
import EventCard from "@/components/EventCard";
import ReviewCard from "@/components/ReviewCard";
import SocialLinks from "@/components/SocialLinks";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import HeroMotion from "@/components/motion/HeroMotion";

export const generateStaticParams = () => clubs.map((c) => ({ id: c.id }));

const avatars = ["/assets/ba5c1.png", "/assets/f269c.png", "/assets/ae714.png"];

export default async function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const club = getClub(id);
  if (!club) notFound();

  const clubEvents = events.filter((e) => e.clubId === club.id);
  const shown = (clubEvents.length ? clubEvents : events.slice(0, 3)).slice(0, 2);
  const activities = activitiesFor(club.category);
  const clubReviews = reviews.slice(0, 3).map((r) => ({ ...r, clubId: club.id }));
  const rating = (clubReviews.reduce((s, r) => s + r.rating, 0) / clubReviews.length).toFixed(1);
  const years = new Date().getFullYear() - club.founded;
  const open = club.status === "Идэвхтэй";

  const stats = [
    { value: club.members, label: "гишүүн" },
    { value: `${years} жил`, label: `${club.founded} оноос` },
    { value: clubEvents.length, label: "удахгүй эвент" },
    { value: `★ ${rating}`, label: "гишүүдийн үнэлгээ" },
  ];

  return (
    <>
      {/* Hero */}
      <section className="px-2 pt-2 md:px-4 md:pt-4">
        <HeroMotion className="hero-panel relative isolate overflow-hidden rounded-[28px] px-6 pb-10 pt-8 text-white md:rounded-[40px] md:px-12 md:pb-14 md:pt-10">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />

          <div className="relative z-10 mx-auto max-w-[1200px]">
            <Link href="/clubs" className="hero-entrance inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-white">
              <span aria-hidden="true">←</span> Бүх клубүүд
            </Link>

            <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px] lg:items-end">
              <div>
                <div className="hero-entrance flex items-center gap-4">
                  <span className="rounded-2xl bg-white/95 p-1.5 shadow-[0_12px_30px_-12px_rgb(3_17_79/0.8)]">
                    <ClubLogo club={club} size={64} />
                  </span>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-white/70">
                    {club.category} · {club.school}
                  </p>
                </div>
                <h1 className="hero-entrance mt-6 max-w-[16ch] text-[clamp(2.6rem,6.5vw,5.5rem)] font-black leading-[0.92] tracking-[-0.06em]">
                  {club.name}
                </h1>
                <p className="hero-entrance mt-6 max-w-[52ch] text-lg leading-relaxed text-white/80">{club.desc}</p>
                <div className="hero-entrance mt-6 flex flex-wrap gap-2">
                  {club.tags.map((t) => (
                    <span key={t} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm backdrop-blur">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="hero-entrance mt-8 flex flex-wrap gap-3">
                  <Link href={`/clubs/${club.id}/apply`} className="hero-button-primary">
                    Гишүүнээр элсэх <span aria-hidden="true">↗</span>
                  </Link>
                  <a href="#events" className="hero-button-secondary">Эвентүүд үзэх</a>
                </div>
              </div>

              <dl className="hero-entrance grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/20 bg-white/15 backdrop-blur-md">
                {stats.map((s) => (
                  <div key={s.label} className="bg-[#10276f]/30 p-5">
                    <dt className="sr-only">{s.label}</dt>
                    <dd>
                      <p className="text-3xl font-black tracking-tight">{s.value}</p>
                      <p className="mt-1 text-xs text-white/65">{s.label}</p>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </HeroMotion>
      </section>

      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:py-24 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-20">
          {/* About */}
          <section>
            <Reveal>
              <p className="eyebrow">БИДНИЙ ТУХАЙ</p>
              <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Зорилго ба алсын хараа.</h2>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <Reveal className="surface h-full p-6">
                <p className="text-sm font-bold text-mute">01 · Зорилго</p>
                <p className="mt-3 leading-relaxed">{club.desc}</p>
              </Reveal>
              <Reveal delay={80} className="surface h-full p-6">
                <p className="text-sm font-bold text-mute">02 · Алсын хараа</p>
                <p className="mt-3 leading-relaxed">
                  {club.name} нь {club.founded} оноос хойш оюутнуудын хамтын нийгэмлэгийг бэхжүүлж, гишүүн бүрийн хөгжилд тууштай дэмжлэг үзүүлнэ.
                </p>
              </Reveal>
            </div>
          </section>

          {/* Activities */}
          <section>
            <Reveal>
              <p className="eyebrow">ҮЙЛ АЖИЛЛАГАА</p>
              <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Бид юу хийдэг вэ.</h2>
            </Reveal>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {activities.map((a, i) => (
                <Reveal key={a.title} delay={i * 60} className="h-full">
                  <div className="card card-lift h-full p-4 sm:p-5">
                    <span className="num-badge">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 font-bold tracking-tight sm:text-lg">{a.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-mute">{a.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Events */}
          <section id="events" className="scroll-mt-28">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{clubEvents.length ? "КЛУБЫН ЭВЕНТҮҮД" : "САНАЛ БОЛГОХ"}</p>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Удахгүй болох.</h2>
              </div>
              <Link href="/events" className="text-sm font-semibold underline decoration-2 underline-offset-4 transition-all hover:decoration-4">
                Бүх эвентүүд →
              </Link>
            </Reveal>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {shown.map((e, i) => (
                <Reveal key={e.id} delay={i * 80}>
                  <EventCard event={e} />
                </Reveal>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section>
            <Reveal>
              <p className="eyebrow">СЭТГЭГДЭЛ</p>
              <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Гишүүд юу гэж хэлдэг вэ.</h2>
            </Reveal>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {clubReviews.map((r, i) => (
                <Reveal key={r.id} delay={i * 80} className={i === 0 ? "md:col-span-2" : ""}>
                  <ReviewCard review={r} />
                </Reveal>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky join panel */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal className="surface p-6">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${open ? "bg-[#e3f9e5] text-[#17692a]" : "bg-wash text-mute"}`}>
              <span aria-hidden="true" className={`size-1.5 rounded-full ${open ? "bg-[#22a03b]" : "bg-mute"}`} />
              {open ? "Элсэлт нээлттэй" : "Элсэлт түр хаалттай"}
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight">Гишүүнээр элсэх</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                "МУИС-ийн идэвхтэй оюутан",
                "Долоо хоногт 3+ цаг гаргах",
                `${questions.length} асуулттай анкет бөглөх`,
                "3 хоногийн дотор хариу авна",
              ].map((c) => (
                <li key={c} className="flex gap-3">
                  <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#1d3fae] text-[10px] text-white">✓</span>
                  {c}
                </li>
              ))}
            </ul>
            <Link href={`/clubs/${club.id}/apply`} className="btn mt-6 w-full">Анкет бөглөх</Link>

            <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
              <div className="flex">
                {avatars.map((a) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={a} src={a} alt="" className="-ml-2 size-8 rounded-full border-2 border-white object-cover first:ml-0" />
                ))}
              </div>
              <p className="text-sm text-mute">
                <span className="font-semibold text-ink">{club.members}</span> гишүүн нэгдсэн
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
              <p className="text-sm text-mute">Сошиал</p>
              <SocialLinks />
            </div>
          </Reveal>
        </aside>
      </div>
    </>
  );
}
