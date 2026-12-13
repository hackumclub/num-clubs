"use client";

import { useState } from "react";
import { visibleQuestions } from "@/lib/club-ops";
import type { Answer, FormQuestion, QuestionType, RecruitForm } from "@/types/club";
import { useT } from "@/i18n/client";

const inputType: Partial<Record<QuestionType, string>> = { email: "email", phone: "tel", number: "number", date: "date", url: "url" };

type Props = {
  form: RecruitForm;
  onSubmit?: (answers: Record<string, Answer>) => void;
  /** Builder preview: inputs work, but nothing is sent. */
  preview?: boolean;
  /** Answers filled in from the applicant's account (name, student code). */
  initial?: Record<string, Answer>;
  submitting?: boolean;
  error?: string | null;
};

export { visibleQuestions };

/** Renders a club's recruitment form exactly as the president built it. */
export default function RecruitFormView({ form, onSubmit, preview, initial, submitting, error }: Props) {
  const t = useT().form;
  const [answers, setAnswers] = useState<Record<string, Answer>>(initial ?? {});
  const [missing, setMissing] = useState<string | null>(null);
  const questions = visibleQuestions(form);
  const set = (id: string, v: Answer) => setAnswers((a) => ({ ...a, [id]: v }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // Browsers can't mark a checkbox group as required, so check it here.
        const empty = questions.find((q) => q.type === "checkbox" && q.required && !(answers[q.id] as string[] | undefined)?.length);
        if (empty) {
          setMissing(empty.id);
          document.getElementById(empty.id)?.scrollIntoView({ block: "center", behavior: "smooth" });
          return;
        }
        setMissing(null);
        if (!preview) onSubmit?.(answers);
      }}
      className="flex w-full flex-col gap-5 rounded-[24px] border border-line/70 bg-white p-5 shadow-card md:gap-6 md:p-7"
    >
      {(form.intro || form.deadline) && (
        <div className="border-b border-line pb-5 text-sm leading-relaxed text-mute">
          {form.intro && <p>{form.intro}</p>}
          {form.deadline && <p className="mt-2 font-semibold text-ink">{t.deadline(form.deadline.replaceAll("-", "."))}</p>}
        </div>
      )}
      {questions.map((q, i) => (
        <QuestionInput key={q.id} q={q} n={i + 1} value={answers[q.id]} onChange={(v) => set(q.id, v)} invalid={missing === q.id} />
      ))}
      {!questions.length && <p className="text-center text-sm text-mute">{t.noQuestions}</p>}
      {error && <p role="alert" className="notice-error rounded-xl p-3 text-sm">{error}</p>}
      <button className="btn w-full" disabled={(preview && !questions.length) || submitting}>
        {preview ? t.submitPreview : submitting ? t.submitting : t.submit}
      </button>
    </form>
  );
}

function QuestionInput({ q, n, value, onChange, invalid }: {
  q: FormQuestion; n: number; value: Answer | undefined; onChange: (v: Answer) => void; invalid: boolean;
}) {
  const t = useT();
  const str = typeof value === "string" ? value : "";
  const list = Array.isArray(value) ? value : [];
  const label = (
    <span className="flex gap-1 text-[15px] font-semibold">
      <span>{n}.</span>
      <span>
        {q.label || <span className="text-mute">{t.form.untitled}</span>}
        {q.required && <span aria-hidden="true" className="ml-0.5 text-[#d64545]">*</span>}
      </span>
    </span>
  );
  const help = q.help ? <span className="text-sm text-mute">{q.help}</span> : null;
  const options = (q.options ?? []).filter(Boolean);

  if (q.type === "radio" || q.type === "checkbox")
    return (
      <fieldset id={q.id} className="flex flex-col gap-2">
        <legend className="mb-2">{label}</legend>
        {help}
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 text-sm transition-colors hover:border-brand/50 has-[:checked]:border-brand has-[:checked]:bg-wash">
            {q.type === "radio" ? (
              <input type="radio" name={q.id} value={o} checked={str === o} required={q.required} onChange={() => onChange(o)} className="accent-[#0a0a0a]" />
            ) : (
              <input type="checkbox" checked={list.includes(o)} onChange={(e) => onChange(e.target.checked ? [...list, o] : list.filter((x) => x !== o))} className="accent-[#0a0a0a]" />
            )}
            {o}
          </label>
        ))}
        {invalid && <span role="alert" className="text-sm text-[#d64545]">{t.form.pickOne}</span>}
      </fieldset>
    );

  const common = { id: q.id, required: q.required, value: str, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={q.id}>{label}</label>
      {help}
      {q.type === "long" ? (
        <textarea {...common} maxLength={5000} rows={3} className="input resize-y" />
      ) : q.type === "select" ? (
        <select {...common} className="input">
          <option value="" disabled>{t.form.choose}</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input
          {...common}
          maxLength={q.type === "number" || q.type === "date" ? undefined : 5000}
          type={inputType[q.type] ?? "text"}
          inputMode={q.type === "phone" ? "tel" : undefined}
          pattern={q.type === "phone" ? "[0-9]{8}" : undefined}
          title={q.type === "phone" ? t.register.phoneTitle : undefined}
          placeholder={q.type === "url" ? "https://" : undefined}
          className="input"
        />
      )}
    </div>
  );
}
