"use client";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import ClubCard from "./ClubCard";
import GlassSearch, { chipClass } from "./GlassSearch";
import Split from "./motion/Split";
import { useFlipGrid } from "./motion/useFlipGrid";
import type { Club } from "@/types/club";
import { useT } from "@/i18n/client";

/** Clubs list with the Hackum glass search, category and school chips, a live count and Flip re-layout. */
export default function ClubsExplorer({ clubs, categories, schools }: { clubs: Club[]; categories: string[]; schools: string[] }) {
  const sp = useSearchParams();
  const t = useT();
  const c = t.clubs;
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cats, setCats] = useState<string[]>(sp.get("cat") ? [sp.get("cat")!] : []);
  const [sch, setSch] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);

  // Filtering follows a deferred copy of the text, so each keystroke paints right away and the grid catches up.
  const query = useDeferredValue(q);
  const result = useMemo(
    () =>
      clubs.filter(
        (c) =>
          (!cats.length || cats.includes(c.category)) &&
          (!sch.length || sch.includes(c.school)) &&
          (c.name + c.desc + c.tags.join(" ")).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [clubs, query, cats, sch],
  );
  const { grid, capture } = useFlipGrid([result]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => {
    capture();
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };
  const reset = () => { capture(); setQ(""); setCats([]); setSch([]); input.current?.focus(); };
  const examples = useMemo(() => [...new Set(clubs.flatMap((c) => c.tags))].slice(0, 6), [clubs]);

  return (
    <div>
      <header className="relative mx-auto max-w-[1200px] px-5 pt-10 sm:px-6 md:pt-14">
        <p className="eyebrow">{c.kicker}</p>
        <Split as="h1" mode="lines" hero className="mt-2 font-display text-[clamp(36px,5.4vw,64px)] font-black leading-none">{c.title}</Split>
        <p className="mt-3 max-w-xl text-base text-mute md:text-lg">{c.lead}</p>

        <div className="mt-8">
          <GlassSearch ref={input} value={q} onChange={setQ} label={c.search} prefix={t.search.prefix} examples={examples.length ? examples : [c.example]} describedBy="club-count" />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label={c.category}>
          <span className="mr-1 w-20 text-sm font-bold text-faint">{c.category}</span>
          {categories.map((cat) => (
            <button key={cat} type="button" aria-pressed={cats.includes(cat)} onClick={() => toggle(cats, setCats, cat)} className={chipClass(cats.includes(cat))}>
              {cat} <span className="opacity-60">{clubs.filter((x) => x.category === cat).length}</span>
            </button>
          ))}
        </div>
        {schools.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={c.school}>
            <span className="mr-1 w-20 text-sm font-bold text-faint">{c.school}</span>
            {schools.map((s) => (
              <button key={s} type="button" aria-pressed={sch.includes(s)} onClick={() => toggle(sch, setSch, s)} className={chipClass(sch.includes(s))}>
                {s}
              </button>
            ))}
          </div>
        )}
        <p id="club-count" aria-live="polite" className="mt-5 text-sm font-bold text-mute">
          {c.count(result.length)}
          {(q || cats.length > 0 || sch.length > 0) && (
            <button type="button" onClick={reset} className="ml-3 underline underline-offset-4">{c.clear}</button>
          )}
        </p>
      </header>

      <div className="mx-auto mt-6 max-w-[1200px] px-5 sm:px-6">
        <div ref={grid} className="grid gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {result.map((club) => <div key={club.id} data-flip><ClubCard club={club} /></div>)}
        </div>
        {!result.length && (
          <div className="glass flex flex-col items-center gap-3 rounded-[22px] p-10 text-center">
            <p className="font-display text-lg font-black">{c.empty}</p>
            <button type="button" onClick={reset} className="btn-ghost h-10 !py-0 !text-sm">{c.resetFilters}</button>
          </div>
        )}
      </div>
    </div>
  );
}
