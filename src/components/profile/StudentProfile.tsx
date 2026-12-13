"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ClubCard from "@/components/ClubCard";
import ClubLogo from "@/components/ClubLogo";
import EventCard from "@/components/EventCard";
import Reveal from "@/components/Reveal";
import { cancelRegistrationAction, withdrawApplicationAction } from "@/lib/actions/club-public";
import { applicationStateMeta } from "@/lib/club-ops";
import { useT } from "@/i18n/client";
import { fmtDay } from "@/lib/dates";
import type { Club, EventWithClub, MemberStatus, MyApplication } from "@/types/club";
import { EmptyState, SectionTitle, StatTile } from "./ui";

type MyClub = Club & { memberStatus: string; memberRole: string };

export default function StudentProfile({ applications, clubs, registrations, compact }: {
  applications: MyApplication[]; clubs: MyClub[]; registrations: EventWithClub[]; compact?: boolean;
}) {
  const router = useRouter();
  const T = useT();
  const t = T.profile;
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const shownApps = applications.filter((a) => a.state !== "withdrawn");
  const waiting = shownApps.filter((a) => a.state === "pending").length;
  const now = new Date().toISOString();
  const upcoming = registrations.filter((e) => e.startsAt >= now);

  async function run(id: string, fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(id);
    setError("");
    const res = await fn().catch(() => ({ ok: false, error: t.network }));
    setBusy(null);
    if (!res.ok) setError(res.error ?? t.error);
    else router.refresh();
  }

  if (compact && !shownApps.length && !clubs.length && !registrations.length) return null;

  return (
    <div className="mx-auto max-w-[1200px] space-y-14 px-5 py-12 sm:px-6 md:space-y-16 md:py-16">
      {!compact && (
        <Reveal className="grid grid-cols-3 gap-3 md:gap-4">
          <StatTile label={t.myClubs} value={clubs.length} />
          <StatTile label={t.upcoming} value={upcoming.length} />
          <StatTile label={t.pending} value={waiting} />
        </Reveal>
      )}
      {error && <p role="alert" className="notice-error rounded-2xl p-4 text-sm">{error}</p>}

      {(shownApps.length > 0 || !compact) && (
        <section>
          <SectionTitle kicker={t.requestsKicker} title={t.requestsTitle} />
          {shownApps.length ? (
            <Reveal className="surface divide-y divide-line">
              {shownApps.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center gap-4 p-4 md:px-6">
                  <ClubLogo club={{ name: a.clubName, logo: a.clubLogo }} size={40} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/clubs/${a.clubSlug}`} className="font-semibold hover:underline">{a.clubName}</Link>
                    <p className="text-xs text-mute">{t.sent(fmtDay(a.submittedAt))}</p>
                  </div>
                  {a.state === "pending" && (
                    <button type="button" disabled={busy === a.id} onClick={() => void run(a.id, () => withdrawApplicationAction(a.id))} className="link-btn">
                      {t.withdraw}
                    </button>
                  )}
                  <span className={`pill ${applicationStateMeta[a.state].pill}`}>{T.appState[a.state]}</span>
                </div>
              ))}
            </Reveal>
          ) : (
            <EmptyState text={t.noApps} href="/clubs" cta={t.findClub} />
          )}
        </section>
      )}

      {(clubs.length > 0 || !compact) && (
        <section>
          <SectionTitle kicker={t.membershipKicker} title={t.myClubsTitle} href="/clubs" linkLabel={t.findClub} />
          {clubs.length ? (
            <div className="grid gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
              {clubs.map((c) => (
                <ClubCard key={c.id} club={c} note={`${c.memberRole} · ${T.memberStatus[c.memberStatus as MemberStatus] ?? c.memberStatus}`} />
              ))}
            </div>
          ) : (
            <EmptyState text={t.noClubs} href="/clubs" cta={t.findClub} />
          )}
        </section>
      )}

      {(registrations.length > 0 || !compact) && (
        <section>
          <SectionTitle kicker={t.calendarKicker} title={t.registrationsTitle} href="/events" linkLabel={t.allEvents} />
          {registrations.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {registrations.map((e) => (
                <div key={e.id} className="flex flex-col gap-2">
                  <EventCard event={e} registered />
                  {e.startsAt >= now && (
                    <button type="button" disabled={busy === e.id} onClick={() => void run(e.id, () => cancelRegistrationAction(e.id))} className="link-btn self-start">
                      {t.cancelRegistration}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text={t.noRegistrations} href="/events" cta={t.findEvent} />
          )}
        </section>
      )}
    </div>
  );
}
