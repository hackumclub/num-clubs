"use client";
import Link from "next/link";
import { useState } from "react";
import ClubCard from "@/components/ClubCard";
import EventCard from "@/components/EventCard";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import { clubs, events, getClub } from "@/lib/data";
import { EmptyState, SectionTitle, StatTile } from "./ui";

// Demo data: what a regular signed-up student has done so far.
const applications = [
  { clubId: "robotics", date: "2026.10.09", state: "wait" as const },
  { clubId: "chess", date: "2026.10.02", state: "ok" as const },
  { clubId: "photo", date: "2026.09.21", state: "no" as const },
];
const stateLabel = { ok: "Зөвшөөрсөн", wait: "Хүлээгдэж буй", no: "Татгалзсан" };

export default function StudentProfile() {
  const [mine, setMine] = useState(clubs.slice(0, 3));
  const [regs, setRegs] = useState(events.slice(0, 3));
  const waiting = applications.filter((a) => a.state === "wait").length;

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 px-6 py-14 md:py-20">
      <Reveal className="grid grid-cols-3 gap-3 md:gap-4">
        <StatTile label="Миний клуб" value={mine.length} />
        <StatTile label="Бүртгүүлсэн эвент" value={regs.length} />
        <StatTile label="Хүлээгдэж буй хүсэлт" value={waiting} note="3 хоногт хариу" />
      </Reveal>

      <section>
        <SectionTitle kicker="ЭЛСЭХ ХҮСЭЛТ" title="Миний хүсэлтүүд." />
        <Reveal className="surface divide-y divide-line">
          {applications.map((a) => {
            const club = getClub(a.clubId)!;
            return (
              <div key={a.clubId} className="flex items-center gap-4 p-4 md:px-6">
                <ClubLogo club={club} size={40} />
                <div className="min-w-0 flex-1">
                  <Link href={`/clubs/${club.id}`} className="font-semibold hover:underline">{club.name}</Link>
                  <p className="text-xs text-mute">Илгээсэн: {a.date}</p>
                </div>
                <span className={`pill pill-${a.state}`}>{stateLabel[a.state]}</span>
              </div>
            );
          })}
        </Reveal>
      </section>

      <section>
        <SectionTitle kicker="ГИШҮҮНЧЛЭЛ" title="Миний клубууд." href="/clubs" linkLabel="Клуб нэмэх" />
        {mine.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {mine.map((c) => (
              <ClubCard key={c.id} club={c} onLeave={() => setMine(mine.filter((x) => x.id !== c.id))} />
            ))}
          </div>
        ) : (
          <EmptyState text="Та одоогоор ямар ч клубт элсээгүй байна." href="/clubs" cta="Клуб хайх" />
        )}
      </section>

      <section>
        <SectionTitle kicker="КАЛЕНДАРЬ" title="Бүртгүүлсэн эвентүүд." href="/events" linkLabel="Бүх эвентүүд" />
        {regs.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {regs.map((e) => (
              <EventCard key={e.id} event={e} onCancel={() => setRegs(regs.filter((x) => x.id !== e.id))} />
            ))}
          </div>
        ) : (
          <EmptyState text="Бүртгүүлсэн эвент алга." href="/events" cta="Эвент хайх" />
        )}
      </section>
    </div>
  );
}
