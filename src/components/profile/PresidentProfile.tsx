"use client";
import Link from "next/link";
import { useState } from "react";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import { events, getClub, joinRequests, presidentClubId } from "@/lib/data";
import { SectionTitle, StatTile } from "./ui";

export default function PresidentProfile() {
  const club = getClub(presidentClubId)!;
  const clubEvents = events.filter((e) => e.clubId === club.id);
  const [reqs, setReqs] = useState(joinRequests);
  const pending = reqs.filter((r) => r.state === "pending");
  const approved = reqs.filter((r) => r.state === "ok").length;
  const decide = (id: number, state: "ok" | "no") => setReqs(reqs.map((r) => (r.id === id ? { ...r, state } : r)));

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
        <StatTile label="Гишүүд" value={club.members + approved} note={approved ? `+${approved} өнөөдөр` : undefined} />
        <StatTile label="Шинэ хүсэлт" value={pending.length} />
        <StatTile label="Удахгүй эвент" value={clubEvents.length} />
        <StatTile label="Эвентийн бүртгэл" value={clubEvents.reduce((s, e) => s + e.taken, 0)} />
      </Reveal>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionTitle kicker="ЭЛСЭЛТ" title="Шинэ хүсэлтүүд." href="/club-admin" linkLabel="Бүгдийг харах" />
          <div className="space-y-3">
            {reqs.map((r) => (
              <Reveal key={r.id} className="surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-xs text-mute">{r.school}</p>
                  </div>
                  {r.state !== "pending" && (
                    <span className={`pill ${r.state === "ok" ? "pill-ok" : "pill-no"}`}>{r.state === "ok" ? "Зөвшөөрсөн" : "Татгалзсан"}</span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-mute">“{r.why}”</p>
                {r.state === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => decide(r.id, "ok")} className="btn flex-1 !py-2 !text-sm">Зөвшөөрөх</button>
                    <button onClick={() => decide(r.id, "no")} className="btn-ghost flex-1 !py-2 !text-sm">Татгалзах</button>
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle kicker="КЛУБЫН ЭВЕНТҮҮД" title="Удахгүй." href="/club-admin" linkLabel="Эвент нэмэх" />
          <Reveal className="surface divide-y divide-line">
            {clubEvents.map((e) => {
              const pct = Math.round((e.taken / e.seats) * 100);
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
                    <p className="w-20 text-right text-xs text-mute">{e.taken}/{e.seats}</p>
                  </div>
                </Link>
              );
            })}
          </Reveal>
        </section>
      </div>
    </div>
  );
}
