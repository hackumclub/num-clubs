"use client";
import { useState } from "react";
import DashShell, { Stat, Table } from "@/components/DashShell";
import { clubs as seed } from "@/lib/data";

const tabs = ["Тойм", "Клубууд", "Хэрэглэгчид", "Ангилал"];
const users = [
  ["Гантулга Энхжин", "gantulga@num.edu.mn", "Оюутан", "ИТС"],
  ["Болормаа Д.", "bolormaa@num.edu.mn", "Клубын ерөнхийлөгч", "БС"],
  ["Төмөрхүү Б.", "tumurkhuu@num.edu.mn", "Оюутан", "МТЭС"],
  ["Саруул О.", "saruul@num.edu.mn", "Клубын ерөнхийлөгч", "ИТС"],
  ["Анужин Г.", "anujin@num.edu.mn", "Оюутан", "ХЗС"],
];

export default function AdminPage() {
  const [tab, setTab] = useState(tabs[0]);
  const [clubs, setClubs] = useState(seed.map((c) => ({ ...c })));
  const [q, setQ] = useState("");
  const pending = clubs.filter((c) => c.status === "Хүлээгдэж буй").length;
  const set = (id: string, status: "Идэвхтэй" | "Хүлээгдэж буй") => setClubs(clubs.map((c) => (c.id === id ? { ...c, status } : c)));
  const remove = (id: string) => setClubs(clubs.filter((c) => c.id !== id));

  return (
    <DashShell role="admin" title="Системийн админ" tabs={tabs} tab={tab} setTab={setTab}>
      {tab === "Тойм" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Нийт клуб" value={clubs.length} note={`${pending} баталгаажуулалт хүлээж буй`} />
            <Stat label="Нийт гишүүн" value={clubs.reduce((s, c) => s + c.members, 0)} note="+38 энэ сард" />
            <Stat label="Хэрэглэгч" value="1,248" note="Бүртгэлтэй оюутан" />
            <Stat label="Арга хэмжээ" value={9} note="Энэ улиралд" />
          </div>
          <div className="rounded-lg border border-line bg-white p-6">
            <h2 className="mb-4 font-semibold">Сургуулиар гишүүд</h2>
            {["БС", "ИТС", "МТЭС", "УТСОУХНУС", "ХЗС", "ШУС"].map((s) => {
              const n = clubs.filter((c) => c.school === s).reduce((a, c) => a + c.members, 0);
              return (
                <div key={s} className="flex items-center gap-4 py-1.5 text-sm">
                  <span className="w-24 text-mute">{s}</span>
                  <div className="h-2 flex-1 rounded-full bg-wash"><div className="h-2 rounded-full bg-ink-2" style={{ width: `${(n / 300) * 100}%` }} /></div>
                  <span className="w-10 text-right">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {tab === "Клубууд" && (
        <>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Клуб хайх…" aria-label="Хайх" className="mb-4 h-10 w-full max-w-sm rounded-full border border-line bg-white px-5 text-sm focus:border-ink focus:outline-none" />
          <Table
            head={["Клуб", "Ангилал", "Сургууль", "Гишүүд", "Төлөв", ""]}
            rows={clubs.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).map((c) => [
              <span key="n" className="font-semibold">{c.name}</span>, c.category, c.school, c.members,
              <span key="s" className={`chip ${c.status === "Идэвхтэй" ? "" : "!bg-white !text-ink ring-1 ring-ink"}`}>{c.status}</span>,
              <div key="a" className="flex justify-end gap-3">
                {c.status === "Хүлээгдэж буй" ? <button onClick={() => set(c.id, "Идэвхтэй")} className="underline">Батлах</button> : <button onClick={() => set(c.id, "Хүлээгдэж буй")} className="text-mute hover:text-ink">Түдгэлзүүлэх</button>}
                <button onClick={() => remove(c.id)} className="text-mute hover:text-ink">Устгах</button>
              </div>,
            ])}
          />
        </>
      )}
      {tab === "Хэрэглэгчид" && <Table head={["Нэр", "И-мэйл", "Эрх", "Сургууль"]} rows={users} />}
      {tab === "Ангилал" && (
        <div className="grid gap-4 md:grid-cols-3">
          {["Спорт", "Урлаг", "Шинжлэх ухаан"].map((c) => (
            <div key={c} className="rounded-lg border border-line bg-white p-5">
              <p className="font-semibold">{c}</p>
              <p className="mt-1 text-sm text-mute">{clubs.filter((x) => x.category === c).length} клуб</p>
            </div>
          ))}
        </div>
      )}
    </DashShell>
  );
}
