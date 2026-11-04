"use client";

import { useMemo } from "react";
import { clubs, getClub, type Club } from "@/lib/data";
import { seedFor } from "@/lib/club-seed";
import { mergeClub, takenSeats } from "@/lib/club-ops";
import { useClubState, useClubStore } from "@/stores/club.store";
import type { ClubEvent } from "@/types/club";

export { useClubState, useHydrated } from "@/stores/club.store";

/** A club as cards and lists show it, with the president's edits applied. */
export function useClubView(clubId: string): Club {
  const state = useClubState(clubId);
  return useMemo(() => mergeClub(getClub(clubId)!, state), [clubId, state]);
}

/** Every club, with edits applied. */
export function useClubViews(): Club[] {
  const saved = useClubStore((s) => s.clubs);
  return useMemo(() => clubs.map((c) => (saved[c.id] ? mergeClub(c, saved[c.id]) : c)), [saved]);
}

/** Every event of every club, including ones presidents added, with registrations counted. */
export function useAllEvents(): ClubEvent[] {
  const saved = useClubStore((s) => s.clubs);
  return useMemo(
    () =>
      clubs.flatMap((c) => {
        const s = saved[c.id] ?? seedFor(c.id);
        return s.events.map((e) => ({ ...e, taken: takenSeats(e, s.registrations[e.id]) }));
      }),
    [saved],
  );
}
