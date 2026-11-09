"use client";

import { useState } from "react";
import { useClubState } from "@/hooks/use-club";
import { answerText, approve, downloadCsv, fmtDay, setApplicationState } from "@/lib/club-ops";
import { useClubStore } from "@/stores/club.store";
import type { Application, ApplicationState } from "@/types/club";
import { ConfirmButton, Empty } from "./ui";

const filters: { id: ApplicationState | "all"; label: string }[] = [
  { id: "pending", label: "Хүлээгдэж буй" },
  { id: "ok", label: "Зөвшөөрсөн" },
  { id: "no", label: "Татгалзсан" },
  { id: "all", label: "Бүгд" },
];
const stateMeta: Record<ApplicationState, { label: string; pill: string }> = {
  pending: { label: "Хүлээгдэж буй", pill: "pill-wait" },
  ok: { label: "Зөвшөөрсөн", pill: "pill-ok" },
  no: { label: "Татгалзсан", pill: "pill-no" },
};

export default function ApplicationsTab({ clubId, go }: { clubId: string; go: (tab: string) => void }) {
  const s = useClubState(clubId);
  const update = useClubStore((st) => st.update);
  const [filter, setFilter] = useState<ApplicationState | "all">("pending");
  const [q, setQ] = useState("");
  const count = (f: ApplicationState | "all") => (f === "all" ? s.applications.length : s.applications.filter((a) => a.state === f).length);
  const list = s.applications.filter(
    (a) => (filter === "all" || a.state === filter) && (a.name + a.school).toLowerCase().includes(q.trim().toLowerCase()),
  );

  function exportCsv() {
    const labels = [...new Set(s.applications.flatMap((a) => a.answers.map((x) => x.label)))];
    downloadCsv(`elselt-${clubId}.csv`, [
      ["Илгээсэн", "Төлөв", ...labels, "Тэмдэглэл"],
      ...s.applications.map((a) => [
        fmtDay(a.submittedAt),
        stateMeta[a.state].label,
        ...labels.map((l) => answerText(a.answers.find((x) => x.label === l)?.value)),
        a.note,
      ]),
    ]);
  }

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
              onApprove={() => update(clubId, (st) => approve(st, a.id))}
              onSet={(state) => update(clubId, (st) => setApplicationState(st, a.id, state))}
              onNote={(note) => update(clubId, (st) => ({ ...st, applications: st.applications.map((x) => (x.id === a.id ? { ...x, note } : x)) }))}
              onDelete={() => update(clubId, (st) => ({ ...st, applications: st.applications.filter((x) => x.id !== a.id) }))}
              onMembers={() => go("members")}
            />
          ))}
        </div>
      ) : (
        <Empty>
          {filter === "pending" ? "Шийдвэрлэх хүсэлт алга. Шинэ анкет ирэхэд энд харагдана." : "Хүсэлт олдсонгүй."}
        </Empty>
      )}
    </div>
  );
}

function ApplicationCard({ app, onApprove, onSet, onNote, onDelete, onMembers }: {
  app: Application; onApprove: () => void; onSet: (s: "pending" | "no") => void; onNote: (n: string) => void; onDelete: () => void; onMembers: () => void;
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
          <p className="mt-0.5 text-xs text-mute">Илгээсэн: {fmtDay(app.submittedAt)}</p>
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
          <textarea value={app.note} onChange={(e) => onNote(e.target.value)} rows={2} placeholder="Ярилцлагын тэмдэглэл, санал…" className="input input-sm resize-y" />
        </label>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {app.state === "pending" ? (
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
        <ConfirmButton onConfirm={onDelete} />
      </div>
    </article>
  );
}
