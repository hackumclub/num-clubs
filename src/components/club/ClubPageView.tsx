import Link from "next/link";
import { applicationStateMeta, heroBackground, postKindLabel, visibleQuestions } from "@/lib/club-ops";
import { fmtDay, todayLocal } from "@/lib/dates";
import { clubImageUrl } from "@/lib/storage/paths";
import EventCard from "@/components/EventCard";
import ReviewCard from "@/components/ReviewCard";
import ReviewForm from "@/components/club/ReviewForm";
import SocialLinks from "@/components/SocialLinks";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import HeroMotion from "@/components/motion/HeroMotion";
import type { EventWithClub, MyApplication, PublicClub } from "@/types/club";

const avatars = ["/assets/ba5c1.png", "/assets/f269c.png", "/assets/ae714.png"];

type Props = {
  club: PublicClub;
  myApplication: MyApplication | null;
  signedIn: boolean;
  isMember: boolean;
  /** Other clubs' upcoming events, shown when this club has none. */
  suggested: EventWithClub[];
};

/** Public club page. Everything comes from Supabase (see getPublicClub). */
export default function ClubPageView({ club: data, myApplication, signedIn, isMember, suggested }: Props) {
  const p = data.profile;
  const club = { id: data.id, slug: data.slug, name: p.name, logo: p.logo };

  const now = new Date().toISOString();
  const clubEvents: EventWithClub[] = [...data.events]
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((e) => ({ ...e, club }));
  const upcoming = clubEvents.filter((e) => e.startsAt >= now);
  const shown = (upcoming.length ? upcoming : clubEvents.length ? [...clubEvents].reverse() : suggested).slice(0, 4);
  const posts = data.posts.slice(0, 4);
  const reviews = data.reviews;
  const myReview = reviews.find((r) => r.mine);
  const rating = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;
  const years = Math.max(0, Number(todayLocal().slice(0, 4)) - p.founded);
  const deadlinePassed = !!data.form.deadline && data.form.deadline < todayLocal();
  const open = data.form.open && data.status === "active" && !deadlinePassed;
  const qCount = visibleQuestions(data.form).length;
  const applied = myApplication && myApplication.state !== "no" ? myApplication : null;

  const stats = [
    { value: data.members, label: "гишүүн" },
    { value: years ? `${years} жил` : "Шинэ", label: `${p.founded} оноос` },
    { value: upcoming.length, label: "удахгүй эвент" },
    rating ? { value: `★ ${rating}`, label: `${reviews.length} үнэлгээ` } : { value: posts.length, label: "мэдээ" },
  ];

  const joinState = isMember
    ? { label: "Та энэ клубын гишүүн", href: null }
    : applied
      ? { label: `Анкет: ${applicationStateMeta[applied.state].label}`, href: "/profile" }
      : open
        ? { label: "Гишүүнээр элсэх", href: `/clubs/${data.slug}/apply` }
        : { label: "Элсэлт түр хаалттай", href: null };

  return (
    <>
      {/* Hero */}
      <section className="px-2 pt-2 md:px-4 md:pt-4">
        <HeroMotion className="hero-panel relative isolate overflow-hidden rounded-[28px] px-6 pb-10 pt-8 text-white md:rounded-[40px] md:px-12 md:pb-14 md:pt-10">
          <div aria-hidden="true" className="absolute inset-0 -z-10" style={heroBackground(clubImageUrl(p.cover), p.theme)} />
          {!p.cover && <div className="hero-glow hero-glow-one" />}
          {!p.cover && <div className="hero-glow hero-glow-two" />}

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
                    {[p.category, p.school].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <h1 className="hero-entrance mt-6 max-w-[16ch] text-[clamp(2.6rem,6.5vw,5.5rem)] font-black leading-[0.92] tracking-[-0.06em]">
                  {p.name}
                </h1>
                <p className="hero-entrance mt-6 max-w-[52ch] text-lg leading-relaxed text-white/80">{p.desc}</p>
                <div className="hero-entrance mt-6 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm backdrop-blur">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="hero-entrance mt-8 flex flex-wrap gap-3">
                  {joinState.href ? (
                    <Link href={joinState.href} className="hero-button-primary">
                      {joinState.label} <span aria-hidden="true">↗</span>
                    </Link>
                  ) : (
                    <span className="hero-button-primary pointer-events-none opacity-70">{joinState.label}</span>
                  )}
                  <a href="#events" className="hero-button-secondary">Эвентүүд үзэх</a>
                </div>
              </div>

              <dl className="hero-entrance grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/20 bg-white/15 backdrop-blur-md">
                {stats.map((st) => (
                  <div key={st.label} className="bg-[#10276f]/30 p-5">
                    <dt className="sr-only">{st.label}</dt>
                    <dd>
                      <p className="text-3xl font-black tracking-tight">{st.value}</p>
                      <p className="mt-1 text-xs text-white/65">{st.label}</p>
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
          {/* Posts and notices */}
          {posts.length > 0 && (
            <section id="news" className="scroll-mt-28">
              <Reveal>
                <p className="eyebrow">МЭДЭЭ, МЭДЭГДЭЛ</p>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Клубын шинэ.</h2>
              </Reveal>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {posts.map((post, i) => (
                  <Reveal key={post.id} delay={i * 60} className={post.pinned && i === 0 ? "md:col-span-2" : ""}>
                    <article className="card h-full overflow-hidden">
                      {post.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={clubImageUrl(post.image)} alt="" className={`w-full object-cover ${post.pinned && i === 0 ? "h-56" : "h-40"}`} />
                      )}
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
                          <span className={`pill ${post.kind === "notice" ? "pill-wait" : "pill-info"}`}>{postKindLabel[post.kind]}</span>
                          {post.pinned && <span className="pill pill-off">Бэхэлсэн</span>}
                          <span className="ml-auto">{fmtDay(post.createdAt)}</span>
                        </div>
                        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight">{post.title}</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-mute">{post.body}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* About */}
          <section>
            <Reveal>
              <p className="eyebrow">БИДНИЙ ТУХАЙ</p>
              <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Зорилго ба алсын хараа.</h2>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <Reveal className="surface h-full p-6">
                <p className="text-sm font-bold text-mute">01 · Зорилго</p>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed">{p.desc}</p>
              </Reveal>
              {p.vision && (
                <Reveal delay={80} className="surface h-full p-6">
                  <p className="text-sm font-bold text-mute">02 · Алсын хараа</p>
                  <p className="mt-3 whitespace-pre-wrap leading-relaxed">{p.vision}</p>
                </Reveal>
              )}
            </div>
          </section>

          {/* Activities */}
          {p.activities.length > 0 && (
            <section>
              <Reveal>
                <p className="eyebrow">ҮЙЛ АЖИЛЛАГАА</p>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Бид юу хийдэг вэ.</h2>
              </Reveal>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {p.activities.filter((a) => a.title.trim()).map((a, i) => (
                  <Reveal key={i} delay={i * 60} className="h-full">
                    <div className="card card-lift h-full p-4 sm:p-5">
                      <span className="num-badge">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="mt-4 font-bold tracking-tight sm:text-lg">{a.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-mute">{a.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Events */}
          {shown.length > 0 && <section id="events" className="scroll-mt-28">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{clubEvents.length ? "КЛУБЫН ЭВЕНТҮҮД" : "БУСАД КЛУБЫН ЭВЕНТҮҮД"}</p>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">
                  {upcoming.length || !clubEvents.length ? "Удахгүй болох." : "Болж өнгөрсөн."}
                </h2>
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
          </section>}

          {/* Reviews: written by members of this club */}
          {(reviews.length > 0 || isMember) && (
            <section id="reviews" className="scroll-mt-28">
              <Reveal>
                <p className="eyebrow">СЭТГЭГДЭЛ</p>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-black leading-none tracking-[-0.055em]">Гишүүд юу гэж хэлдэг вэ.</h2>
              </Reveal>
              {isMember && (
                <div className="mt-8">
                  <ReviewForm clubId={data.id} mine={myReview} />
                </div>
              )}
              {reviews.length > 0 && (
                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  {reviews.slice(0, 6).map((r, i) => (
                    <Reveal key={r.id} delay={i * 80} className={i === 0 ? "md:col-span-2" : ""}>
                      <ReviewCard review={r} clubName={p.name} />
                    </Reveal>
                  ))}
                </div>
              )}
            </section>
          )}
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
              {[...p.requirements.filter((r) => r.trim()), ...(qCount ? [`${qCount} асуулттай анкет бөглөх`] : []), ...(data.form.deadline && open ? [`Анкет авах хугацаа: ${data.form.deadline.replaceAll("-", ".")} хүртэл`] : [])].map((c, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#1d3fae] text-[10px] text-white">✓</span>
                  {c}
                </li>
              ))}
            </ul>
            {joinState.href ? (
              <Link href={joinState.href} className="btn mt-6 w-full">{joinState.href.endsWith("/apply") ? "Анкет бөглөх" : joinState.label}</Link>
            ) : (
              <button disabled className="btn mt-6 w-full">{joinState.label}</button>
            )}
            {open && !signedIn && !applied && !isMember && (
              <p className="mt-2 text-center text-xs text-mute">Анкет бөглөхийн тулд нэвтэрнэ үү.</p>
            )}

            <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
              <div className="flex">
                {avatars.map((a) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={a} src={a} alt="" className="-ml-2 size-8 rounded-full border-2 border-white object-cover first:ml-0" />
                ))}
              </div>
              <p className="text-sm text-mute">
                <span className="font-semibold text-ink">{data.members}</span> гишүүн нэгдсэн
              </p>
            </div>
            {Object.values(p.socials).some((v) => v.trim()) && (
              <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
                <p className="text-sm text-mute">Сошиал</p>
                <SocialLinks socials={p.socials} />
              </div>
            )}
          </Reveal>
        </aside>
      </div>
    </>
  );
}
