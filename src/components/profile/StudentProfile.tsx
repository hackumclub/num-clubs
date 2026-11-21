"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ClubCard from "@/components/ClubCard";
import ClubLogo from "@/components/ClubLogo";
import EventCard from "@/components/EventCard";
import Reveal from "@/components/Reveal";
import { cancelRegistrationAction, withdrawApplicationAction } from "@/lib/actions/club-public";
import { applicationStateMeta, statusMeta } from "@/lib/club-ops";
import { fmtDay } from "@/lib/dates";
import type { Club, EventWithClub, MemberStatus, MyApplication } from "@/types/club";
import { EmptyState, SectionTitle, StatTile } from "./ui";

type MyClub = Club & { memberStatus: string; memberRole: string };

export default function StudentProfile({ applications, clubs, registrations, compact }: {
  applications: MyApplication[]; clubs: MyClub[]; registrations: EventWithClub[]; compact?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const shownApps = applications.filter((a) => a.state !== "withdrawn");
  const waiting = shownApps.filter((a) => a.state === "pending").length;
  const now = new Date().toISOString();
  const upcoming = registrations.filter((e) => e.startsAt >= now);

  async function run(id: string, fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(id);
    setError("");
    const res = await fn().catch(() => ({ ok: false, error: "Сервертэй холбогдож чадсангүй." }));
    setBusy(null);
    if (!res.ok) setError(res.error ?? "Алдаа гарлаа.");
    else router.refresh();
  }

  if (compact && !shownApps.length && !clubs.length && !registrations.length) return null;

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 px-6 py-14 md:py-20">
      {!compact && (
        <Reveal className="grid grid-cols-3 gap-3 md:gap-4">
          <StatTile label="Миний клуб" value={clubs.length} />
          <StatTile label="Удахгүй эвент" value={upcoming.length} />
          <StatTile label="Хүлээгдэж буй хүсэлт" value={waiting} />
        </Reveal>
      )}
      {error && <p role="alert" className="notice-error rounded-2xl p-4 text-sm">{error}</p>}

      {(shownApps.length > 0 || !compact) && (
        <section>
          <SectionTitle kicker="ЭЛСЭХ ХҮСЭЛТ" title="Миний хүсэлтүүд." />
          {shownApps.length ? (
            <Reveal className="surface divide-y divide-line">
              {shownApps.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center gap-4 p-4 md:px-6">
                  <ClubLogo club={{ name: a.clubName, logo: a.clubLogo }} size={40} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/clubs/${a.clubSlug}`} className="font-semibold hover:underline">{a.clubName}</Link>
                    <p className="text-xs text-mute">Илгээсэн: {fmtDay(a.submittedAt)}</p>
                  </div>
                  {a.state === "pending" && (
                    <button type="button" disabled={busy === a.id} onClick={() => void run(a.id, () => withdrawApplicationAction(a.id))} className="link-btn">
                      Буцаах
                    </button>
                  )}
                  <span className={`pill ${applicationStateMeta[a.state].pill}`}>{applicationStateMeta[a.state].label}</span>
                </div>
              ))}
            </Reveal>
          ) : (
            <EmptyState text="Та одоогоор анкет илгээгээгүй байна." href="/clubs" cta="Клуб хайх" />
          )}
        </section>
      )}

      {(clubs.length > 0 || !compact) && (
        <section>
          <SectionTitle kicker="ГИШҮҮНЧЛЭЛ" title="Миний клубууд." href="/clubs" linkLabel="Клуб хайх" />
          {clubs.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {clubs.map((c) => (
                <ClubCard key={c.id} club={c} note={`${c.memberRole} · ${statusMeta[c.memberStatus as MemberStatus]?.label ?? c.memberStatus}`} />
              ))}
            </div>
          ) : (
            <EmptyState text="Та одоогоор ямар ч клубт элсээгүй байна." href="/clubs" cta="Клуб хайх" />
          )}
        </section>
      )}

      {(registrations.length > 0 || !compact) && (
        <section>
          <SectionTitle kicker="КАЛЕНДАРЬ" title="Бүртгүүлсэн эвентүүд." href="/events" linkLabel="Бүх эвентүүд" />
          {registrations.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {registrations.map((e) => (
                <div key={e.id} className="flex flex-col gap-2">
                  <EventCard event={e} registered />
                  {e.startsAt >= now && (
                    <button type="button" disabled={busy === e.id} onClick={() => void run(e.id, () => cancelRegistrationAction(e.id))} className="link-btn self-start">
                      Бүртгэл цуцлах
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="Бүртгүүлсэн эвент алга." href="/events" cta="Эвент хайх" />
          )}
        </section>
      )}
    </div>
  );
}
