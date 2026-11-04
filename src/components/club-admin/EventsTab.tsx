"use client";

import Link from "next/link";
import { useState } from "react";
import { useClubState } from "@/hooks/use-club";
import { price } from "@/lib/data";
import { downloadCsv, eventDateToInput, fmtDay, inputToEventDate, parseLocal, takenSeats, uid } from "@/lib/club-ops";
import { useClubStore } from "@/stores/club.store";
import type { ClubEvent } from "@/types/club";
import { ConfirmButton, Empty, Field, ImagePicker, Panel } from "./ui";

type Draft = { title: string; date: string; place: string; price: string; seats: string; desc: string; cover?: string };
const blank: Draft = { title: "", date: "", place: "", price: "0", seats: "100", desc: "" };

export default function EventsTab({ clubId }: { clubId: string }) {
  const s = useClubState(clubId);
  const update = useClubStore((st) => st.update);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [regsOpen, setRegsOpen] = useState<string | null>(null);

  const setEvents = (fn: (e: ClubEvent[]) => ClubEvent[]) => update(clubId, (st) => ({ ...st, events: fn(st.events) }));
  const now = new Date();
  const sorted = [...s.events].sort((a, b) => parseLocal(a.date).getTime() - parseLocal(b.date).getTime());
  const upcoming = sorted.filter((e) => parseLocal(e.date) >= now);
  const past = sorted.filter((e) => parseLocal(e.date) < now).reverse();

  function save() {
    const data = {
      title: draft.title.trim(),
      date: inputToEventDate(draft.date),
      place: draft.place.trim(),
      price: Math.max(0, Number(draft.price) || 0),
      seats: Math.max(1, Number(draft.seats) || 1),
      desc: draft.desc.trim(),
      cover: draft.cover,
    };
    if (editing) setEvents((es) => es.map((e) => (e.id === editing ? { ...e, ...data } : e)));
    else setEvents((es) => [{ ...data, id: uid(clubId), clubId, taken: 0 }, ...es]);
    setDraft(blank);
    setEditing(null);
  }

  function startEdit(e: ClubEvent) {
    setEditing(e.id);
    setDraft({ title: e.title, date: eventDateToInput(e.date), place: e.place, price: String(e.price), seats: String(e.seats), desc: e.desc, cover: e.cover });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const row = (e: ClubEvent) => {
    const regs = s.registrations[e.id] ?? [];
    const taken = takenSeats(e, regs);
    const pct = Math.min(100, Math.round((taken / e.seats) * 100));
    return (
      <li key={e.id} className={`surface overflow-hidden ${editing === e.id ? "ring-2 ring-ink" : ""}`}>
        <div className="flex flex-col gap-4 p-4 sm:flex-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.cover ?? "/assets/c9492.png"} alt="" className="h-28 w-full shrink-0 rounded-xl bg-wash object-cover sm:w-40" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Link href={`/events/${e.id}`} className="font-bold hover:underline">{e.title}</Link>
              <span className="text-sm font-semibold">{price(e.price)}</span>
            </div>
            <p className="mt-1 text-sm text-mute">{e.date} · {e.place}</p>
            {e.desc && <p className="mt-1 line-clamp-2 text-sm text-mute">{e.desc}</p>}
            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wash">
                <div className="h-full rounded-full bg-[#2858d9]" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs text-mute">{taken}/{e.seats} бүртгэл</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-4">
              <button type="button" onClick={() => startEdit(e)} className="link-btn">Засах</button>
              <button type="button" onClick={() => setRegsOpen(regsOpen === e.id ? null : e.id)} className="link-btn">
                Сайтаар бүртгүүлсэн ({regs.length})
              </button>
              <span className="ml-auto">
                <ConfirmButton onConfirm={() => { setEvents((es) => es.filter((x) => x.id !== e.id)); if (editing === e.id) { setEditing(null); setDraft(blank); } }} />
              </span>
            </div>
          </div>
        </div>
        {regsOpen === e.id && (
          <div className="border-t border-line bg-wash/60 p-4 text-sm">
            {regs.length ? (
              <>
                <ul className="divide-y divide-line">
                  {regs.map((r) => (
                    <li key={r.id} className="flex justify-between gap-3 py-1.5">
                      <span>{r.name}</span>
                      <span className="text-mute">{r.phone} · {fmtDay(r.at)}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => downloadCsv(`burtgel-${e.id}.csv`, [["Нэр", "Утас", "Огноо"], ...regs.map((r) => [r.name, r.phone, fmtDay(r.at)])])} className="link-btn mt-3">
                  ⤓ CSV татах
                </button>
              </>
            ) : (
              <p className="text-mute">Сайтаар бүртгүүлсэн хүн алга.</p>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <Panel title={editing ? "Арга хэмжээ засах" : "Шинэ арга хэмжээ"} className="h-fit xl:sticky xl:top-6">
        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-4 sm:grid-cols-2">
          <Field label="Нэр" className="sm:col-span-2">
            <input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="input" />
          </Field>
          <Field label="Огноо, цаг">
            <input required type="datetime-local" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} className="input" />
          </Field>
          <Field label="Байршил">
            <input required value={draft.place} onChange={(e) => setDraft({ ...draft, place: e.target.value })} className="input" />
          </Field>
          <Field label="Үнэ (₮)" hint="0 бол үнэгүй">
            <input type="number" min={0} step={500} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className="input" />
          </Field>
          <Field label="Суудлын тоо">
            <input type="number" min={1} value={draft.seats} onChange={(e) => setDraft({ ...draft, seats: e.target.value })} className="input" />
          </Field>
          <Field label="Тайлбар" className="sm:col-span-2">
            <textarea value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} rows={3} className="input resize-y" />
          </Field>
          <div className="sm:col-span-2">
            <span className="label">Зураг</span>
            <ImagePicker value={draft.cover} onChange={(cover) => setDraft({ ...draft, cover })} maxSide={1400} className="h-32" />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn flex-1">{editing ? "Хадгалах" : "Нэмэх"}</button>
            {editing && <button type="button" onClick={() => { setDraft(blank); setEditing(null); }} className="btn-ghost">Болих</button>}
          </div>
        </form>
      </Panel>

      <div className="space-y-6">
        <section>
          <h2 className="mb-3 font-bold">Удахгүй болох <span className="font-normal text-mute">{upcoming.length}</span></h2>
          {upcoming.length ? <ul className="space-y-3">{upcoming.map(row)}</ul> : <Empty>Удахгүй болох арга хэмжээ алга.</Empty>}
        </section>
        {past.length > 0 && (
          <section>
            <h2 className="mb-3 font-bold">Болж өнгөрсөн <span className="font-normal text-mute">{past.length}</span></h2>
            <ul className="space-y-3 opacity-80">{past.map(row)}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
