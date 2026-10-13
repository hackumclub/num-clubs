"use client";
import Link from "next/link";
import { useState } from "react";
import ClubLogo from "@/components/ClubLogo";
import Reveal from "@/components/Reveal";
import { clubs as seed, events, schools } from "@/lib/data";
import { SectionTitle, StatTile } from "./ui";

// Demo activity feed for the admin.
const activity = [
  { when: "10 мин", text: "Hackum students club шинэ эвент нэмлээ: Pitch Night" },
  { when: "1 цаг", text: "Бүжгийн клуб баталгаажуулалт хүсэлт илгээлээ" },
  { when: "3 цаг", text: "14 шинэ оюутан бүртгүүллээ" },
  { when: "Өчигдөр", text: "Шатрын клубын Quiz Night дүүрлээ" },
];

export default function AdminProfile() {
  const [clubs, setClubs] = useState(seed);
  const pending = clubs.filter((c) => c.status === "Хүлээгдэж буй");
  const approve = (id: string) => setClubs(clubs.map((c) => (c.id === id ? { ...c, status: "Идэвхтэй" } : c)));
  const bySchool = schools.map((s) => ({ school: s, count: clubs.filter((c) => c.school === s).length }));
  const max = Math.max(...bySchool.map((s) => s.count));

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 px-6 py-14 md:py-20">
      <Reveal className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatTile label="Нийт клуб" value={clubs.length} />
        <StatTile label="Нийт гишүүн" value={clubs.reduce((s, c) => s + c.members, 0)} note="+38 энэ сард" />
        <StatTile label="Баталгаажуулах" value={pending.length} />
        <StatTile label="Эвент" value={events.length} note="Энэ улиралд" />
      </Reveal>

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionTitle kicker="БАТАЛГААЖУУЛАЛТ" title="Хүлээгдэж буй клубууд." href="/admin" linkLabel="Админ самбар" />
          {pending.length ? (
            <div className="space-y-3">
              {pending.map((c) => (
                <Reveal key={c.id} className="surface flex flex-wrap items-center gap-4 p-5">
                  <ClubLogo club={c} size={44} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/clubs/${c.id}`} className="font-semibold hover:underline">{c.name}</Link>
                    <p className="text-xs text-mute">{c.category} · {c.school} · {c.members} гишүүн</p>
                  </div>
                  <button onClick={() => approve(c.id)} className="btn !py-2 !text-sm">Батлах</button>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="surface p-6 text-mute">Бүх клуб баталгаажсан.</Reveal>
          )}

          <div className="mt-12">
            <SectionTitle kicker="СУРГУУЛИАР" title="Клубын тархалт." />
            <Reveal className="surface space-y-3 p-6">
              {bySchool.map((s) => (
                <div key={s.school} className="flex items-center gap-4 text-sm">
                  <span className="w-28 shrink-0 text-mute">{s.school}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-wash">
                    <div className="h-full rounded-full bg-[#2858d9]" style={{ width: `${(s.count / max) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right font-semibold">{s.count}</span>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        <section>
          <SectionTitle kicker="ҮЙЛ АЖИЛЛАГАА" title="Сүүлийн үйлдлүүд." />
          <Reveal className="surface p-6">
            <ol className="relative space-y-6 border-l border-line pl-6">
              {activity.map((a) => (
                <li key={a.text} className="relative">
                  <span aria-hidden="true" className="absolute -left-[31px] top-1 size-2.5 rounded-full bg-[#2858d9] ring-4 ring-wash" />
                  <p className="text-sm">{a.text}</p>
                  <p className="mt-1 text-xs text-mute">{a.when} өмнө</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
