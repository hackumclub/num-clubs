"use client";

import { useMemo, useState } from "react";
import EventCard from "@/components/EventCard";
import type { EventWithClub } from "@/types/club";

export default function EventsExplorer({ events }: { events: EventWithClub[] }) {
  const [q, setQ] = useState("");
  const [club, setClub] = useState("all");
  const [when, setWhen] = useState<"upcoming" | "past">("upcoming");
  // Fixed once per visit, so the server and browser renders agree.
  const [now] = useState(() => new Date().toISOString());

  const clubs = useMemo(() => [...new Map(events.map((e) => [e.club.id, e.club])).values()], [events]);
  const list = events
    .filter((e) => (when === "upcoming" ? e.startsAt >= now : e.startsAt < now))
    .filter((e) => (club === "all" || e.clubId === club) && (e.title + e.place).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (when === "upcoming" ? a.startsAt.localeCompare(b.startsAt) : b.startsAt.localeCompare(a.startsAt)));

  return (
    <div className="mx-auto max-w-[1242px] px-5 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Арга хэмжээ хайх…" aria-label="Хайх" className="h-10 w-full max-w-[327px] rounded-full border border-line px-5 text-sm placeholder:text-mute hover:border-mute focus:border-ink focus:outline-none" />
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg" role="group" aria-label="Хугацаа">
            <button type="button" aria-pressed={when === "upcoming"} onClick={() => setWhen("upcoming")}>Удахгүй</button>
            <button type="button" aria-pressed={when === "past"} onClick={() => setWhen("past")}>Болж өнгөрсөн</button>
          </div>
          <select value={club} onChange={(e) => setClub(e.target.value)} aria-label="Клуб" className="h-10 rounded-full border border-line bg-white px-4 text-sm">
            <option value="all">Бүх клуб</option>
            {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {list.map((e) => <EventCard key={e.id} event={e} />)}
      </div>
      {!list.length && <p className="rounded-lg border border-dashed border-line p-12 text-center text-mute">Арга хэмжээ олдсонгүй.</p>}
    </div>
  );
}
