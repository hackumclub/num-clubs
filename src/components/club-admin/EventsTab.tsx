"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteEventAction, saveEventAction } from "@/lib/actions/club-admin";
import { price } from "@/lib/data";
import { downloadCsv, newId } from "@/lib/club-ops";
import { fmtDateTime, isoToLocal, localToIso } from "@/lib/dates";
import { deleteClubImage } from "@/lib/storage/club-media";
import { clubImageUrl } from "@/lib/storage/paths";
import type { ClubEvent, ClubState } from "@/types/club";
import { useClub } from "./store";
import { ConfirmButton, Empty, Field, ImagePicker, NoAccess, Panel } from "./ui";

type Draft = { title: string; date: string; place: string; price: string; seats: string; desc: string; cover?: string };
const blank: Draft = { title: "", date: "", place: "", price: "0", seats: "100", desc: "" };

export default function EventsTab() {
  const { s, clubId, can, mutate } = useClub();
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [regsOpen, setRegsOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setEvents = (fn: (e: ClubEvent[]) => ClubEvent[]) => (st: ClubState) => ({ ...st, events: fn(st.events) });
  const now = new Date().toISOString();
  const sorted = [...s.events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const upcoming = sorted.filter((e) => e.startsAt >= now);
  const past = sorted.filter((e) => e.startsAt < now).reverse();

  if (!can("content.publish")) return <NoAccess what="Арга хэмжээ" />;
  const canDelete = can("content.delete");

  function discard() {
    const saved = editing ? s.events.find((e) => e.id === editing)?.cover : undefined;
    if (draft.cover && draft.cover !== saved) void deleteClubImage(draft.cover);
    setDraft(blank);
    setEditing(null);
    setError("");
  }

  async function save() {
    const id = editing ?? newId();
    const input = {
      id,
      title: draft.title.trim(),
      date: draft.date,
      place: draft.place.trim(),
      price: Math.max(0, Math.round(Number(draft.price) || 0)),
      seats: Math.max(1, Math.round(Number(draft.seats) || 1)),
      desc: draft.desc.trim(),
      cover: draft.cover,
    };
    const startsAt = localToIso(draft.date);
    const existing = s.events.find((e) => e.id === id);
    const event: ClubEvent = {
      ...input,
      clubId,
      startsAt,
      date: fmtDateTime(startsAt),
      taken: existing?.taken ?? 0,
    };
    setBusy(true);
    setError("");
    const res = await mutate(
      setEvents((es) => (editing ? es.map((e) => (e.id === id ? event : e)) : [event, ...es])),
      () => saveEventAction(clubId, input, !editing),
    );
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setDraft(blank);
    setEditing(null);
  }

  function startEdit(e: ClubEvent) {
    setError("");
    setEditing(e.id);
    setDraft({ title: e.title, date: isoToLocal(e.startsAt), place: e.place, price: String(e.price), seats: String(e.seats), desc: e.desc, cover: e.cover });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const row = (e: ClubEvent) => {
    const regs = s.registrations[e.id] ?? [];
    const taken = Math.max(e.taken, regs.length);
    const pct = Math.min(100, Math.round((taken / e.seats) * 100));
    return (
      <li key={e.id} className={`surface overflow-hidden ${editing === e.id ? "ring-2 ring-ink" : ""}`}>
        <div className="flex flex-col gap-4 p-4 sm:flex-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={clubImageUrl(e.cover) ?? "/assets/c9492.png"} alt="" className="h-28 w-full shrink-0 rounded-xl bg-wash object-cover sm:w-40" />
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
              {canDelete && (
                <span className="ml-auto">
                  <ConfirmButton
                    confirmLabel={regs.length ? `${regs.length} бүртгэл устна. Дахин дарна уу` : undefined}
                    onConfirm={() => {
                      void mutate(setEvents((es) => es.filter((x) => x.id !== e.id)), () => deleteEventAction(clubId, e.id));
                      if (editing === e.id) { setEditing(null); setDraft(blank); }
                    }}
                  />
                </span>
              )}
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
                      <span className="text-mute">{r.phone} · {fmtDateTime(r.at)}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => downloadCsv(`burtgel-${e.date.slice(0, 10)}.csv`, [["Нэр", "Утас", "Бүртгүүлсэн"], ...regs.map((r) => [r.name, r.phone, fmtDateTime(r.at)])])} className="link-btn mt-3">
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
        <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="grid gap-4 sm:grid-cols-2">
          <Field label="Нэр" className="sm:col-span-2">
            <input required maxLength={200} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="input" />
          </Field>
          <Field label="Огноо, цаг">
            <input required type="datetime-local" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} className="input" />
          </Field>
          <Field label="Байршил">
            <input required maxLength={200} value={draft.place} onChange={(e) => setDraft({ ...draft, place: e.target.value })} className="input" />
          </Field>
          <Field label="Үнэ (₮)" hint="0 бол үнэгүй">
            <input type="number" min={0} step={500} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className="input" />
          </Field>
          <Field label="Суудлын тоо">
            <input type="number" min={1} value={draft.seats} onChange={(e) => setDraft({ ...draft, seats: e.target.value })} className="input" />
          </Field>
          <Field label="Тайлбар" className="sm:col-span-2">
            <textarea maxLength={5000} value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} rows={3} className="input resize-y" />
          </Field>
          <div className="sm:col-span-2">
            <span className="label">Зураг</span>
            <ImagePicker clubId={clubId} kind="event" value={draft.cover} onChange={(cover) => setDraft({ ...draft, cover })} className="h-32" />
          </div>
          {error && <p role="alert" className="text-sm text-[#d64545] sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button disabled={busy} className="btn flex-1">{busy ? "Хадгалж байна…" : editing ? "Хадгалах" : "Нэмэх"}</button>
            {(editing || draft.cover) && <button type="button" onClick={discard} className="btn-ghost">Болих</button>}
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
