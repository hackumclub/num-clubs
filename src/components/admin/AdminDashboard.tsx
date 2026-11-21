"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import DashShell, { Stat, Table } from "@/components/DashShell";
import { ConfirmButton, Field, LinesEditor, Panel } from "@/components/club-admin/ui";
import {
  createClubAction,
  deleteClubAction,
  listClubStaffAction,
  saveLookupsAction,
  setClubStaffAction,
  setClubStatusAction,
  type ClubStaff,
} from "@/lib/actions/site-admin";
import type { Club, ClubStatus, Lookups } from "@/types/club";

const tabs = ["Тойм", "Клубууд", "Ангилал, сургууль"];
const statusLabel: Partial<Record<ClubStatus, string>> = { active: "Нийтэлсэн", pending: "Нийтлээгүй" };
const roleLabel: Record<ClubStaff["role"], string> = { admin: "Админ (ерөнхийлөгч)", editor: "Редактор", viewer: "Харагч" };

export default function AdminDashboard({ clubs, lookups, eventCount }: { clubs: Club[]; lookups: Lookups; eventCount: number }) {
  const router = useRouter();
  const [tab, setTab] = useState(tabs[0]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [staffFor, setStaffFor] = useState<Club | null>(null);
  const pending = clubs.filter((c) => c.status === "pending").length;

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError("");
    const res = await fn().catch(() => ({ ok: false, error: "Сервертэй холбогдож чадсангүй." }));
    if (!res.ok) setError(res.error ?? "Алдаа гарлаа.");
    else router.refresh();
    return res.ok;
  }

  return (
    <DashShell role="admin" title="Системийн админ" tabs={tabs} tab={tab} setTab={setTab} badges={{ Клубууд: pending }}>
      {error && <p role="alert" className="notice-error mb-6 rounded-2xl p-4 text-sm">{error}</p>}

      {tab === "Тойм" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Нийт клуб" value={clubs.length} note={`${pending} нийтлэгдээгүй`} />
            <Stat label="Нийт гишүүн" value={clubs.reduce((s, c) => s + c.members, 0)} note="Клубын жагсаалтаар" />
            <Stat label="Ангилал" value={lookups.categories.length} />
            <Stat label="Арга хэмжээ" value={eventCount} />
          </div>
          <div className="rounded-lg border border-line bg-white p-6">
            <h2 className="mb-4 font-semibold">Сургуулиар гишүүд</h2>
            {lookups.schools.map((s) => {
              const n = clubs.filter((c) => c.school === s).reduce((a, c) => a + c.members, 0);
              const max = Math.max(1, ...lookups.schools.map((x) => clubs.filter((c) => c.school === x).reduce((a, c) => a + c.members, 0)));
              return (
                <div key={s} className="flex items-center gap-4 py-1.5 text-sm">
                  <span className="w-24 text-mute">{s}</span>
                  <div className="h-2 flex-1 rounded-full bg-wash"><div className="h-2 rounded-full bg-ink-2" style={{ width: `${(n / max) * 100}%` }} /></div>
                  <span className="w-10 text-right">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "Клубууд" && (
        <div className="space-y-6">
          <NewClub lookups={lookups} onCreate={(input) => run(() => createClubAction(input))} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Клуб хайх…" aria-label="Хайх" className="h-10 w-full max-w-sm rounded-full border border-line bg-white px-5 text-sm focus:border-ink focus:outline-none" />
          <Table
            head={["Клуб", "Ангилал", "Сургууль", "Гишүүд", "Төлөв", ""]}
            rows={clubs
              .filter((c) => (c.name + c.slug).toLowerCase().includes(q.toLowerCase()))
              .map((c) => [
                <Link key="n" href={`/clubs/${c.slug}`} className="font-semibold hover:underline">{c.name}</Link>,
                c.category,
                c.school,
                c.members,
                <select key="s" value={c.status} onChange={(e) => void run(() => setClubStatusAction(c.id, e.target.value))} aria-label={`${c.name} төлөв`} className="input input-sm !w-auto !py-1.5">
                  {(Object.keys(statusLabel) as ClubStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                </select>,
                <div key="a" className="flex justify-end gap-3 whitespace-nowrap">
                  <button type="button" onClick={() => setStaffFor(c)} className="underline">Удирдлага</button>
                  <Link href={`/club-admin?club=${c.slug}`} className="text-mute hover:text-ink">Самбар</Link>
                  <ConfirmButton onConfirm={() => void run(() => deleteClubAction(c.id))} confirmLabel="Бүх өгөгдөл устна!" className="text-mute hover:text-ink" />
                </div>,
              ])}
          />
          {staffFor && <StaffPanel key={staffFor.id} club={staffFor} onClose={() => setStaffFor(null)} />}
        </div>
      )}

      {tab === "Ангилал, сургууль" && <LookupsEditor lookups={lookups} onSave={(l) => run(() => saveLookupsAction(l))} />}
    </DashShell>
  );
}

function NewClub({ lookups, onCreate }: { lookups: Lookups; onCreate: (c: { name: string; slug: string; category: string; school: string }) => Promise<boolean> }) {
  const blank = { name: "", slug: "", category: lookups.categories[0] ?? "", school: lookups.schools[0] ?? "" };
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  return (
    <Panel title="Шинэ клуб" desc="Клуб нийтлэгдээгүй төлөвтэй үүснэ. «Удирдлага» хэсгээс ерөнхийлөгчийг оноож, бэлэн болмогц «Нийтэлсэн» болгоно.">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          if (await onCreate(f)) setF(blank);
          setBusy(false);
        }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Field label="Нэр" className="lg:col-span-2"><input required maxLength={120} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="input input-sm" /></Field>
        <Field label="Холбоос (slug)" hint="/clubs/<slug>"><input required maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase() })} placeholder="chess-club" className="input input-sm" /></Field>
        <Field label="Ангилал">
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="input input-sm">{lookups.categories.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <Field label="Сургууль">
          <select value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} className="input input-sm">{lookups.schools.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <div className="lg:col-span-5"><button disabled={busy} className="btn !py-2 !text-sm">{busy ? "Үүсгэж байна…" : "Клуб үүсгэх"}</button></div>
      </form>
    </Panel>
  );
}

function StaffPanel({ club, onClose }: { club: Club; onClose: () => void }) {
  const [staff, setStaff] = useState<ClubStaff[] | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ClubStaff["role"]>("admin");
  const [error, setError] = useState("");

  const apply = useCallback((res: Awaited<ReturnType<typeof listClubStaffAction>>) => {
    if (res.ok) setStaff(res.data ?? []);
    else setError(res.error);
  }, []);
  const load = async () => apply(await listClubStaffAction(club.id));
  useEffect(() => {
    let alive = true;
    void listClubStaffAction(club.id).then((res) => alive && apply(res));
    return () => {
      alive = false;
    };
  }, [club.id, apply]);

  async function set(target: string, r: string) {
    setError("");
    const res = await setClubStaffAction(club.id, target, r);
    if (!res.ok) return setError(res.error);
    setEmail("");
    await load();
  }

  return (
    <Panel title={`${club.name} — удирдлага`} desc="Бүртгэлтэй хэрэглэгчид клубын эрх өгнө. «Админ» нь ерөнхийлөгчийн бүх эрхтэй." actions={<button type="button" onClick={onClose} className="link-btn">Хаах ✕</button>}>
      {staff === null ? (
        <p className="text-sm text-mute">Ачаалж байна…</p>
      ) : staff.length ? (
        <ul className="divide-y divide-line text-sm">
          {staff.map((m) => (
            <li key={m.userId} className="flex flex-wrap items-center gap-3 py-2">
              <span className="min-w-0 flex-1"><b>{m.name || m.email}</b> <span className="text-mute">{m.email}</span></span>
              <select value={m.role} onChange={(e) => void set(m.email, e.target.value)} aria-label="Эрх" className="input input-sm !w-auto !py-1.5">
                {(Object.keys(roleLabel) as ClubStaff["role"][]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
              </select>
              <ConfirmButton onConfirm={() => void set(m.email, "none")}>Хасах</ConfirmButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-mute">Одоогоор хэнд ч эрх өгөөгүй.</p>
      )}
      <form onSubmit={(e) => { e.preventDefault(); void set(email, role); }} className="mt-4 flex flex-wrap gap-2">
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="имэйл@num.edu.mn" aria-label="Имэйл" className="input input-sm max-w-xs" />
        <select value={role} onChange={(e) => setRole(e.target.value as ClubStaff["role"])} aria-label="Эрх" className="input input-sm !w-auto">
          {(Object.keys(roleLabel) as ClubStaff["role"][]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
        </select>
        <button className="btn-ghost !py-2 !text-sm">Эрх өгөх</button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-[#d64545]">{error}</p>}
    </Panel>
  );
}

function LookupsEditor({ lookups, onSave }: { lookups: Lookups; onSave: (l: Lookups) => Promise<boolean> }) {
  const [draft, setDraft] = useState(lookups);
  const [busy, setBusy] = useState(false);
  const clean = (l: string[]) => [...new Set(l.map((x) => x.trim()).filter(Boolean))];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Клубын ангилал" desc="Клуб хайх шүүлтүүр, клубын хуудсанд харагдана.">
        <LinesEditor value={draft.categories} onChange={(categories) => setDraft({ ...draft, categories })} placeholder="Жишээ: Нийгэм" addLabel="＋ Ангилал нэмэх" min={1} />
      </Panel>
      <Panel title="Сургууль" desc="Клубын сургууль болон анкетын «Сургууль» асуултын сонголт.">
        <LinesEditor value={draft.schools} onChange={(schools) => setDraft({ ...draft, schools })} placeholder="Жишээ: ИТС" addLabel="＋ Сургууль нэмэх" min={1} />
      </Panel>
      <div className="lg:col-span-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onSave({ categories: clean(draft.categories), schools: clean(draft.schools) });
            setBusy(false);
          }}
          className="btn"
        >
          {busy ? "Хадгалж байна…" : "Хадгалах"}
        </button>
        <p className="mt-2 text-xs text-mute">Хасагдсан ангилал/сургуультай клубууд хуучин утгаа хадгална; засах үед шинэ утга сонгоно.</p>
      </div>
    </div>
  );
}
