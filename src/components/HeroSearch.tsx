"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/i18n/client";

/** Search on the blue hero, plus category chips. */
export default function HeroSearch({ categories }: { categories: string[] }) {
  const router = useRouter();
  const t = useT().heroSearch;
  const [q, setQ] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/clubs?q=${encodeURIComponent(q)}`);
        }}
      >
        <label className="glass-dark flex h-14 items-center gap-3 rounded-2xl pl-4 pr-2 transition focus-within:ring-4 focus-within:ring-white/25">
          <span className="sr-only">{t.label}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-white stroke-[2.2]"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            enterKeyHint="search"
            placeholder={t.placeholder}
            className="min-w-0 flex-1 bg-transparent text-base font-semibold text-white outline-none placeholder:font-normal placeholder:text-white/60 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="submit" className="h-10 shrink-0 rounded-xl bg-white px-4 text-sm font-bold text-black">{t.submit}</button>
        </label>
      </form>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => router.push(`/clubs?cat=${encodeURIComponent(c)}`)}
              className="h-9 rounded-full border border-white/40 bg-white/10 px-3.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
