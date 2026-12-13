import Link from "next/link";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import { attendees, meetingCounts, memberCount } from "@/lib/club-ops";
import type { Club, ClubState } from "@/types/club";
import { SectionTitle, StatTile } from "./ui";
import { getDict } from "@/i18n/server";

/** Summary of the club this person runs. Decisions are made in the club dashboard. */
export default async function PresidentProfile({ club, state: s }: { club: Club; state: ClubState }) {
  const T = await getDict();
  const t = T.profile;
  const now = new Date().toISOString();
  const upcoming = s.events.filter((e) => e.startsAt >= now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const pending = s.applications.filter((a) => a.state === "pending");
  const active = s.members.filter((m) => m.status === "active").length;
  const people = attendees(s.members, false);
  const rates = s.meetings.slice(0, 4).map((m) => meetingCounts(m, people).rate).filter((r): r is number => r !== null);
  const avg = rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : null;

  return (
    <div className="mx-auto max-w-[1200px] space-y-14 px-5 pt-12 sm:px-6 md:space-y-16 md:pt-16">
      <Reveal className="surface flex flex-col gap-5 p-5 md:flex-row md:items-center md:p-7">
        <ClubLogo club={club} size={72} />
        <div className="flex-1">
          <p className="eyebrow">{t.myClubKicker}</p>
          <h2 className="mt-2 font-display text-2xl font-black md:text-3xl">{club.name}</h2>
          {club.desc && <p className="mt-2 max-w-[60ch] text-mute">{club.desc}</p>}
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col">
          <Link href="/club-admin" className="btn h-11 !py-0">{T.nav.clubDash}</Link>
          <Link href={`/clubs/${club.slug}`} className="btn-ghost h-11 !py-0">{t.publicPage}</Link>
        </div>
      </Reveal>

      <Reveal className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatTile label={t.members} value={memberCount(s)} note={t.activeCount(active)} />
        <StatTile label={t.newRequests} value={pending.length} note={s.form.open ? t.recruitOpen : t.recruitClosed} />
        <StatTile label={t.upcoming} value={upcoming.length} />
        <StatTile label={t.avgAttendance} value={avg === null ? "—" : `${avg}%`} note={t.recentMeetings} />
      </Reveal>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionTitle kicker={t.admissionKicker} title={t.newRequestsTitle} href="/club-admin#requests" linkLabel={t.decide} />
          <div className="space-y-3">
            {pending.slice(0, 4).map((r) => {
              const why = r.answers.find((a) => a.core === "motivation");
              return (
                <Reveal key={r.id} className="surface p-5">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-xs text-mute">{r.school}</p>
                  {why && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mute">“{String(why.value)}”</p>}
                </Reveal>
              );
            })}
            {!pending.length && <p className="surface p-6 text-center text-sm text-mute">{t.noRequests}</p>}
          </div>
        </section>

        <section>
          <SectionTitle kicker={t.clubEventsKicker} title={t.soonTitle} href="/club-admin#events" linkLabel={t.addEvent} />
          <Reveal className="surface divide-y divide-line">
            {upcoming.map((e) => {
              const pct = Math.min(100, Math.round((e.taken / e.seats) * 100));
              return (
                <Link key={e.id} href={`/events/${e.id}`} className="block p-5 transition-colors hover:bg-wash/60">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-semibold">{e.title}</p>
                    <p className="shrink-0 text-xs text-mute">{e.date}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wash">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="w-20 text-right text-xs text-mute">{e.taken}/{e.seats}</p>
                  </div>
                </Link>
              );
            })}
            {!upcoming.length && <p className="p-6 text-center text-sm text-mute">{t.noUpcoming}</p>}
          </Reveal>
        </section>
      </div>
    </div>
  );
}
