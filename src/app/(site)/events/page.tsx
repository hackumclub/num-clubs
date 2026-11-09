"use client";
import { useState } from "react";
import EventCard from "@/components/EventCard";
import { useAllEvents, useClubViews } from "@/hooks/use-club";
import { parseLocal } from "@/lib/club-ops";

export default function EventsPage() {
  const events = useAllEvents();
  const clubs = useClubViews();
  const [q, setQ] = useState("");
  const [club, setClub] = useState("all");
  const list = events
    .filter((e) => (club === "all" || e.clubId === club) && e.title.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => parseLocal(a.date).getTime() - parseLocal(b.date).getTime());
  return (
    <>
      <section className="bg-wash">
        <div className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <h1 className="text-5xl font-bold tracking-[-0.96px]">Арга хэмжээ</h1>
          <p className="mt-3 max-w-xl text-mute">Уулзалт, сургалт, тэмцээн, тоглолт — бүх клубын удахгүй болох үйл явдлууд.</p>
        </div>
      </section>
      <div className="mx-auto max-w-[1242px] px-5 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Арга хэмжээ хайх…" aria-label="Хайх" className="h-10 w-full max-w-[327px] rounded-full border border-line px-5 text-sm placeholder:text-mute hover:border-mute focus:border-ink focus:outline-none" />
          <select value={club} onChange={(e) => setClub(e.target.value)} aria-label="Клуб" className="h-10 rounded-full border border-line bg-white px-4 text-sm">
            <option value="all">Бүх клуб</option>
            {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => <EventCard key={e.id} event={e} />)}
        </div>
        {!list.length && <p className="rounded-lg border border-dashed border-line p-12 text-center text-mute">Арга хэмжээ олдсонгүй.</p>}
      </div>
    </>
  );
}
