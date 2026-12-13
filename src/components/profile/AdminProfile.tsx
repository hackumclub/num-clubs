import Link from "next/link";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import type { Club, EventWithClub } from "@/types/club";
import { SectionTitle, StatTile } from "./ui";
import { getDict } from "@/i18n/server";

export default async function AdminProfile({ clubs, events }: { clubs: Club[]; events: EventWithClub[] }) {
  const T = await getDict();
  const t = T.profile;
  const pending = clubs.filter((c) => c.status === "pending");
  const now = new Date().toISOString();
  const upcoming = events.filter((e) => e.startsAt >= now);
  const bySchool = [...new Set(clubs.map((c) => c.school).filter(Boolean))].map((s) => ({ school: s, count: clubs.filter((c) => c.school === s).length }));
  const max = Math.max(1, ...bySchool.map((s) => s.count));

  return (
    <div className="mx-auto max-w-[1200px] space-y-14 px-5 py-12 sm:px-6 md:space-y-16 md:py-16">
      <Reveal className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatTile label={t.totalClubs} value={clubs.length} />
        <StatTile label={t.totalMembers} value={clubs.reduce((s, c) => s + c.members, 0)} />
        <StatTile label={t.unpublished} value={pending.length} />
        <StatTile label={t.upcoming} value={upcoming.length} />
      </Reveal>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionTitle kicker={t.unpublishedKicker} title={t.unpublishedTitle} href="/admin" linkLabel={T.nav.adminDash} />
          {pending.length ? (
            <div className="space-y-3">
              {pending.map((c) => (
                <Reveal key={c.id} className="surface flex flex-wrap items-center gap-4 p-5">
                  <ClubLogo club={c} size={44} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/clubs/${c.slug}`} className="font-semibold hover:underline">{c.name}</Link>
                    <p className="text-xs text-mute">{c.category} · {c.school} · {t.membersCount(c.members)}</p>
                  </div>
                  <Link href="/admin" className="btn h-10 !py-0 !text-sm">{t.review}</Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="surface p-6 text-mute">{t.allPublished}</Reveal>
          )}
        </section>

        <section>
          <SectionTitle kicker={t.bySchoolKicker} title={t.bySchoolTitle} />
          <Reveal className="surface space-y-3 p-6">
            {bySchool.map((s) => (
              <div key={s.school} className="flex items-center gap-4 text-sm">
                <span className="w-28 shrink-0 text-mute">{s.school}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-wash">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${(s.count / max) * 100}%` }} />
                </div>
                <span className="w-6 text-right font-semibold">{s.count}</span>
              </div>
            ))}
            {!bySchool.length && <p className="text-sm text-mute">{t.none}</p>}
          </Reveal>
        </section>
      </div>
    </div>
  );
}
