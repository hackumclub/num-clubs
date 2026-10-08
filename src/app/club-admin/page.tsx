"use client";
import { useState } from "react";
import DashShell, { Stat, Table } from "@/components/DashShell";
import { events as seedEvents } from "@/lib/data";

const tabs = ["Тойм", "Элсэх хүсэлт", "Арга хэмжээ", "Гишүүд"];
type Req = { id: number; name: string; school: string; why: string; state: "pending" | "ok" | "no" };
const initial: Req[] = [
  { id: 1, name: "Мөнхзул Б.", school: "ИТС · 1-р курс", why: "Hackathon-д оролцож, баг болж ажиллах туршлага олмоор байна.", state: "pending" },
  { id: 2, name: "Тэмүүлэн Ц.", school: "МТЭС · 2-р курс", why: "Open source төслүүдэд хувь нэмэр оруулахыг хүсэж байна.", state: "pending" },
  { id: 3, name: "Оюунчимэг Н.", school: "ШУС · 3-р курс", why: "Өгөгдлийн шинжилгээний чиглэлээр найз нөхөдтэй болох.", state: "pending" },
];
const members = [["Гантулга Энхжин", "ИТС", "Ахлагч"], ["Саруул О.", "ИТС", "Нярав"], ["Бат-Эрдэнэ Л.", "МТЭС", "Гишүүн"], ["Anujin G.", "ХЗС", "Гишүүн"], ["Хулан Т.", "ИТС", "Гишүүн"]];

export default function ClubAdminPage() {
  const [tab, setTab] = useState(tabs[0]);
  const [reqs, setReqs] = useState(initial);
  const [evs, setEvs] = useState(seedEvents.filter((e) => e.clubId === "hackum"));
  const [form, setForm] = useState({ title: "", date: "", place: "", price: "0" });
  const decide = (id: number, state: "ok" | "no") => setReqs(reqs.map((r) => (r.id === id ? { ...r, state } : r)));
  const pending = reqs.filter((r) => r.state === "pending").length;

  return (
    <DashShell role="club-admin" title="Клубын админ" tabs={tabs} tab={tab} setTab={setTab}>
      {tab === "Тойм" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Гишүүд" value={214 + reqs.filter((r) => r.state === "ok").length} note="Hackum students club" />
          <Stat label="Шинэ хүсэлт" value={pending} />
          <Stat label="Арга хэмжээ" value={evs.length} />
          <Stat label="Бүртгэл" value={evs.reduce((s, e) => s + e.taken, 0)} note="Нийт бүртгүүлсэн" />
        </div>
      )}
      {tab === "Элсэх хүсэлт" && (
        <div className="space-y-4">
          {reqs.map((r) => (
            <div key={r.id} className="flex flex-col gap-4 rounded-lg border border-line bg-white p-5 md:flex-row md:items-center">
              <div className="flex-1">
                <p className="font-semibold">{r.name} <span className="ml-2 text-xs font-normal text-mute">{r.school}</span></p>
                <p className="mt-1 text-sm text-mute">{r.why}</p>
              </div>
              {r.state === "pending" ? (
                <div className="flex gap-2">
                  <button onClick={() => decide(r.id, "ok")} className="btn !py-2">Зөвшөөрөх</button>
                  <button onClick={() => decide(r.id, "no")} className="btn-ghost !py-2">Татгалзах</button>
                </div>
              ) : (
                <span className="chip">{r.state === "ok" ? "Зөвшөөрсөн" : "Татгалзсан"}</span>
              )}
            </div>
          ))}
        </div>
      )}
      {tab === "Арга хэмжээ" && (
        <div className="space-y-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setEvs([{ id: `new-${evs.length}`, title: form.title, clubId: "hackum", date: form.date.replace("T", " ").replaceAll("-", "."), place: form.place, price: Number(form.price), seats: 100, taken: 0, desc: "" }, ...evs]);
              setForm({ title: "", date: "", place: "", price: "0" });
            }}
            className="grid gap-3 rounded-lg border border-line bg-white p-5 md:grid-cols-5"
          >
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Нэр" aria-label="Нэр" className="input md:col-span-2" />
            <input required type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-label="Огноо" className="input" />
            <input required value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} placeholder="Байршил" aria-label="Байршил" className="input" />
            <button className="btn">Нэмэх</button>
          </form>
          <Table
            head={["Нэр", "Огноо", "Байршил", "Бүртгэл", ""]}
            rows={evs.map((e) => [
              <span key="t" className="font-semibold">{e.title}</span>, e.date, e.place, `${e.taken}/${e.seats}`,
              <button key="d" onClick={() => setEvs(evs.filter((x) => x.id !== e.id))} className="text-mute hover:text-ink">Устгах</button>,
            ])}
          />
        </div>
      )}
      {tab === "Гишүүд" && <Table head={["Нэр", "Сургууль", "Үүрэг"]} rows={members} />}
    </DashShell>
  );
}
