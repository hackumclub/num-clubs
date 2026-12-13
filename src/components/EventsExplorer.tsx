"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import EventCard from "@/components/EventCard";
import GlassSearch, { chipClass } from "./GlassSearch";
import Split from "./motion/Split";
import { useFlipGrid } from "./motion/useFlipGrid";
import type { EventWithClub } from "@/types/club";
import { useT } from "@/i18n/client";

const TILT = [-1.2, 0.8, -0.4, 1.1];

/** Events list: Hackum glass search, upcoming/past and club chips, live count, tickets that Flip into place. */
export default function EventsExplorer({ events }: { events: EventWithClub[] }) {
  const t = useT();
  const e = t.events;
  const [q, setQ] = useState("");
  const [club, setClub] = useState("all");
  const [when, setWhen] = useState<"upcoming" | "past">("upcoming");
  // Fixed once per visit, so the server and browser renders agree.
  const [now] = useState(() => new Date().toISOString());
  const input = useRef<HTMLInputElement>(null);

  // Filtering follows a deferred copy of the text, so typing never waits for the grid.
  const query = useDeferredValue(q);
  const clubs = useMemo(() => [...new Map(events.map((e) => [e.club.id, e.club])).values()], [events]);
  const list = useMemo(
    () =>
      events
        .filter((e) => (when === "upcoming" ? e.startsAt >= now : e.startsAt < now))
        .filter((e) => (club === "all" || e.clubId === club) && (e.title + e.place + e.club.name).toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a, b) => (when === "upcoming" ? a.startsAt.localeCompare(b.startsAt) : b.startsAt.localeCompare(a.startsAt))),
    [events, when, now, club, query],
  );
  const { grid, capture } = useFlipGrid([list]);
  const examples = useMemo(() => [...new Set(events.map((e) => e.title))].slice(0, 5), [events]);
  const set = <T,>(fn: (v: T) => void) => (v: T) => { capture(); fn(v); };

  return (
    <div>
      <header className="relative mx-auto max-w-[1200px] px-5 pt-10 sm:px-6 md:pt-14">
        <p className="eyebrow">{e.kicker}</p>
        <Split as="h1" mode="lines" hero className="mt-2 font-display text-[clamp(36px,5.4vw,64px)] font-black leading-none">{e.title}</Split>
        <p className="mt-3 max-w-xl text-base text-mute md:text-lg">{e.lead}</p>

        <div className="mt-8">
          <GlassSearch ref={input} value={q} onChange={setQ} label={e.search} prefix={t.search.prefix} examples={examples.length ? examples : [e.example]} describedBy="event-count" />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <div className="flex gap-2" role="group" aria-label={e.when}>
            {([["upcoming", e.upcoming], ["past", e.past]] as const).map(([k, label]) => (
              <button key={k} type="button" aria-pressed={when === k} onClick={() => set(setWhen)(k)} className={chipClass(when === k)}>{label}</button>
            ))}
          </div>
          {clubs.length > 1 && (
            <>
              <span aria-hidden className="mx-2 h-6 w-px bg-line" />
              <div className="flex flex-wrap gap-2" role="group" aria-label={e.club}>
                <button type="button" aria-pressed={club === "all"} onClick={() => set(setClub)("all")} className={chipClass(club === "all")}>{e.allClubs}</button>
                {clubs.map((c) => (
                  <button key={c.id} type="button" aria-pressed={club === c.id} onClick={() => set(setClub)(c.id)} className={chipClass(club === c.id)}>{c.name}</button>
                ))}
              </div>
            </>
          )}
        </div>
        <p id="event-count" aria-live="polite" className="mt-5 text-sm font-bold text-mute">{e.count(list.length)}</p>
      </header>

      <div className="mx-auto mt-6 max-w-[1200px] px-5 sm:px-6">
        <div ref={grid} className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {list.map((ev, i) => <div key={ev.id} data-flip><EventCard event={ev} tilt={TILT[i % TILT.length]} /></div>)}
        </div>
        {!list.length && (
          <div className="glass flex flex-col items-center gap-3 rounded-[22px] p-10 text-center">
            <p className="font-display text-lg font-black">{e.empty}</p>
          </div>
        )}
      </div>
    </div>
  );
}
