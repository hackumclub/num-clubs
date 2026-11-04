"use client";
import Link from "next/link";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import { presidentClubId } from "@/lib/data";
import { useClubState, useClubView } from "@/hooks/use-club";
import { approve, attendees, meetingCounts, memberCount, parseLocal, setApplicationState, takenSeats } from "@/lib/club-ops";
import { useClubStore } from "@/stores/club.store";
import { SectionTitle, StatTile } from "./ui";

export default function PresidentProfile() {
  const club = useClubView(presidentClubId);
  const s = useClubState(presidentClubId);
  const update = useClubStore((st) => st.update);
  const now = new Date();
  const upcoming = s.events
    .filter((e) => parseLocal(e.date) >= now)
    .sort((a, b) => parseLocal(a.date).getTime() - parseLocal(b.date).getTime());
  const pending = s.applications.filter((a) => a.state === "pending");
  const active = s.members.filter((m) => m.status === "active").length;
  const people = attendees(s.members, false);
  const rates = s.meetings.slice(0, 4).map((m) => meetingCounts(m, people).rate).filter((r): r is number => r !== null);
  const avg = rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : null;

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 px-6 py-14 md:py-20">
      {/* The club this person runs */}
      <Reveal className="surface flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
        <ClubLogo club={club} size={72} />
        <div className="flex-1">
          <p className="eyebrow">МИНИЙ УДИРДАЖ БУЙ КЛУБ</p>
          <h2 className="mt-2 text-3xl font-black tracking-[-0.04em]">{club.name}</h2>
          <p className="mt-2 max-w-[60ch] text-mute">{club.desc}</p>
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col">
          <Link href="/club-admin" className="btn !py-2">Клубын самбар</Link>
          <Link href={`/clubs/${club.id}`} className="btn-ghost !py-2">Нийтийн хуудас</Link>
        </div>
      </Reveal>

      <Reveal className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatTile label="Гишүүд" value={memberCount(s)} note={`${active} идэвхтэй`} />
        <StatTile label="Шинэ хүсэлт" value={pending.length} note={s.form.open ? "Элсэлт нээлттэй" : "Элсэлт хаалттай"} />
        <StatTile label="Удахгүй эвент" value={upcoming.length} />
        <StatTile label="Дундаж ирц" value={avg === null ? "—" : `${avg}%`} note="Сүүлийн хурлууд" />
      </Reveal>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionTitle kicker="ЭЛСЭЛТ" title="Шинэ хүсэлтүүд." href="/club-admin#requests" linkLabel="Бүгдийг харах" />
          <div className="space-y-3">
            {pending.slice(0, 4).map((r) => (
              <Reveal key={r.id} className="surface p-5">
                <p className="font-semibold">{r.name}</p>
                <p className="text-xs text-mute">{r.school}</p>
                {r.answers.find((a) => a.core === "motivation") && (
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mute">“{String(r.answers.find((a) => a.core === "motivation")?.value)}”</p>
                )}
                <div className="mt-4 flex gap-2">
                  <button onClick={() => update(presidentClubId, (st) => approve(st, r.id))} className="btn flex-1 !py-2 !text-sm">Зөвшөөрөх</button>
                  <button onClick={() => update(presidentClubId, (st) => setApplicationState(st, r.id, "no"))} className="btn-ghost flex-1 !py-2 !text-sm">Татгалзах</button>
                </div>
              </Reveal>
            ))}
            {!pending.length && <p className="surface p-6 text-center text-sm text-mute">Шийдвэрлэх хүсэлт алга.</p>}
          </div>
        </section>

        <section>
          <SectionTitle kicker="КЛУБЫН ЭВЕНТҮҮД" title="Удахгүй." href="/club-admin#events" linkLabel="Эвент нэмэх" />
          <Reveal className="surface divide-y divide-line">
            {upcoming.map((e) => {
              const taken = takenSeats(e, s.registrations[e.id]);
              const pct = Math.min(100, Math.round((taken / e.seats) * 100));
              return (
                <Link key={e.id} href={`/events/${e.id}`} className="block p-5 transition-colors hover:bg-wash/60">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-semibold">{e.title}</p>
                    <p className="shrink-0 text-xs text-mute">{e.date}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wash">
                      <div className="h-full rounded-full bg-[#2858d9]" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="w-20 text-right text-xs text-mute">{taken}/{e.seats}</p>
                  </div>
                </Link>
              );
            })}
            {!upcoming.length && <p className="p-6 text-center text-sm text-mute">Удахгүй болох эвент алга.</p>}
          </Reveal>
        </section>
      </div>
    </div>
  );
}
