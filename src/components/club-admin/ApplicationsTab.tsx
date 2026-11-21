"use client";

import { useState } from "react";
import {
  approveApplicationAction,
  deleteApplicationAction,
  setApplicationNoteAction,
  setApplicationStateAction,
} from "@/lib/actions/club-admin";
import { answerText, applicationStateMeta, approve, downloadCsv, newId, setApplicationState } from "@/lib/club-ops";
import { fmtDateTime, fmtDay } from "@/lib/dates";
import type { Application, ApplicationState } from "@/types/club";
import { useAdminApi, useClub } from "./store";
import { ConfirmButton, Empty, NoAccess } from "./ui";

const filters: { id: ApplicationState | "all"; label: string }[] = [
  { id: "pending", label: "Хүлээгдэж буй" },
  { id: "ok", label: "Зөвшөөрсөн" },
  { id: "no", label: "Татгалзсан" },
  { id: "all", label: "Бүгд" },
];
const stateMeta = applicationStateMeta;

export default function ApplicationsTab({ go }: { go: (tab: string) => void }) {
  const { s, clubId, slug, can, mutate, autosave } = useClub();
  const api = useAdminApi();
  const [filter, setFilter] = useState<ApplicationState | "all">("pending");
  const [q, setQ] = useState("");
  const count = (f: ApplicationState | "all") => (f === "all" ? s.applications.length : s.applications.filter((a) => a.state === f).length);
  const list = s.applications.filter(
    (a) => (filter === "all" || a.state === filter) && (a.name + a.school + a.email).toLowerCase().includes(q.trim().toLowerCase()),
  );
  const canDecide = can("members.manage");

  if (!can("responses.read")) return <NoAccess what="Элсэх хүсэлт" />;

  function exportCsv() {
    const labels = [...new Set(s.applications.flatMap((a) => a.answers.map((x) => x.label)))];
    downloadCsv(`elselt-${slug}.csv`, [
      ["Илгээсэн", "Төлөв", "Бүртгэлийн имэйл", ...labels, "Тэмдэглэл"],
      ...s.applications.map((a) => [
        fmtDateTime(a.submittedAt),
        stateMeta[a.state].label,
        a.email,
        ...labels.map((l) => answerText(a.answers.find((x) => x.label === l)?.value)),
        a.note,
      ]),
    ]);
  }

  const approveApp = async (id: string) => {
    const memberId = newId();
    const res = await mutate((st) => approve(st, id, memberId), () => approveApplicationAction(clubId, id, memberId));
    if (res.ok && (res.data as { memberId?: string } | undefined)?.memberId !== memberId) api.reload();
  };
  const setState = async (id: string, state: "pending" | "no") => {
    const wasApproved = s.applications.find((a) => a.id === id)?.state === "ok";
    const res = await mutate((st) => setApplicationState(st, id, state), () => setApplicationStateAction(clubId, id, state));
    // Undoing an approval may keep the member (as "left") when they already have attendance.
    if (res.ok && wasApproved) api.reload();
  };
  const setNote = (id: string, note: string) =>
    autosave(
      `note:${id}`,
      (st) => ({ ...st, applications: st.applications.map((x) => (x.id === id ? { ...x, note } : x)) }),
      (st) => setApplicationNoteAction(clubId, id, st.applications.find((x) => x.id === id)?.note ?? ""),
    );
  const remove = (id: string) =>
    void mutate((st) => ({ ...st, applications: st.applications.filter((x) => x.id !== id) }), () => deleteApplicationAction(clubId, id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="seg" role="group" aria-label="Шүүлтүүр">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label} <span className="opacity-60">{count(f.id)}</span>
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Нэрээр хайх…" aria-label="Хайх" className="input input-sm !w-56" />
        <button type="button" onClick={exportCsv} disabled={!s.applications.length} className="btn-ghost ml-auto !py-2 !text-sm">⤓ CSV татах</button>
      </div>

      {list.length ? (
        <div className="space-y-3">
          {list.map((a) => (
            <ApplicationCard
              key={a.id}
              app={a}
              canDecide={canDecide}
              onApprove={() => void approveApp(a.id)}
              onSet={(state) => void setState(a.id, state)}
              onNote={(note) => setNote(a.id, note)}
              onDelete={() => remove(a.id)}
              onMembers={() => go("members")}
            />
          ))}
        </div>
      ) : (
        <Empty>
          {filter === "pending"
            ? s.form.open
              ? "Шийдвэрлэх хүсэлт алга. Шинэ анкет ирэхэд энд харагдана."
              : "Шийдвэрлэх хүсэлт алга. Элсэлт хаалттай байна — «Элсэлтийн анкет» хэсгээс нээнэ үү."
            : "Хүсэлт олдсонгүй."}
        </Empty>
      )}
    </div>
  );
}

function ApplicationCard({ app, canDecide, onApprove, onSet, onNote, onDelete, onMembers }: {
  app: Application; canDecide: boolean; onApprove: () => void; onSet: (s: "pending" | "no") => void; onNote: (n: string) => void; onDelete: () => void; onMembers: () => void;
}) {
  const [open, setOpen] = useState(app.state === "pending");
  const why = app.answers.find((x) => x.core === "motivation");
  const meta = stateMeta[app.state];

  return (
    <article className="surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">
            {app.name} <span className="ml-1 text-xs font-normal text-mute">{app.school}</span>
          </p>
          <p className="mt-0.5 text-xs text-mute">
            Илгээсэн: {fmtDay(app.submittedAt)}
            {app.email && <> · <a href={`mailto:${app.email}`} className="underline-offset-4 hover:underline">{app.email}</a></>}
          </p>
        </div>
        <span className={`pill ${meta.pill}`}>{meta.label}</span>
      </div>

      {why && !open && <p className="mt-3 line-clamp-2 text-sm text-mute">“{answerText(why.value)}”</p>}

      {open && (
        <dl className="mt-4 grid gap-x-6 gap-y-3 rounded-xl bg-wash p-4 text-sm md:grid-cols-2">
          {app.answers.map((x) => {
            const v = answerText(x.value);
            return (
              <div key={x.qid} className={v.length > 60 ? "md:col-span-2" : ""}>
                <dt className="text-xs text-mute">{x.label}</dt>
                <dd className="mt-0.5 whitespace-pre-wrap break-words">{v || <span className="text-mute">—</span>}</dd>
              </div>
            );
          })}
        </dl>
      )}

      {open && (
        <label className="mt-3 block">
          <span className="label">Дотоод тэмдэглэл (зөвхөн танд харагдана)</span>
          <textarea value={app.note} maxLength={4000} onChange={(e) => onNote(e.target.value)} rows={2} placeholder="Ярилцлагын тэмдэглэл, санал…" className="input input-sm resize-y" />
        </label>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!canDecide || app.state === "withdrawn" ? null : app.state === "pending" ? (
          <>
            <button type="button" onClick={onApprove} className="btn !py-2 !text-sm">Зөвшөөрөх</button>
            <button type="button" onClick={() => onSet("no")} className="btn-ghost !py-2 !text-sm">Татгалзах</button>
          </>
        ) : (
          <>
            {app.state === "ok" && (
              <button type="button" onClick={onMembers} className="text-sm text-[#17692a] underline-offset-4 hover:underline">
                ✓ Гишүүдэд «Туршилтын» төлөвтэй нэмэгдсэн
              </button>
            )}
            <button type="button" onClick={() => onSet("pending")} className="link-btn">↺ Шийдвэрийг буцаах</button>
          </>
        )}
        <button type="button" onClick={() => setOpen(!open)} className="link-btn ml-auto">{open ? "Хураах" : "Анкет харах"}</button>
        {canDecide && <ConfirmButton onConfirm={onDelete} />}
      </div>
    </article>
  );
}
