"use client";

import { useMemo, useState } from "react";
import { deleteMeetingAction, saveMeetingAction, setMarksAction } from "@/lib/actions/club-admin";
import { attendees, downloadCsv, expectedAt, markMeta, markOrder, meetingCounts, newId, statusMeta } from "@/lib/club-ops";
import { fmtMeetingDate, nowLocal } from "@/lib/dates";
import type { ClubState, Mark, Meeting } from "@/types/club";
import { useClub } from "./store";
import { ConfirmButton, Empty, Field, NoAccess, Panel, StatusPill } from "./ui";

type Show = "all" | "none" | Mark;

export default function AttendanceTab() {
  const { s, clubId, slug, can, mutate, autosave } = useClub();
  const kinds = s.settings.meetingKinds;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [withInactive, setWithInactive] = useState(false);
  const [q, setQ] = useState("");
  const [show, setShow] = useState<Show>("all");

  const meeting = s.meetings.find((m) => m.id === selectedId) ?? s.meetings[0];
  const people = useMemo(() => attendees(s.members, withInactive), [s.members, withInactive]);

  const sortMeetings = (ms: Meeting[]) => [...ms].sort((a, b) => b.date.localeCompare(a.date));
  const editMeeting = (id: string, fn: (m: Meeting) => Meeting) => (st: ClubState) => ({
    ...st,
    meetings: sortMeetings(st.meetings.map((m) => (m.id === id ? fn(m) : m))),
  });
  /** Marks are saved at once (they are clicks, not typing). */
  const sendMarks = (changes: Record<string, Mark | null>) => {
    if (!meeting) return;
    const id = meeting.id;
    void mutate(
      editMeeting(id, (m) => {
        const marks = { ...m.marks };
        for (const [memberId, mark] of Object.entries(changes)) {
          if (mark) marks[memberId] = mark;
          else delete marks[memberId];
        }
        return { ...m, marks };
      }),
      () => setMarksAction(clubId, id, changes),
    );
  };
  const setMark = (memberId: string, mark: Mark | null) => sendMarks({ [memberId]: mark });
  const markMany = (ids: string[], mark: Mark) => sendMarks(Object.fromEntries(ids.map((id) => [id, mark])));
  /** Title, kind, date, place: saved after a pause in typing. */
  const editMeta = (id: string, patch: Partial<Meeting>) =>
    autosave(`meeting:${id}`, editMeeting(id, (m) => ({ ...m, ...patch })), (st) => {
      const m = st.meetings.find((x) => x.id === id);
      return m ? saveMeetingAction(clubId, { id: m.id, title: m.title, kind: m.kind, date: m.date, place: m.place }) : Promise.resolve({ ok: true });
    });

  if (!can("members.manage")) return <NoAccess what="Ирц" />;

  async function create(data: Omit<Meeting, "id" | "marks">) {
    // Members on leave are excused automatically.
    const marks: Record<string, Mark> = Object.fromEntries(s.members.filter((m) => m.status === "leave").map((m) => [m.id, "excused" as Mark]));
    const mt: Meeting = { ...data, id: newId(), marks };
    setSelectedId(mt.id);
    setCreating(false);
    const res = await mutate((st) => ({ ...st, meetings: sortMeetings([mt, ...st.meetings]) }), () => saveMeetingAction(clubId, mt, true));
    if (res.ok && Object.keys(marks).length) await mutate(null, () => setMarksAction(clubId, mt.id, marks));
  }

  function exportAll() {
    const ms = [...s.meetings].reverse();
    downloadCsv(`irts-${slug}.csv`, [
      ["Нэр", "Үүрэг", "Төлөв", ...ms.map((m) => `${m.title} (${m.date.replace("T", " ")})`)],
      ...attendees(s.members, true).map((p) => [p.name, p.role, statusMeta[p.status].label, ...ms.map((m) => (m.marks[p.id] ? markMeta[m.marks[p.id]].label : ""))]),
    ]);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="space-y-3">
        {creating ? (
          <NewMeeting kinds={kinds} onCreate={(m) => void create(m)} onCancel={() => setCreating(false)} />
        ) : (
          <button type="button" onClick={() => setCreating(true)} className="btn w-full !py-2.5">＋ Шинэ хурал / ирц</button>
        )}
        {s.meetings.length > 0 && (
          <button type="button" onClick={exportAll} className="btn-ghost w-full !py-2 !text-sm">⤓ Нийт ирцийн тайлан (CSV)</button>
        )}
        <ul className="space-y-2">
          {s.meetings.map((m) => {
            const { rate, counts } = meetingCounts(m, attendees(s.members, false));
            const active = meeting?.id === m.id;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-current={active}
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors ${active ? "border-ink bg-white" : "border-line bg-white hover:border-mute"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold leading-snug">{m.title}</p>
                    <span className="shrink-0 text-sm font-bold tabular-nums">{rate === null ? "—" : `${rate}%`}</span>
                  </div>
                  <p className="mt-1 text-xs text-mute">{m.kind} · {fmtMeetingDate(m.date)}</p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-wash">
                    <div className="h-full rounded-full bg-[#22a03b]" style={{ width: `${rate ?? 0}%` }} />
                  </div>
                  {counts.none > 0 && <p className="mt-1.5 text-xs text-[#a86b00]">{counts.none} хүн тэмдэглээгүй</p>}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {meeting ? (
        <MeetingSheet
          key={meeting.id}
          meeting={meeting}
          people={people}
          q={q}
          setQ={setQ}
          show={show}
          setShow={setShow}
          withInactive={withInactive}
          setWithInactive={setWithInactive}
          kinds={kinds}
          onEdit={(patch) => editMeta(meeting.id, patch)}
          onDelete={() => {
            const id = meeting.id;
            void mutate((st) => ({ ...st, meetings: st.meetings.filter((m) => m.id !== id) }), () => deleteMeetingAction(clubId, id));
            setSelectedId(null);
          }}
          setMark={setMark}
          markMany={markMany}
        />
      ) : (
        <Empty>Одоогоор хурал бүртгэгдээгүй байна. «Шинэ хурал» дарж ирц бүртгэж эхлээрэй.</Empty>
      )}
    </div>
  );
}

function NewMeeting({ kinds, onCreate, onCancel }: { kinds: string[]; onCreate: (m: Omit<Meeting, "id" | "marks">) => void; onCancel: () => void }) {
  const [f, setF] = useState({ title: "Долоо хоногийн хурал", kind: kinds[0] ?? "Хурал", date: nowLocal(), place: "Клубын өрөө" });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onCreate(f); }} className="surface space-y-3 p-4">
      <p className="font-semibold">Шинэ хурал</p>
      <Field label="Нэр"><input required maxLength={160} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input input-sm" /></Field>
      <Field label="Төрөл">
        <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} className="input input-sm">{kinds.map((k) => <option key={k}>{k}</option>)}</select>
      </Field>
      <Field label="Огноо, цаг"><input required type="datetime-local" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} className="input input-sm" /></Field>
      <Field label="Байршил"><input maxLength={160} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} className="input input-sm" /></Field>
      <div className="flex gap-2">
        <button className="btn flex-1 !py-2 !text-sm">Үүсгэх</button>
        <button type="button" onClick={onCancel} className="btn-ghost !py-2 !text-sm">Болих</button>
      </div>
    </form>
  );
}

function MeetingSheet({ meeting, kinds, people, q, setQ, show, setShow, withInactive, setWithInactive, onEdit, onDelete, setMark, markMany }: {
  kinds: string[];
  meeting: Meeting;
  people: ReturnType<typeof attendees>;
  q: string; setQ: (v: string) => void;
  show: Show; setShow: (v: Show) => void;
  withInactive: boolean; setWithInactive: (v: boolean) => void;
  onEdit: (p: Partial<Meeting>) => void;
  onDelete: () => void;
  setMark: (memberId: string, mark: Mark | null) => void;
  markMany: (ids: string[], mark: Mark) => void;
}) {
  const { counts, rate, came } = meetingCounts(meeting, people);
  const expected = expectedAt(meeting, people);
  const term = q.trim().toLowerCase();
  const rows = expected.filter((p) => {
    const mark = meeting.marks[p.id];
    return p.name.toLowerCase().includes(term) && (show === "all" || (show === "none" ? !mark : mark === show));
  });
  const unmarked = expected.filter((p) => !meeting.marks[p.id]).map((p) => p.id);

  function exportOne() {
    downloadCsv(`irts-${meeting.date.slice(0, 10)}.csv`, [
      ["Нэр", "Оюутны код", "Үүрэг", "Ирц"],
      ...expected.map((p) => [p.name, p.studentId, p.role, meeting.marks[p.id] ? markMeta[meeting.marks[p.id]].label : "Тэмдэглээгүй"]),
    ]);
  }

  return (
    <div className="min-w-0 space-y-4">
      <Panel>
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1.4fr_1.4fr]">
          <Field label="Хурлын нэр"><input value={meeting.title} maxLength={160} onChange={(e) => onEdit({ title: e.target.value })} className="input input-sm" /></Field>
          <Field label="Төрөл">
            <select value={meeting.kind} onChange={(e) => onEdit({ kind: e.target.value })} className="input input-sm">
              {!kinds.includes(meeting.kind) && <option>{meeting.kind}</option>}
              {kinds.map((k) => <option key={k}>{k}</option>)}
            </select>
          </Field>
          <Field label="Огноо, цаг"><input type="datetime-local" value={meeting.date} onChange={(e) => e.target.value && onEdit({ date: e.target.value })} className="input input-sm" /></Field>
          <Field label="Байршил"><input value={meeting.place} maxLength={160} onChange={(e) => onEdit({ place: e.target.value })} className="input input-sm" /></Field>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="mr-3">
            <p className="text-3xl font-black tabular-nums tracking-tight">{came}<span className="text-lg text-mute">/{expected.length}</span></p>
            <p className="text-xs text-mute">ирсэн{rate !== null && ` · ирц ${rate}%`}</p>
          </div>
          {markOrder.map((m) => (
            <span key={m} className={`pill ${{ present: "pill-ok", late: "pill-wait", excused: "pill-info", absent: "pill-no" }[m]}`}>
              {markMeta[m].label} {counts[m]}
            </span>
          ))}
          <span className="pill pill-off">Тэмдэглээгүй {counts.none}</span>
          <div className="ml-auto flex gap-4">
            <button type="button" onClick={exportOne} className="link-btn">⤓ CSV</button>
            <ConfirmButton onConfirm={onDelete}>Хурлыг устгах</ConfirmButton>
          </div>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Гишүүн хайх…" aria-label="Гишүүн хайх" className="input input-sm !w-56" />
        <div className="seg" role="group" aria-label="Харуулах">
          {([["all", "Бүгд"], ["none", "Тэмдэглээгүй"], ["present", "Ирсэн"], ["absent", "Тасалсан"]] as [Show, string][]).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)}>{label}</button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-mute">
          <input type="checkbox" checked={withInactive} onChange={(e) => setWithInactive(e.target.checked)} className="accent-[#2c2c2c]" />
          Идэвхгүй гишүүдийг оруулах
        </label>
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" disabled={!unmarked.length} onClick={() => markMany(unmarked, "present")} className="btn-ghost !py-2 !text-sm disabled:opacity-40">
            Үлдсэнийг «Ирсэн»
          </button>
          <button type="button" disabled={!unmarked.length} onClick={() => markMany(unmarked, "absent")} className="btn-ghost !py-2 !text-sm disabled:opacity-40">
            Үлдсэнийг «Тасалсан»
          </button>
        </div>
      </div>

      {rows.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((p) => {
            const mark = meeting.marks[p.id];
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-mute">
                    {p.role}
                    {p.status !== "active" && <StatusPill status={p.status} extra={p.status === "leave" ? p.leaveTerm : undefined} />}
                  </p>
                </div>
                <div className="seg" role="group" aria-label={`${p.name}-ийн ирц`}>
                  {markOrder.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={mark === m}
                      title={markMeta[m].label}
                      onClick={() => setMark(p.id, mark === m ? null : m)}
                      className={markMeta[m].cls}
                    >
                      <span className="sm:hidden">{markMeta[m].short}</span>
                      <span className="hidden sm:inline">{markMeta[m].label}</span>
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>Энэ шүүлтүүрт тохирох гишүүн алга.</Empty>
      )}
    </div>
  );
}
