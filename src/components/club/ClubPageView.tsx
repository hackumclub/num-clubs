import Link from "next/link";
import { heroBackground, visibleQuestions } from "@/lib/club-ops";
import { getDict } from "@/i18n/server";
import { fmtDay, todayLocal } from "@/lib/dates";
import { clubImageUrl } from "@/lib/storage/paths";
import EventCard from "@/components/EventCard";
import ReviewCard from "@/components/ReviewCard";
import ReviewForm from "@/components/club/ReviewForm";
import SocialLinks from "@/components/SocialLinks";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import Split from "@/components/motion/Split";
import RevealGroup from "@/components/motion/RevealGroup";
import TiltCard from "@/components/motion/TiltCard";
import type { EventWithClub, MyApplication, PublicClub } from "@/types/club";

const avatars = ["/assets/ba5c1.png", "/assets/f269c.png", "/assets/ae714.png"];

// Only http(s) links; a bare "example.com" gets https:// added (same rule as SocialLinks).
const safeUrl = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim().replace(/^[a-z]+:/i, "")}`);
const hostOf = (u: string) => { try { return new URL(safeUrl(u)).host.replace(/^www\./, ""); } catch { return u; } };

type Props = {
  club: PublicClub;
  myApplication: MyApplication | null;
  signedIn: boolean;
  isMember: boolean;
  /** Other clubs' upcoming events, shown when this club has none. */
  suggested: EventWithClub[];
};

/** Public club page. Everything comes from Supabase (see getPublicClub). */
export default async function ClubPageView({ club: data, myApplication, signedIn, isMember, suggested }: Props) {
  const p = data.profile;
  const T = await getDict();
  const t = T.club;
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
  const website = p.socials.website.trim();

  const stats = [
    { value: data.members, label: t.statMembers },
    { value: years ? t.years(years) : t.isNew, label: t.since(p.founded) },
    { value: upcoming.length, label: t.statUpcoming },
    rating ? { value: `★ ${rating}`, label: t.reviews(reviews.length) } : { value: posts.length, label: t.news },
  ];

  const joinState = isMember
    ? { label: t.isMember, href: null }
    : applied
      ? { label: t.application(T.appState[applied.state]), href: "/profile" }
      : open
        ? { label: t.join, href: `/clubs/${data.slug}/apply` }
        : { label: t.closed, href: null };

  return (
    <>
      {/* Hero */}
      <section className="px-2 pt-2 md:px-4">
        <div className="hero-panel relative isolate overflow-hidden rounded-[32px] px-5 pb-8 pt-7 text-white sm:px-8 md:rounded-[40px] md:px-12 md:pb-12 md:pt-10">
          <div aria-hidden="true" className="absolute inset-0 -z-10" style={heroBackground(clubImageUrl(p.cover), p.theme)} />
          {!p.cover && <div className="hero-glow hero-glow-one" />}

          <div className="relative z-10 mx-auto max-w-[1200px]">
            <Link href="/clubs" className="hero-entrance inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-white">
              <span aria-hidden="true">←</span> {t.allClubs}
            </Link>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-end lg:gap-10">
              <div>
                <div className="hero-entrance flex items-center gap-4">
                  <span className="rounded-[18px] bg-white/95 p-1 shadow-[0_12px_30px_-12px_rgb(0_0_0/0.8)]">
                    <ClubLogo club={club} size={56} />
                  </span>
                  <p className="text-sm font-bold text-white/80 md:text-base">
                    {[p.category, p.school].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <h1 className="hero-entrance mt-5 max-w-[16ch] font-display text-[clamp(36px,6vw,80px)] font-black leading-[0.98] tracking-[-0.02em]">
                  {p.name}
                </h1>
                <p className="hero-entrance mt-4 max-w-[52ch] text-base leading-relaxed text-white/85 md:text-lg">{p.desc}</p>
                <div className="hero-entrance mt-5 flex flex-wrap gap-2">
                  {p.tags.map((tag) => (
                    <span key={tag} className="inline-flex h-8 items-center rounded-full border border-white/25 bg-white/10 px-3 text-sm font-bold">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="hero-entrance mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {joinState.href ? (
                    <Link href={joinState.href} className="btn-white h-12 rounded-full px-6 text-[15px]">
                      {joinState.label} <span aria-hidden="true">↗</span>
                    </Link>
                  ) : (
                    <span className="btn-white pointer-events-none h-12 rounded-full px-6 text-[15px] opacity-75">{joinState.label}</span>
                  )}
                  {website && (
                    <a href={safeUrl(website)} target="_blank" rel="noopener noreferrer" className="btn-glass h-12 rounded-full px-6 text-[15px]">
                      <svg aria-hidden viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current stroke-2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
                      {t.website} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <a href="#events" className="btn-glass h-12 rounded-full px-6 text-[15px]">{t.seeEvents}</a>
                </div>
              </div>

              <dl className="hero-entrance glass-dark grid grid-cols-2 gap-px overflow-hidden rounded-[24px] bg-white/10">
                {stats.map((st) => (
                  <div key={st.label} className="bg-white/[0.04] p-4 md:p-5">
                    <dt className="sr-only">{st.label}</dt>
                    <dd>
                      <p className="font-display text-2xl font-black tracking-tight md:text-3xl">{st.value}</p>
                      <p className="mt-1 text-xs font-semibold text-white/75">{st.label}</p>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_340px] lg:gap-12">
        <div className="min-w-0 space-y-16 md:space-y-20">
          {/* Posts and notices */}
          {posts.length > 0 && (
            <section id="news" className="scroll-mt-28">
              <div>
                <p className="eyebrow">{t.newsKicker}</p>
                <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">{t.newsTitle}</Split>
              </div>
              <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2">
                {posts.map((post, i) => (
                  <Reveal key={post.id} delay={i * 60} className={post.pinned && i === 0 ? "md:col-span-2" : ""}>
                    <article className="card h-full overflow-hidden">
                      {post.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img loading="lazy" decoding="async" src={clubImageUrl(post.image)} alt="" className={`w-full object-cover ${post.pinned && i === 0 ? "h-56" : "h-40"}`} />
                      )}
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
                          <span className={`pill ${post.kind === "notice" ? "pill-wait" : "pill-info"}`}>{T.postKind[post.kind]}</span>
                          {post.pinned && <span className="pill pill-off">{t.pinned}</span>}
                          <span className="ml-auto">{fmtDay(post.createdAt)}</span>
                        </div>
                        <h3 className="mt-3 font-display text-lg font-black leading-snug md:text-xl">{post.title}</h3>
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
            <div>
              <p className="eyebrow">{t.aboutKicker}</p>
                <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">{t.aboutTitle}</Split>
            </div>
            <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2">
              <Reveal className="surface relative h-full overflow-hidden p-5 md:p-6">
                <p className="text-sm font-bold text-mute">{t.goal}</p>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed">{p.desc}</p>
              </Reveal>
              {p.vision && (
                <Reveal delay={80} className="surface relative h-full overflow-hidden p-5 md:p-6">
                  <p className="text-sm font-bold text-mute">{t.vision}</p>
                  <p className="mt-3 whitespace-pre-wrap leading-relaxed">{p.vision}</p>
                </Reveal>
              )}
            </div>
          </section>

          {/* Activities */}
          {p.activities.length > 0 && (
            <section>
              <div>
                <p className="eyebrow">{t.activitiesKicker}</p>
                <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">{t.activitiesTitle}</Split>
              </div>
              <RevealGroup className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:mt-8 xl:grid-cols-3">
                {p.activities.filter((a) => a.title.trim()).map((a, i) => (
                  <TiltCard key={i} className="h-full rounded-[22px]">
                    <div className="card h-full overflow-hidden p-4 sm:p-5">
                      <span className="num-badge">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="mt-3 font-display font-black tracking-tight sm:text-lg">{a.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-mute">{a.body}</p>
                    </div>
                  </TiltCard>
                ))}
              </RevealGroup>
            </section>
          )}

          {/* Events */}
          {shown.length > 0 && <section id="events" className="scroll-mt-28">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{clubEvents.length ? t.clubEvents : t.otherEvents}</p>
                <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">
                  {upcoming.length || !clubEvents.length ? t.upcomingTitle : t.pastTitle}
                </Split>
              </div>
              <Link href="/events" className="text-[15px] font-bold underline decoration-2 underline-offset-4 hover:decoration-4">
                {t.allEvents} →
              </Link>
            </div>
            <RevealGroup className="mt-6 grid gap-6 md:mt-8 md:grid-cols-2">
              {shown.map((e) => <EventCard key={e.id} event={e} />)}
            </RevealGroup>
          </section>}

          {/* Reviews: written by members of this club */}
          {(reviews.length > 0 || isMember) && (
            <section id="reviews" className="scroll-mt-28">
              <div>
                <p className="eyebrow">{t.reviewsKicker}</p>
                <Split as="h2" className="mt-2 font-display text-[clamp(28px,3.6vw,40px)] font-black leading-tight">{t.reviewsTitle}</Split>
              </div>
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
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Reveal className="surface relative overflow-hidden p-5 md:p-6">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${open ? "bg-[#e3f9e5] text-[#17692a]" : "bg-wash text-mute"}`}>
              <span aria-hidden="true" className={`size-1.5 rounded-full ${open ? "bg-leaf" : "bg-mute"}`} />
              {open ? t.open : t.closed}
            </span>
            <h2 className="mt-3 font-display text-xl font-black tracking-tight md:text-2xl">{t.joinTitle}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[...p.requirements.filter((r) => r.trim()), ...(qCount ? [t.questions(qCount)] : []), ...(data.form.deadline && open ? [t.deadline(data.form.deadline.replaceAll("-", "."))] : [])].map((c, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-[10px] text-white">✓</span>
                  {c}
                </li>
              ))}
            </ul>
            {joinState.href ? (
              <Link href={joinState.href} className="btn mt-5 w-full">{joinState.href.endsWith("/apply") ? t.fillForm : joinState.label}</Link>
            ) : (
              <button disabled className="btn mt-5 w-full">{joinState.label}</button>
            )}
            {open && !signedIn && !applied && !isMember && (
              <p className="mt-2 text-center text-xs text-mute">{t.signInToApply}</p>
            )}

            <div className="mt-5 flex items-center gap-3 border-t border-line pt-5">
              <div className="flex">
                {avatars.map((a) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img loading="lazy" decoding="async" key={a} src={a} alt="" className="-ml-2 size-8 rounded-full border-2 border-white object-cover first:ml-0" />
                ))}
              </div>
              <p className="text-sm text-mute">
                <span className="font-semibold text-ink">{data.members}</span> {t.joined}
              </p>
            </div>
            {website && (
              <a href={safeUrl(website)} target="_blank" rel="noopener noreferrer"
                className="group mt-4 flex items-center gap-3 rounded-2xl border border-line bg-wash/60 p-3 transition-colors hover:border-brand/40">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-2 text-white">
                  <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-faint">{t.website}</span>
                  <span className="block break-all text-sm font-bold leading-snug">{hostOf(website)}</span>
                </span>
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-line transition-transform group-hover:-rotate-45 dark:bg-white/10">→</span>
              </a>
            )}
            {Object.values(p.socials).some((v) => v.trim()) && (
              <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
                <p className="text-sm text-mute">{t.socials}</p>
                <SocialLinks socials={p.socials} websiteLabel={t.website} />
              </div>
            )}
          </Reveal>
        </aside>
      </div>
    </>
  );
}
