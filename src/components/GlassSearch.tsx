"use client";
import { forwardRef, useEffect, useState } from "react";
import { useT } from "@/i18n/client";

/**
 * Hackum glass search field: icon, example placeholder that cycles while empty, "/" focuses it from anywhere,
 * a clear button. `onChange` gets the new text.
 */
const GlassSearch = forwardRef<HTMLInputElement, {
  value: string; onChange: (v: string) => void; label: string; prefix: string; examples: string[]; describedBy?: string;
}>(function GlassSearch({ value, onChange, label, prefix, examples, describedBy }, ref) {
  const [example, setExample] = useState(0);
  const t = useT();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && ref && "current" in ref) { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ref]);

  useEffect(() => {
    if (value || examples.length < 2) return;
    const id = setInterval(() => setExample((i) => (i + 1) % examples.length), 2200);
    return () => clearInterval(id);
  }, [value, examples.length]);

  return (
    <div className="relative max-w-2xl">
      <label className="glass group flex h-14 items-center gap-3 rounded-2xl pl-4 pr-3 transition-all duration-300 focus-within:scale-[1.01] focus-within:ring-4 focus-within:ring-black/10 dark:focus-within:ring-white/15">
        <span className="sr-only">{label}</span>
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-brand stroke-[2.2] transition-transform duration-300 group-focus-within:rotate-[-12deg] group-focus-within:scale-110"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type="search"
          enterKeyHint="search"
          placeholder={`${prefix}${examples[example] ?? ""}`}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 bg-transparent text-base font-semibold outline-none placeholder:font-normal placeholder:text-faint focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button type="button" onClick={() => onChange("")} aria-label={t.search.clear} className="grid size-8 place-items-center rounded-full bg-ink/5 text-mute transition hover:bg-ink/10 hover:text-ink">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        ) : (
          <kbd className="hidden rounded-lg border border-line bg-white/70 px-2 py-0.5 text-xs font-bold text-faint sm:block dark:bg-white/10">/</kbd>
        )}
      </label>
    </div>
  );
});

export default GlassSearch;

/** Filter chip: brand-blue when on, glass when off. */
export const chipClass = (on: boolean) =>
  `inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-sm font-bold transition ${on ? "bg-brand text-white shadow-glow" : "glass text-ink/75 hover:text-ink"}`;
