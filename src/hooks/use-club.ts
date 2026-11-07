"use client";

import { useMemo } from "react";
import { clubs, getClub, presidentClubId, type Club } from "@/lib/data";
import { useAuthStore } from "@/providers/auth-provider";
import { useClubRecords } from "@/providers/club-records-provider";
import { seedFor } from "@/lib/club-seed";
import { mergeClub, takenSeats } from "@/lib/club-ops";
import { useClubState, useClubStore } from "@/stores/club.store";
import type { ClubEvent, ClubRecord } from "@/types/club";

export { useClubState, useHydrated } from "@/stores/club.store";

// The club the logged-in user manages (from their Supabase membership), if it has a demo match.
export function useManagedClub(): ClubRecord | undefined {
  const access = useAuthStore((s) => s.access);
  const records = useClubRecords();
  const owned = access?.clubs.filter((c) => c.permissions.includes("club.access")) ?? [];
  return records.find((r) => owned.some((c) => c.clubId === r.uuid));
}

// UX only: the server action and storage rules enforce this for real.
export function useCanUpdateClub(clubUuid: string | undefined): boolean {
  const access = useAuthStore((s) => s.access);
  if (!access || !clubUuid) return false;
  return (
    access.systemRole === "super_admin" ||
    access.clubs.some((c) => c.clubId === clubUuid && c.permissions.includes("club.update"))
  );
}

// Same, as a demo id. Falls back to the demo club when there is no match.
export const useManagedClubId = () => useManagedClub()?.demoId ?? presidentClubId;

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
