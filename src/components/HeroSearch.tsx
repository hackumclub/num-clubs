"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { categories } from "@/lib/data";

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <div className="mx-auto flex w-full max-w-[832px] flex-col items-center justify-between gap-5 lg:flex-row">
      <form
        className="w-full lg:max-w-[327px]"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/clubs?q=${encodeURIComponent(q)}`);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Клуб хайх"
          placeholder="Клуб хайх…"
          className="h-10 w-full rounded-full bg-white px-5 text-sm text-ink placeholder:text-mute focus:outline-2 focus:outline-offset-2 focus:outline-white"
        />
      </form>
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => router.push(`/clubs?cat=${encodeURIComponent(c)}`)}
            className="h-8 rounded-full border border-white/60 px-4 text-sm text-white transition-colors hover:bg-white hover:text-ink"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
