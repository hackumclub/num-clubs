"use client";

import { Stat } from "@/components/DashShell";
import {
  attendees,
  meetingCounts,
  memberAttendance,
  memberCount,
  statusColor,
  statusMeta,
  statusOrder,
} from "@/lib/club-ops";
import { fmtDay, fmtMeetingDate } from "@/lib/dates";
import { useClub } from "./store";
import { Panel } from "./ui";

export default function OverviewTab({ go }: { go: (tab: string) => void }) {
  const { s, can } = useClub();
  const pending = s.applications.filter((a) => a.state === "pending");
  const now = new Date().toISOString();
  const upcoming = s.events.filter((e) => e.startsAt >= now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const people = attendees(s.members, false);
  const recent = s.meetings.slice(0, 4);
  const rates = recent.map((m) => meetingCounts(m, people).rate).filter((r): r is number => r !== null);
  const avg = rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : null;
  const byStatus = statusOrder.map((st) => ({ st, n: s.members.filter((m) => m.status === st).length }));
  const total = s.members.length || 1;
  const missing = s.members.filter((m) => (m.status === "active" || m.status === "probation") && memberAttendance(s.meetings, m.id).missedInRow >= 3);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Гишүүд" value={memberCount(s)} note={`${byStatus[0].n} идэвхтэй · ${byStatus[2].n} чөлөөтэй`} />
        <Stat label="Шинэ хүсэлт" value={pending.length} note={s.form.open ? "Элсэлт нээлттэй" : "Элсэлт хаалттай"} />
        <Stat label="Удахгүй эвент" value={upcoming.length} note={upcoming[0] ? `Дараагийнх: ${upcoming[0].title}` : "Төлөвлөсөн эвент алга"} />
        <Stat label="Дундаж ирц" value={avg === null ? "—" : `${avg}%`} note={`Сүүлийн ${rates.length} хурал`} />
      </div>

      {s.status !== "active" && (
        <div className="notice-warn rounded-2xl p-4 text-sm">
          Клуб нийтлэгдээгүй байна: нийтийн хуудас харагдахгүй, анкет хүлээн авахгүй. Системийн админ нийтэлнэ.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {can("members.manage") && <button onClick={() => go("attendance")} className="btn !py-2 !text-sm">✓ Ирц бүртгэх</button>}
        {can("content.publish") && <button onClick={() => go("posts")} className="btn-ghost !py-2 !text-sm">＋ Мэдэгдэл нийтлэх</button>}
        {can("content.publish") && <button onClick={() => go("events")} className="btn-ghost !py-2 !text-sm">＋ Арга хэмжээ нэмэх</button>}
        {can("forms.manage") && <button onClick={() => go("form")} className="btn-ghost !py-2 !text-sm">Анкет засах</button>}
        {can("club.update") && <button onClick={() => go("page")} className="btn-ghost !py-2 !text-sm">Клубын хуудас засах</button>}
      </div>

      {missing.length > 0 && (
        <div className="notice-warn flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-sm">
          <p><b>{missing.length} гишүүн</b> сүүлийн 3 хуралд дараалан тасалсан байна. Төлөвийг нь шалгана уу.</p>
          <button onClick={() => go("members")} className="font-semibold underline underline-offset-4">Гишүүд рүү очих</button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Гишүүдийн төлөв" actions={<button onClick={() => go("members")} className="link-btn">Удирдах →</button>}>
          <div className="flex h-3 overflow-hidden rounded-full bg-wash">
            {byStatus.map(({ st, n }) => n > 0 && <div key={st} style={{ width: `${(n / total) * 100}%`, background: statusColor[st] }} title={`${statusMeta[st].label}: ${n}`} />)}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {byStatus.map(({ st, n }) => (
              <li key={st} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: statusColor[st] }} />
                <span className="flex-1 text-mute">{statusMeta[st].label}</span>
                <b>{n}</b>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Шинэ хүсэлтүүд" actions={<button onClick={() => go("requests")} className="link-btn">Бүгд →</button>}>
          {pending.length ? (
            <ul className="divide-y divide-line">
              {pending.slice(0, 4).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{a.name}</p>
                    <p className="text-xs text-mute">{a.school}</p>
                  </div>
                  <span className="shrink-0 text-xs text-mute">{fmtDay(a.submittedAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mute">Шийдвэрлэх хүсэлт алга.</p>
          )}
        </Panel>

        <Panel title="Сүүлийн хурлууд" actions={<button onClick={() => go("attendance")} className="link-btn">Ирц →</button>}>
          {recent.length ? (
            <ul className="space-y-3">
              {recent.map((m) => {
                const { rate, counts } = meetingCounts(m, people);
                return (
                  <li key={m.id} className="text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="truncate font-semibold">{m.title}</span>
                      <span className="shrink-0 text-mute">{rate === null ? "—" : `${rate}%`}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wash">
                        <div className="h-full rounded-full bg-[#22a03b]" style={{ width: `${rate ?? 0}%` }} />
                      </div>
                      <span className="w-40 shrink-0 text-right text-xs text-mute">{fmtMeetingDate(m.date).split(" · ")[0]} · {counts.present + counts.late} ирсэн</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-mute">Хурал бүртгэгдээгүй байна.</p>
          )}
        </Panel>

        <Panel title="Удахгүй болох эвент" actions={<button onClick={() => go("events")} className="link-btn">Бүгд →</button>}>
          {upcoming.length ? (
            <ul className="divide-y divide-line">
              {upcoming.slice(0, 4).map((e) => {
                const taken = Math.max(e.taken, s.registrations[e.id]?.length ?? 0);
                return (
                  <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{e.title}</p>
                      <p className="text-xs text-mute">{e.date} · {e.place}</p>
                    </div>
                    <span className="shrink-0 text-xs text-mute">{taken}/{e.seats}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-mute">Удахгүй болох эвент алга.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
