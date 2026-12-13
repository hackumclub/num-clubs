"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { statusMeta } from "@/lib/club-ops";
import { uploadClubImage } from "@/lib/storage/club-media";
import { clubImageUrl, type ClubImageKind } from "@/lib/storage/paths";
import type { MemberStatus } from "@/types/club";

export function Panel({ title, desc, actions, children, className = "" }: {
  title?: ReactNode; desc?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={`surface p-5 md:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-display text-lg font-black tracking-tight">{title}</h2>}
            {desc && <p className="mt-1 text-sm text-mute">{desc}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="switch"
    />
  );
}

export function StatusPill({ status, extra }: { status: MemberStatus; extra?: string }) {
  const meta = statusMeta[status];
  return <span className={`pill ${meta.pill}`} title={meta.hint}>{meta.label}{extra ? ` · ${extra}` : ""}</span>;
}

/** Delete button that asks for a second click instead of a browser dialog. */
export function ConfirmButton({ onConfirm, children = "Устгах", confirmLabel = "Итгэлтэй юу? Дахин дарна уу", className = "link-btn link-btn-danger" }: {
  onConfirm: () => void; children?: ReactNode; confirmLabel?: string; className?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}
      className={`${className} ${armed ? "!text-[#d64545] font-semibold" : ""}`}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line p-10 text-center text-sm text-mute">{children}</p>;
}

/** Upload (to Supabase Storage), preview and remove one image. `value` is the storage path. */
export function ImagePicker({ clubId, kind, value, onChange, className = "h-40", label = "Зураг оруулах", fallback, disabled }: {
  clubId: string; kind: ClubImageKind; value?: string; onChange: (path: string | undefined) => void;
  className?: string; label?: string; fallback?: ReactNode; disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const src = clubImageUrl(value);

  async function pick(file: File | undefined) {
    if (!file || disabled) return;
    setError("");
    setBusy(true);
    try {
      onChange(await uploadClubImage(clubId, kind, file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-disabled={disabled}
        onClick={() => !disabled && input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), !disabled && input.current?.click())}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); void pick(e.dataTransfer.files[0]); }}
        className={`drop-zone relative overflow-hidden ${className} ${busy ? "opacity-60" : ""}`}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className={`absolute inset-0 size-full ${kind === "logo" ? "object-contain p-2" : "object-cover"}`} />
        ) : (
          fallback ?? <span className="px-4 text-center text-sm">{busy ? "Хуулж байна…" : `＋ ${label}`}<br /><span className="text-xs">эсвэл энд чирж оруулна уу</span></span>
        )}
        {busy && src && <span className="absolute inset-x-0 bottom-0 bg-white/80 py-1 text-center text-xs">Хуулж байна…</span>}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => void pick(e.target.files?.[0])} />
      {!disabled && (
        <div className="mt-2 flex gap-4">
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="link-btn">{value ? "Солих" : "Сонгох"}</button>
          {value && <button type="button" disabled={busy} onClick={() => onChange(undefined)} className="link-btn link-btn-danger">Хасах</button>}
        </div>
      )}
      {error && <p role="alert" className="mt-1 text-xs text-[#d64545]">{error}</p>}
    </div>
  );
}

/** Chips with an input that adds on Enter or comma. */
export function TagInput({ value, onChange, placeholder = "Шинэ таг…" }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const t = raw.replace(/,+$/, "").trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };
  return (
    <div className="input flex flex-wrap items-center gap-1.5 !py-2">
      {value.map((t) => (
        <span key={t} className="chip gap-1">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`${t} хасах`} className="opacity-70 hover:opacity-100">✕</button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(draft); }
          if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(draft)}
        placeholder={placeholder}
        aria-label="Таг нэмэх"
        className="min-w-[8rem] flex-1 bg-transparent py-1 text-sm outline-none"
      />
    </div>
  );
}

/** Editable list of short lines (requirements, options…). */
export function LinesEditor({ value, onChange, placeholder, addLabel = "＋ Мөр нэмэх", min = 0 }: {
  value: string[]; onChange: (v: string[]) => void; placeholder?: string; addLabel?: string; min?: number;
}) {
  const set = (i: number, v: string) => onChange(value.map((x, j) => (j === i ? v : x)));
  return (
    <div className="space-y-2">
      {value.map((line, i) => (
        <div key={i} className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5 shrink-0 text-center text-xs text-mute">{i + 1}</span>
          <input value={line} onChange={(e) => set(i, e.target.value)} placeholder={placeholder} aria-label={`${i + 1}-р мөр`} className="input input-sm" />
          <button type="button" disabled={value.length <= min} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Хасах" className="link-btn link-btn-danger px-1 disabled:opacity-30">✕</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ""])} className="link-btn font-semibold">{addLabel}</button>
    </div>
  );
}

/** Shown instead of a tab the user has no permission for. */
export function NoAccess({ what }: { what: string }) {
  return <Empty>{what} засах эрх танд алга. Клубын админаас эрх хүснэ үү.</Empty>;
}
