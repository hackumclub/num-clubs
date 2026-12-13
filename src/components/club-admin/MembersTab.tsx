"use client";

import { Fragment, memo, useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  addMemberAction,
  removeMembersAction,
  removeRoleAction,
  renameRoleAction,
  saveMemberAction,
  saveSettingsAction,
  updateMembersAction,
} from "@/lib/actions/club-admin";
import { yearOptions } from "@/lib/club-defaults";
import { downloadCsv, memberAttendance, newId, statusColor, statusMeta, statusOrder } from "@/lib/club-ops";
import { todayLocal } from "@/lib/dates";
import type { ClubSettings, ClubState, Member, MemberStatus } from "@/types/club";
import { useClub } from "./store";
import { ConfirmButton, Empty, Field, LinesEditor, NoAccess, Panel } from "./ui";

type Filter = MemberStatus | "current" | "attention";
type Sort = "default" | "name" | "attendance" | "joined";
// Rows rendered at first; "show more" adds the next batch. Each row carries two or three dropdowns, so a long first
// page made the tab slow to open.
const PAGE = 40;

export default function MembersTab() {
  const { s, clubId, slug, lookups, can, mutate, autosave } = useClub();
  const { roles, terms } = s.settings;
  const [filter, setFilter] = useState<Filter>("current");
  const [role, setRole] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("default");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [panel, setPanel] = useState<"add" | "roles" | null>(null);
  const [limit, setLimit] = useState(PAGE);
  // The list follows a deferred copy of the search text, so typing stays instant while the table catches up.
  const query = useDeferredValue(q);

  const stats = useMemo(() => new Map(s.members.map((m) => [m.id, memberAttendance(s.meetings, m.id)])), [s.members, s.meetings]);
  const needsAttention = (m: Member) => (m.status === "active" || m.status === "probation") && (stats.get(m.id)?.missedInRow ?? 0) >= 3;
  const attention = s.members.filter(needsAttention);

  const list = useMemo(() => {
    const term = query.trim().toLowerCase();
    const out = s.members.filter(
      (m) =>
        (filter === "current" ? m.status !== "left" : filter === "attention" ? needsAttention(m) : m.status === filter) &&
        (role === "all" || m.role === role) &&
        (m.name + m.studentId + m.phone).toLowerCase().includes(term),
    );
    if (sort === "name") out.sort((a, b) => a.name.localeCompare(b.name, "mn"));
    if (sort === "joined") out.sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
    if (sort === "attendance") out.sort((a, b) => (stats.get(a.id)?.rate ?? 101) - (stats.get(b.id)?.rate ?? 101));
    return out;
    // needsAttention only reads `stats`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.members, filter, role, query, sort, stats]);

  const applyPatch = (m: Member, patch: Partial<Member>): Member => {
    const next = { ...m, ...patch };
    if (patch.status === "leave" && !next.leaveTerm) next.leaveTerm = terms[0] ?? "";
    if (patch.status && patch.status !== "leave") next.leaveTerm = "";
    return next;
  };
  /** Status / role change for one or many members, saved at once. */
  const setMembers = (ids: Set<string> | string[], patch: Pick<Partial<Member>, "status" | "role" | "leaveTerm">) => {
    const set = new Set(ids);
    const sent = { ...patch, ...(patch.status === "leave" ? { leaveTerm: patch.leaveTerm ?? terms[0] ?? "" } : {}) };
    void mutate(
      (st) => ({ ...st, members: st.members.map((m) => (set.has(m.id) ? applyPatch(m, patch) : m)) }),
      () => updateMembersAction(clubId, [...set], sent),
    );
  };
  /** Free-text edits of one member (name, phone, note…), saved after a pause in typing. */
  const editMember = (id: string, patch: Partial<Member>) =>
    autosave(
      `member:${id}`,
      (st) => ({ ...st, members: st.members.map((m) => (m.id === id ? applyPatch(m, patch) : m)) }),
      (st) => {
        const m = st.members.find((x) => x.id === id);
        return m ? saveMemberAction(clubId, m) : Promise.resolve({ ok: true });
      },
    );
  const removeMembers = (ids: string[]) => {
    const set = new Set(ids);
    void mutate((st) => ({ ...st, members: st.members.filter((m) => !set.has(m.id)) }), () => removeMembersAction(clubId, ids));
    setSelected(new Set());
  };
  const addMember = (m: Member) => void mutate((st) => ({ ...st, members: [m, ...st.members] }), () => addMemberAction(clubId, m));

  const toggle = (id: string) => setSelected((cur) => {
    const next = new Set(cur);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  // Rows get one stable object whose methods call the latest handlers, so memo() can skip rows that didn't change.
  const latest = useRef({ setMembers, toggle, editMember, removeMembers, setExpanded });
  // Runs after every render on purpose (the handlers are new each render); it only stores them, it never sets state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    latest.current = { setMembers, toggle, editMember, removeMembers, setExpanded };
  });
  const rowActions = useMemo<RowActions>(() => ({
    setMembers: (ids, patch) => latest.current.setMembers(ids, patch),
    toggle: (id) => latest.current.toggle(id),
    editMember: (id, patch) => latest.current.editMember(id, patch),
    removeMembers: (ids) => latest.current.removeMembers(ids),
    setExpanded: (id) => latest.current.setExpanded(id),
  }), []);

  if (!can("members.manage")) return <NoAccess what="Гишүүдийн жагсаалт" />;

  const allShownSelected = list.length > 0 && list.slice(0, limit).every((m) => selected.has(m.id));

  function exportCsv() {
    downloadCsv(`gishuud-${slug}.csv`, [
      ["Нэр", "Оюутны код", "Сургууль", "Курс", "Үүрэг", "Төлөв", "Чөлөөний хугацаа", "Ирц %", "Утас", "Имэйл", "Элссэн", "Тэмдэглэл"],
      ...list.map((m) => [m.name, m.studentId, m.school, m.year, m.role, statusMeta[m.status].label, m.leaveTerm, stats.get(m.id)?.rate ?? "", m.phone, m.email, m.joinedAt, m.note]),
    ]);
  }

  const cards: { id: Filter; label: string; n: number }[] = [
    { id: "current", label: "Нийт гишүүн", n: s.members.filter((m) => m.status !== "left").length },
    ...statusOrder.map((st) => ({ id: st as Filter, label: statusMeta[st].label, n: s.members.filter((m) => m.status === st).length })),
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => { setFilter(c.id); setLimit(PAGE); }}
            className={`rounded-2xl border p-4 text-left transition-colors ${filter === c.id ? "border-ink bg-white" : "border-line bg-white hover:border-mute"}`}
          >
            <p className="flex items-center gap-2 text-xs text-mute">
              {c.id !== "current" && <span aria-hidden="true" className="size-2 rounded-full" style={{ background: statusColor[c.id as MemberStatus] }} />}
              {c.label}
            </p>
            <p className="mt-1 text-2xl font-black tracking-tight">{c.n}</p>
          </button>
        ))}
      </div>

      {attention.length > 0 && (
        <div className="notice-warn flex flex-wrap items-center gap-3 rounded-2xl p-4 text-sm">
          <p className="flex-1"><b>{attention.length} гишүүн</b> сүүлийн 3 хуралд дараалан тасалсан.</p>
          <button type="button" onClick={() => setFilter("attention")} className="font-semibold underline underline-offset-4">Харах</button>
          <button type="button" onClick={() => setMembers(attention.map((m) => m.id), { status: "inactive" })} className="rounded-lg bg-[#7a5200] px-3 py-1.5 font-semibold text-white">
            Бүгдийг «Идэвхгүй» болгох
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Нэр, код, утсаар хайх…" aria-label="Хайх" className="input input-sm !w-64" />
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Үүрэг" className="input input-sm !w-auto">
          <option value="all">Бүх үүрэг</option>
          {roles.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Эрэмбэлэх" className="input input-sm !w-auto">
          <option value="default">Үндсэн дараалал</option>
          <option value="name">Нэрээр</option>
          <option value="attendance">Ирц багаас нь</option>
          <option value="joined">Шинээр элссэнээс</option>
        </select>
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" onClick={() => setPanel(panel === "roles" ? null : "roles")} className="btn-ghost !py-2 !text-sm">Үүрэг, чөлөө</button>
          <button type="button" onClick={exportCsv} className="btn-ghost !py-2 !text-sm">⤓ CSV</button>
          <button type="button" onClick={() => setPanel(panel === "add" ? null : "add")} className="btn !py-2 !text-sm">＋ Гишүүн нэмэх</button>
        </div>
      </div>

      {panel === "add" && <AddMember roles={roles} terms={terms} schools={lookups.schools} onClose={() => setPanel(null)} onAdd={addMember} />}
      {panel === "roles" && <RolesEditor state={s} clubId={clubId} onClose={() => setPanel(null)} />}

      {selected.size > 0 && (
        <div className="sticky top-2 z-20 flex flex-wrap items-center gap-3 rounded-2xl bg-[#1f2533] p-3 pl-5 text-sm text-white shadow-lg">
          <b>{selected.size} сонгосон</b>
          <select value="" onChange={(e) => e.target.value && setMembers(selected, { status: e.target.value as MemberStatus })} aria-label="Төлөв өөрчлөх" className="rounded-lg bg-white/15 px-2 py-1.5">
            <option value="" className="text-ink">Төлөв өөрчлөх…</option>
            {statusOrder.map((st) => <option key={st} value={st} className="text-ink">{statusMeta[st].label}</option>)}
          </select>
          <select value="" onChange={(e) => e.target.value && setMembers(selected, { role: e.target.value })} aria-label="Үүрэг өөрчлөх" className="rounded-lg bg-white/15 px-2 py-1.5">
            <option value="" className="text-ink">Үүрэг өгөх…</option>
            {roles.map((r) => <option key={r} className="text-ink">{r}</option>)}
          </select>
          <ConfirmButton onConfirm={() => removeMembers([...selected])} className="text-white/80 hover:text-white">Жагсаалтаас хасах</ConfirmButton>
          <button type="button" onClick={() => setSelected(new Set())} className="ml-auto text-white/80 hover:text-white">Цуцлах ✕</button>
        </div>
      )}

      {list.length ? (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-mute">
              <tr>
                <th className="w-10 py-3 pl-4">
                  <input
                    type="checkbox"
                    aria-label="Бүгдийг сонгох"
                    checked={allShownSelected}
                    onChange={() => setSelected(allShownSelected ? new Set() : new Set(list.slice(0, limit).map((m) => m.id)))}
                    className="accent-[#0a0a0a]"
                  />
                </th>
                <th className="px-3 py-3 font-normal">Нэр</th>
                <th className="px-3 py-3 font-normal">Сургууль</th>
                <th className="px-3 py-3 font-normal">Үүрэг</th>
                <th className="px-3 py-3 font-normal">Төлөв</th>
                <th className="px-3 py-3 font-normal">Ирц</th>
                <th className="px-3 py-3 font-normal">Элссэн</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {list.slice(0, limit).map((m) => (
                <MemberRow
                  key={m.id}
                  m={m}
                  att={stats.get(m.id)}
                  warn={needsAttention(m)}
                  isOpen={expanded === m.id}
                  isSelected={selected.has(m.id)}
                  roles={roles}
                  terms={terms}
                  schools={lookups.schools}
                  actions={rowActions}
                />
              ))}
            </tbody>
          </table>
          {list.length > limit && (
            <button type="button" onClick={() => setLimit(limit + PAGE)} className="w-full border-t border-line py-3 text-sm font-semibold hover:bg-wash">
              Цааш харуулах ({list.length - limit} үлдсэн)
            </button>
          )}
        </div>
      ) : (
        <Empty>Гишүүн олдсонгүй.</Empty>
      )}
    </div>
  );
}

type RowActions = {
  setMembers: (ids: string[], patch: Pick<Partial<Member>, "status" | "role" | "leaveTerm">) => void;
  toggle: (id: string) => void;
  editMember: (id: string, patch: Partial<Member>) => void;
  removeMembers: (ids: string[]) => void;
  setExpanded: (id: string | null) => void;
};

/** One member row (+ its details row when open). memo(): typing in the search or ticking another row doesn't redraw it. */
const MemberRow = memo(function MemberRow({ m, att, warn, isOpen, isSelected, roles, terms, schools, actions }: {
  m: Member; att: ReturnType<typeof memberAttendance> | undefined; warn: boolean; isOpen: boolean; isSelected: boolean;
  roles: string[]; terms: string[]; schools: string[]; actions: RowActions;
}) {
  return (
    <Fragment>
      <tr className={`border-b border-line ${isSelected ? "bg-wash" : "hover:bg-wash/60"}`}>
        <td className="py-2.5 pl-4">
          <input type="checkbox" aria-label={`${m.name} сонгох`} checked={isSelected} onChange={() => actions.toggle(m.id)} className="accent-[#0a0a0a]" />
        </td>
        <td className="px-3 py-2.5">
          <p className="font-semibold">{m.name}</p>
          <p className="text-xs text-mute">{m.studentId}</p>
        </td>
        <td className="px-3 py-2.5 text-mute">{m.school} · {m.year}</td>
        <td className="px-3 py-2.5">
          <select value={m.role} onChange={(e) => actions.setMembers([m.id], { role: e.target.value })} aria-label={`${m.name}-ийн үүрэг`} className="input input-sm !w-auto !py-1.5">
            {!roles.includes(m.role) && <option>{m.role}</option>}
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
        </td>
        <td className="px-3 py-2.5">
          <div className="flex flex-col items-start gap-1">
            <span className="relative inline-flex items-center">
              <select
                value={m.status}
                onChange={(e) => actions.setMembers([m.id], { status: e.target.value as MemberStatus })}
                aria-label={`${m.name}-ийн төлөв`}
                className={`pill ${statusMeta[m.status].pill} cursor-pointer appearance-none !pr-6 outline-none`}
              >
                {statusOrder.map((st) => <option key={st} value={st}>{statusMeta[st].label}</option>)}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute right-2 text-[10px] opacity-60">▾</span>
            </span>
            {m.status === "leave" && (
              <select value={m.leaveTerm} onChange={(e) => actions.setMembers([m.id], { leaveTerm: e.target.value })} aria-label="Чөлөөний хугацаа" className="bg-transparent text-xs text-mute outline-none">
                {!terms.includes(m.leaveTerm) && m.leaveTerm && <option>{m.leaveTerm}</option>}
                {terms.map((t) => <option key={t}>{t}</option>)}
              </select>
            )}
          </div>
        </td>
        <td className="px-3 py-2.5">
          {att?.rate === null || !att ? (
            <span className="text-mute">—</span>
          ) : (
            <span className="flex items-center gap-2" title={`${att.total} хурлаас ${att.came}-д ирсэн`}>
              <span className="h-1.5 w-12 overflow-hidden rounded-full bg-wash">
                <span className="block h-full rounded-full" style={{ width: `${att.rate}%`, background: att.rate >= 75 ? "#00ab84" : att.rate >= 50 ? "#e8a317" : "#d64545" }} />
              </span>
              <span className="tabular-nums">{att.rate}%</span>
              {warn && <span title="Сүүлийн 3 хуралд дараалан тасалсан" className="text-[#c27c00]">⚠</span>}
            </span>
          )}
        </td>
        <td className="px-3 py-2.5 text-mute">{m.joinedAt.replaceAll("-", ".")}</td>
        <td className="pr-3">
          <button type="button" onClick={() => actions.setExpanded(isOpen ? null : m.id)} aria-expanded={isOpen} aria-label="Дэлгэрэнгүй" className="grid size-8 place-items-center rounded-lg text-mute hover:bg-wash hover:text-ink">
            {isOpen ? "▴" : "▾"}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr className="border-b border-line bg-wash/50">
          <td colSpan={8} className="px-4 py-4">
            <MemberDetails m={m} terms={terms} schools={schools} onChange={(patch) => actions.editMember(m.id, patch)} onRemove={() => actions.removeMembers([m.id])} />
          </td>
        </tr>
      )}
    </Fragment>
  );
});

function MemberDetails({ m, terms, schools, onChange, onRemove }: {
  m: Member; terms: string[]; schools: string[]; onChange: (p: Partial<Member>) => void; onRemove: () => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Нэр"><input value={m.name} maxLength={120} onChange={(e) => onChange({ name: e.target.value })} className="input input-sm" /></Field>
      <Field label="Оюутны код"><input value={m.studentId} maxLength={40} onChange={(e) => onChange({ studentId: e.target.value })} className="input input-sm" /></Field>
      <Field label="Утас"><input value={m.phone} maxLength={30} onChange={(e) => onChange({ phone: e.target.value })} inputMode="tel" className="input input-sm" /></Field>
      <Field label="Имэйл"><input value={m.email} maxLength={200} onChange={(e) => onChange({ email: e.target.value })} type="email" className="input input-sm" /></Field>
      <Field label="Сургууль">
        <select value={m.school} onChange={(e) => onChange({ school: e.target.value })} className="input input-sm">
          {!schools.includes(m.school) && <option>{m.school}</option>}
          {schools.map((x) => <option key={x}>{x}</option>)}
        </select>
      </Field>
      <Field label="Курс">
        <select value={m.year} onChange={(e) => onChange({ year: e.target.value })} className="input input-sm">
          {!yearOptions.includes(m.year) && <option>{m.year}</option>}
          {yearOptions.map((x) => <option key={x}>{x}</option>)}
        </select>
      </Field>
      <Field label="Элссэн огноо"><input type="date" value={m.joinedAt} onChange={(e) => onChange({ joinedAt: e.target.value })} className="input input-sm" /></Field>
      {m.status === "leave" ? (
        <Field label="Чөлөөний хугацаа" hint="Жишээ: 2026 намар">
          <input value={m.leaveTerm} maxLength={60} onChange={(e) => onChange({ leaveTerm: e.target.value })} list="leave-terms" className="input input-sm" />
          <datalist id="leave-terms">{terms.map((t) => <option key={t} value={t} />)}</datalist>
        </Field>
      ) : <div />}
      <Field label="Тэмдэглэл" className="sm:col-span-2 lg:col-span-3">
        <input value={m.note} maxLength={1000} onChange={(e) => onChange({ note: e.target.value })} placeholder="Жишээ: Гадаадад солилцоогоор явсан" className="input input-sm" />
      </Field>
      <div className="flex items-end justify-end pb-2">
        <ConfirmButton onConfirm={onRemove}>Жагсаалтаас хасах</ConfirmButton>
      </div>
    </div>
  );
}

function AddMember({ roles, terms, schools, onAdd, onClose }: {
  roles: string[]; terms: string[]; schools: string[]; onAdd: (m: Member) => void; onClose: () => void;
}) {
  const blank = { name: "", studentId: "", school: schools[0] ?? "", year: yearOptions[0], role: roles.includes("Гишүүн") ? "Гишүүн" : roles[roles.length - 1], status: "active" as MemberStatus, phone: "" };
  const [f, setF] = useState(blank);
  return (
    <Panel title="Шинэ гишүүн" actions={<button type="button" onClick={onClose} className="link-btn">Хаах ✕</button>}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onAdd({ ...f, name: f.name.trim(), id: newId(), leaveTerm: f.status === "leave" ? (terms[0] ?? "") : "", note: "", email: "", joinedAt: todayLocal() });
          setF(blank);
        }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Field label="Нэр"><input required maxLength={120} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="input input-sm" placeholder="Нэр О." /></Field>
        <Field label="Оюутны код"><input value={f.studentId} onChange={(e) => setF({ ...f, studentId: e.target.value })} className="input input-sm" /></Field>
        <Field label="Сургууль">
          <select value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} className="input input-sm">{schools.map((x) => <option key={x}>{x}</option>)}</select>
        </Field>
        <Field label="Курс">
          <select value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} className="input input-sm">{yearOptions.map((x) => <option key={x}>{x}</option>)}</select>
        </Field>
        <Field label="Үүрэг">
          <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} className="input input-sm">{roles.map((x) => <option key={x}>{x}</option>)}</select>
        </Field>
        <Field label="Төлөв">
          <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as MemberStatus })} className="input input-sm">
            {statusOrder.map((st) => <option key={st} value={st}>{statusMeta[st].label}</option>)}
          </select>
        </Field>
        <Field label="Утас"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" className="input input-sm" /></Field>
        <div className="flex items-end"><button className="btn w-full !py-2 !text-sm">Нэмэх</button></div>
      </form>
    </Panel>
  );
}

function RolesEditor({ state, clubId, onClose }: { state: ClubState; clubId: string; onClose: () => void }) {
  const { mutate, autosave } = useClub();
  const [draft, setDraft] = useState("");
  const { roles } = state.settings;
  const usage = (r: string) => state.members.filter((m) => m.role === r).length;
  const withSettings = (st: ClubState, patch: Partial<ClubSettings>): ClubState => ({ ...st, settings: { ...st.settings, ...patch } });

  const rename = (from: string, to: string) => {
    const settings = { ...state.settings, roles: roles.map((r) => (r === from ? to : r)) };
    void mutate(
      (st) => ({ ...withSettings(st, settings), members: st.members.map((m) => (m.role === from ? { ...m, role: to } : m)) }),
      () => renameRoleAction(clubId, from, to, settings),
    );
  };
  const remove = (r: string) => {
    const left = roles.filter((x) => x !== r);
    const next = left.length ? left : ["Гишүүн"];
    const fallback = next.includes("Гишүүн") ? "Гишүүн" : next[next.length - 1];
    const settings = { ...state.settings, roles: next };
    void mutate(
      (st) => ({ ...withSettings(st, settings), members: st.members.map((m) => (m.role === r ? { ...m, role: fallback } : m)) }),
      () => removeRoleAction(clubId, r, fallback, settings),
    );
  };
  const add = (v: string) => {
    const settings = { ...state.settings, roles: [...roles, v] };
    void mutate((st) => withSettings(st, settings), () => saveSettingsAction(clubId, settings));
  };
  // Leave terms are a plain list; save after a pause, skipping blank lines.
  const tidy = (l: string[]) => l.map((t) => t.trim()).filter(Boolean);
  const saveLists = (st: ClubState) =>
    saveSettingsAction(clubId, { ...st.settings, terms: tidy(st.settings.terms), meetingKinds: tidy(st.settings.meetingKinds) });
  const setTerms = (terms: string[]) => autosave("settings:lists", (st) => withSettings(st, { terms }), saveLists);
  const setKinds = (meetingKinds: string[]) => autosave("settings:lists", (st) => withSettings(st, { meetingKinds }), saveLists);

  return (
    <Panel title="Үүрэг, чөлөө, хурлын төрөл" desc="Нэрийг өөрчлөхөд тухайн үүрэгтэй бүх гишүүнд шинэчлэгдэнэ. Устгавал «Гишүүн» болно." actions={<button type="button" onClick={onClose} className="link-btn">Хаах ✕</button>}>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((r) => (
          <li key={r} className="flex items-center gap-2">
            <input
              defaultValue={r}
              maxLength={60}
              onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== r && !roles.includes(v)) rename(r, v); else e.target.value = r; }}
              aria-label="Үүргийн нэр"
              className="input input-sm"
            />
            <span className="w-10 shrink-0 text-right text-xs text-mute" title="Энэ үүрэгтэй гишүүд">{usage(r)}</span>
            <ConfirmButton onConfirm={() => remove(r)} confirmLabel="?" className="link-btn link-btn-danger px-1">✕</ConfirmButton>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = draft.trim();
          if (v && !roles.includes(v)) add(v);
          setDraft("");
        }}
        className="mt-4 flex gap-2"
      >
        <input value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} placeholder="Шинэ үүрэг, ж: Маркетингийн ахлагч" aria-label="Шинэ үүрэг" className="input input-sm max-w-sm" />
        <button className="btn-ghost !py-2 !text-sm">Нэмэх</button>
      </form>

      <div className="mt-8 grid gap-8 border-t border-line pt-5 md:grid-cols-2">
        <div>
          <p className="font-semibold">Чөлөөний хугацаанууд</p>
          <p className="mb-3 text-sm text-mute">«Чөлөөтэй» төлөвтэй гишүүнд сонгох улирлууд.</p>
          <LinesEditor value={state.settings.terms} onChange={setTerms} placeholder="Жишээ: 2027 хавар" addLabel="＋ Улирал нэмэх" />
        </div>
        <div>
          <p className="font-semibold">Хурлын төрлүүд</p>
          <p className="mb-3 text-sm text-mute">«Ирц» хэсэгт хурал үүсгэхэд сонгоно.</p>
          <LinesEditor value={state.settings.meetingKinds} onChange={setKinds} placeholder="Жишээ: Бэлтгэл" addLabel="＋ Төрөл нэмэх" min={1} />
        </div>
      </div>
    </Panel>
  );
}
