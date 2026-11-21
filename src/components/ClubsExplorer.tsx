"use client";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import ClubCard from "./ClubCard";
import type { Club } from "@/types/club";

function Check({ label, on, onChange, count }: { label: string; on: boolean; onChange: () => void; count: number }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
      <input type="checkbox" checked={on} onChange={onChange} className="size-4 shrink-0 appearance-none rounded bg-white ring-1 ring-line transition checked:bg-ink-2 checked:ring-ink-2" />
      <span className="flex-1">{label}</span>
      <span className="text-xs text-mute">{count}</span>
    </label>
  );
}

export default function ClubsExplorer({ clubs, categories, schools }: { clubs: Club[]; categories: string[]; schools: string[] }) {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cats, setCats] = useState<string[]>(sp.get("cat") ? [sp.get("cat")!] : []);
  const [sch, setSch] = useState<string[]>([]);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const result = useMemo(
    () =>
      clubs.filter(
        (c) =>
          (!cats.length || cats.includes(c.category)) &&
          (!sch.length || sch.includes(c.school)) &&
          (c.name + c.desc + c.tags.join(" ")).toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [clubs, q, cats, sch],
  );

  return (
    <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 md:px-[60px] lg:grid-cols-[240px_1fr]">
      <aside className="h-fit rounded-lg border border-line p-5 lg:sticky lg:top-28">
        <h2 className="mb-1 text-xs uppercase tracking-widest text-mute">Ангилал</h2>
        {categories.map((c) => (
          <Check key={c} label={c} on={cats.includes(c)} onChange={() => toggle(cats, setCats, c)} count={clubs.filter((x) => x.category === c).length} />
        ))}
        <h2 className="mb-1 mt-6 text-xs uppercase tracking-widest text-mute">Сургууль</h2>
        {schools.map((s) => (
          <Check key={s} label={s} on={sch.includes(s)} onChange={() => toggle(sch, setSch, s)} count={clubs.filter((x) => x.school === s).length} />
        ))}
        {(cats.length > 0 || sch.length > 0) && (
          <button onClick={() => { setCats([]); setSch([]); }} className="mt-5 text-sm underline underline-offset-4">Цэвэрлэх</button>
        )}
      </aside>
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Клуб хайх…" aria-label="Клуб хайх" className="h-10 w-full max-w-[327px] rounded-full border border-line px-5 text-sm placeholder:text-mute hover:border-mute focus:border-ink focus:outline-none" />
          <span className="text-sm text-mute">{result.length} клуб</span>
        </div>
        {result.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {result.map((c) => <ClubCard key={c.id} club={c} />)}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-line p-12 text-center text-mute">Таны хайлтад тохирох клуб олдсонгүй.</p>
        )}
      </div>
    </div>
  );
}
