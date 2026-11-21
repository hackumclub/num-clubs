"use client";

import { useEffect, useRef, useState } from "react";
import RecruitFormView, { visibleQuestions } from "@/components/RecruitFormView";
import { saveFormAction } from "@/lib/actions/club-admin";
import { choiceTypes, defaultForm, FORM_LIMITS, questionBank, typeLabel } from "@/lib/club-defaults";
import { newId } from "@/lib/club-ops";
import type { FormQuestion, QuestionType, RecruitForm } from "@/types/club";
import { SaveStatus, useClub } from "./store";
import { ConfirmButton, Field, LinesEditor, NoAccess, Panel, Switch } from "./ui";

const typeIcon: Record<QuestionType, string> = {
  short: "Aa", long: "¶", radio: "◉", checkbox: "✓", select: "▾", number: "#", date: "31", url: "↗", email: "@", phone: "Tel",
};
const addOrder: QuestionType[] = ["short", "long", "radio", "checkbox", "select", "number", "date", "url", "email", "phone"];

export default function FormBuilderTab() {
  const { s, clubId, slug, lookups, can, autosave } = useClub();
  const form = s.form;
  const [showPreview, setShowPreview] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Every change goes through the latest local form, so fast typing never loses edits; the whole
  // form is saved to Supabase after a short pause.
  const edit = (fn: (f: RecruitForm) => RecruitForm) =>
    autosave("form", (st) => ({ ...st, form: fn(st.form) }), (st) => saveFormAction(clubId, st.form));
  const setForm = (patch: Partial<RecruitForm>) => edit((f) => ({ ...f, ...patch }));
  const setQ = (id: string, patch: Partial<FormQuestion>) =>
    edit((f) => ({ ...f, questions: f.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) }));
  const move = (id: string, by: number) =>
    edit((f) => {
      const qs = [...f.questions];
      const i = qs.findIndex((q) => q.id === id);
      const j = i + by;
      if (i < 0 || j < 0 || j >= qs.length) return f;
      [qs[i], qs[j]] = [qs[j], qs[i]];
      return { ...f, questions: qs };
    });
  const remove = (id: string) => edit((f) => ({ ...f, questions: f.questions.filter((q) => q.id !== id) }));
  const insert = (q: FormQuestion, after?: string) => {
    edit((f) => {
      const qs = [...f.questions];
      const i = after ? qs.findIndex((x) => x.id === after) + 1 : qs.length;
      qs.splice(i, 0, q);
      return { ...f, questions: qs };
    });
    setFocusId(q.id);
  };
  const add = (type: QuestionType, preset?: Partial<FormQuestion>) =>
    insert({
      id: newId(),
      type,
      label: "",
      required: false,
      options: choiceTypes.includes(type) ? ["Сонголт 1", "Сонголт 2"] : undefined,
      ...preset,
    });

  const visible = visibleQuestions(form);
  const used = new Set(form.questions.map((q) => q.label.trim()));
  const tooMany = form.questions.length >= FORM_LIMITS.questions;
  const pending = s.applications.filter((a) => a.state === "pending").length;

  if (!can("forms.manage")) return <NoAccess what="Элсэлтийн анкет" />;

  async function copyLink() {
    await navigator.clipboard?.writeText(`${window.location.origin}/clubs/${slug}/apply`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_460px]">
      <div className="min-w-0 space-y-6">
        <Panel
          title="Анкетын тохиргоо"
          desc={`${visible.length} асуулт харагдана · ${visible.filter((q) => q.required).length} нь заавал · ${s.applications.length} анкет ирсэн${pending ? ` (${pending} шийдвэрлээгүй)` : ""}`}
          actions={<SaveStatus />}
        >
          <div className="mb-5 flex items-center justify-between gap-4 rounded-xl bg-wash p-4">
            <div>
              <p className="font-semibold">{form.open ? "Элсэлт нээлттэй" : "Элсэлт хаалттай"}</p>
              <p className="text-sm text-mute">
                {form.open ? "Оюутнууд клубын хуудаснаас анкет бөглөх боломжтой." : "Анкет нийтэд харагдахгүй, шинэ хүсэлт ирэхгүй."}
              </p>
            </div>
            <Switch checked={form.open} onChange={(open) => setForm({ open })} label="Элсэлт нээлттэй эсэх" />
          </div>
          {form.open && (
            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-line p-3 text-sm">
              <span className="text-mute">Анкетын холбоос:</span>
              <a href={`/clubs/${slug}/apply`} target="_blank" className="min-w-0 truncate font-semibold underline-offset-4 hover:underline">/clubs/{slug}/apply ↗</a>
              <button type="button" onClick={() => void copyLink()} className="link-btn ml-auto">{copied ? "✓ Хуулсан" : "Холбоос хуулах"}</button>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Анкетын гарчиг" className="md:col-span-2">
              <input value={form.title} maxLength={200} onChange={(e) => setForm({ title: e.target.value })} className="input" />
            </Field>
            <Field label="Танилцуулга" hint="Анкетын дээд хэсэгт харагдана" className="md:col-span-2">
              <textarea value={form.intro} maxLength={2000} onChange={(e) => setForm({ intro: e.target.value })} rows={2} className="input resize-y" />
            </Field>
            <Field label="Эцсийн хугацаа" hint="Хоосон бол хугацаагүй">
              <input type="date" value={form.deadline} onChange={(e) => setForm({ deadline: e.target.value })} className="input" />
            </Field>
            <Field label="Илгээсний дараах мессеж">
              <input value={form.successMessage} maxLength={500} onChange={(e) => setForm({ successMessage: e.target.value })} className="input" />
            </Field>
          </div>
        </Panel>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight">Асуултууд</h2>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setShowPreview((v) => !v)} className="link-btn font-semibold xl:hidden">
              {showPreview ? "Засварлах руу буцах" : "Урьдчилан харах"}
            </button>
            <ConfirmButton onConfirm={() => edit((f) => ({ ...defaultForm(s.profile.name, lookups.schools), open: f.open }))} confirmLabel="Бүх өөрчлөлт устна. Дахин дарна уу">
              Анхны анкет руу буцаах
            </ConfirmButton>
          </div>
        </div>

        {showPreview ? (
          <div className="xl:hidden"><Preview form={form} /></div>
        ) : (
          <>
            <ol className="space-y-3">
              {form.questions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  n={i + 1}
                  first={i === 0}
                  last={i === form.questions.length - 1}
                  autoFocus={focusId === q.id}
                  onFocused={() => setFocusId(null)}
                  onChange={(patch) => setQ(q.id, patch)}
                  onMove={(by) => move(q.id, by)}
                  onRemove={() => remove(q.id)}
                  onDuplicate={() => !tooMany && insert({ ...q, id: newId(), core: undefined, hidden: false, label: `${q.label} (хуулбар)`.slice(0, FORM_LIMITS.label) }, q.id)}
                />
              ))}
            </ol>

            <Panel title="＋ Асуулт нэмэх" desc={tooMany ? `Нэг анкетад ${FORM_LIMITS.questions}-аас олон асуулт оруулах боломжгүй.` : "Хариултын төрлөө сонгоод асуултаа бичнэ үү."}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {addOrder.map((t) => (
                  <button key={t} type="button" disabled={tooMany} onClick={() => add(t)} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-left text-sm transition-colors hover:border-ink">
                    <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-wash text-xs font-bold">{typeIcon[t]}</span>
                    {typeLabel[t]}
                  </button>
                ))}
              </div>
              <p className="label mt-6">Бэлэн асуултаас нэмэх</p>
              <div className="flex flex-wrap gap-2">
                {questionBank.map((b) => {
                  const added = used.has(b.label);
                  return (
                    <button
                      key={b.label}
                      type="button"
                      disabled={added || tooMany}
                      onClick={() => add(b.type, { label: b.label, options: b.options ? [...b.options] : undefined, help: b.help })}
                      className="rounded-full border border-line px-3 py-1.5 text-sm transition-colors hover:border-ink disabled:cursor-default disabled:opacity-45 disabled:hover:border-line"
                    >
                      {added ? "✓ " : "＋ "}{b.label}
                    </button>
                  );
                })}
              </div>
            </Panel>
          </>
        )}
      </div>

      <aside className="hidden xl:block">
        <div className="sticky top-6">
          <p className="label">Урьдчилан харах</p>
          <div className="max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl"><Preview form={form} /></div>
        </div>
      </aside>
    </div>
  );
}

function Preview({ form }: { form: RecruitForm }) {
  return (
    <div className="form-page !min-h-0 rounded-2xl !px-4 !py-6">
      <p className="mb-4 text-center text-xl font-black tracking-tight">{form.title}</p>
      {/* blank questions are skipped on the public form too */}
      {!form.open && <p className="mb-4 rounded-xl bg-white p-3 text-center text-sm text-mute">Элсэлт хаалттай үед энэ анкет нийтэд харагдахгүй.</p>}
      {/* Remount when questions change so stale answers don't stick to the wrong question. */}
      <RecruitFormView key={form.questions.map((q) => q.id + q.type).join()} form={form} preview />
    </div>
  );
}

function QuestionCard({ q, n, first, last, autoFocus, onFocused, onChange, onMove, onRemove, onDuplicate }: {
  q: FormQuestion; n: number; first: boolean; last: boolean; autoFocus: boolean; onFocused: () => void;
  onChange: (p: Partial<FormQuestion>) => void; onMove: (by: number) => void; onRemove: () => void; onDuplicate: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!autoFocus) return;
    ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    ref.current?.focus({ preventScroll: true });
    onFocused();
  }, [autoFocus, onFocused]);

  const isChoice = choiceTypes.includes(q.type);
  // Long built-in lists (schools, years) start collapsed to keep the form short.
  const [optionsOpen, setOptionsOpen] = useState(!q.core);
  const locked = q.core === "name"; // the applicant's name is always asked

  return (
    <li className={`surface p-4 transition-opacity md:p-5 ${q.hidden ? "border border-dashed border-line !bg-transparent" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid size-7 place-items-center rounded-full bg-wash text-xs font-bold">{n}</span>
        {q.core && <span className="pill pill-info" title="Үндсэн асуулт: устгах боломжгүй, нууж болно">Үндсэн</span>}
        {q.hidden && <span className="pill pill-no">Нуусан</span>}
        <select
          value={q.type}
          disabled={!!q.core}
          onChange={(e) => {
            const type = e.target.value as QuestionType;
            const needs = choiceTypes.includes(type);
            onChange({ type, options: needs ? (q.options?.length ? q.options : ["Сонголт 1", "Сонголт 2"]) : undefined });
          }}
          aria-label="Хариултын төрөл"
          className="input input-sm ml-auto !w-auto disabled:opacity-60"
        >
          {addOrder.map((t) => <option key={t} value={t}>{typeLabel[t]}</option>)}
        </select>
        <div className="flex items-center">
          <IconBtn label="Дээш" disabled={first} onClick={() => onMove(-1)}>↑</IconBtn>
          <IconBtn label="Доош" disabled={last} onClick={() => onMove(1)}>↓</IconBtn>
          <IconBtn label="Хуулах" onClick={onDuplicate}>⧉</IconBtn>
          {!q.core && <ConfirmButton onConfirm={onRemove} confirmLabel="Устгах уу?" className="grid h-8 min-w-8 place-items-center rounded-lg px-2 text-sm text-mute hover:bg-wash hover:text-[#d64545]">✕</ConfirmButton>}
        </div>
      </div>

      <input
        ref={ref}
        maxLength={FORM_LIMITS.label}
        value={q.label}
        onChange={(e) => onChange({ label: e.target.value })}
        placeholder="Асуултаа бичнэ үү"
        aria-label={`${n}-р асуулт`}
        className="mt-3 w-full border-b border-line bg-transparent py-2 text-base font-semibold outline-none transition-colors placeholder:font-normal placeholder:text-mute focus:border-ink focus-visible:outline-none"
      />
      <input
        maxLength={FORM_LIMITS.help}
        value={q.help ?? ""}
        onChange={(e) => onChange({ help: e.target.value })}
        placeholder="Тайлбар, жишээ (заавал биш)"
        aria-label="Тайлбар"
        className="mt-1 w-full bg-transparent py-1.5 text-sm text-mute outline-none placeholder:text-mute/70 focus-visible:outline-none"
      />

      {isChoice && (
        <div className="mt-3 rounded-xl bg-wash p-3">
          {optionsOpen ? (
            <>
              <div className="flex items-center justify-between">
                <p className="label">Сонголтууд</p>
                {q.core && <button type="button" onClick={() => setOptionsOpen(false)} className="link-btn text-xs">Хураах</button>}
              </div>
              <LinesEditor value={q.options ?? []} onChange={(options) => onChange({ options })} placeholder="Сонголт" addLabel="＋ Сонголт нэмэх" min={1} />
            </>
          ) : (
            <button type="button" onClick={() => setOptionsOpen(true)} className="flex w-full items-center gap-3 text-left text-sm">
              <span className="min-w-0 flex-1 truncate text-mute">{q.options?.length ?? 0} сонголт: {q.options?.join(", ")}</span>
              <span className="shrink-0 font-semibold">Засах</span>
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-3 text-sm">
        <label className="flex items-center gap-2">
          <Switch checked={q.required} disabled={locked || q.hidden} onChange={(required) => onChange({ required })} label="Заавал бөглөх" />
          Заавал
        </label>
        {q.core && (
          <label className="flex items-center gap-2">
            <Switch checked={!q.hidden} disabled={locked} onChange={(show) => onChange({ hidden: !show })} label="Анкетад харуулах" />
            Анкетад харуулах
          </label>
        )}
        <span className="ml-auto text-xs text-mute">{typeLabel[q.type]}</span>
      </div>
    </li>
  );
}

function IconBtn({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid size-8 place-items-center rounded-lg text-mute transition-colors hover:bg-wash hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent">
      {children}
    </button>
  );
}
