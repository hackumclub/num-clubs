"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { seedFor } from "@/lib/club-seed";
import type { ClubState } from "@/types/club";

/*
 * Demo data layer for everything a club president edits. Only clubs that have been changed are
 * stored; every other club is read from its seed. Saved in this browser's localStorage, so swap
 * `update` for server actions when the Supabase tables exist.
 */

export const STORAGE_KEY = "num-clubs:club-data";
export const SAVE_FAILED_EVENT = "num-clubs:save-failed";

type ClubStore = {
  clubs: Record<string, ClubState>;
  hydrated: boolean;
  update: (clubId: string, recipe: (state: ClubState) => ClubState) => void;
  reset: (clubId: string, part?: keyof ClubState) => void;
};

// localStorage can be missing (private mode) or full (large photos). Never let that crash the page.
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      window.dispatchEvent(new Event(SAVE_FAILED_EVENT));
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

export const useClubStore = create<ClubStore>()(
  persist(
    (set) => ({
      clubs: {},
      hydrated: false,
      update: (clubId, recipe) =>
        set((s) => ({ clubs: { ...s.clubs, [clubId]: recipe(s.clubs[clubId] ?? seedFor(clubId)) } })),
      reset: (clubId, part) =>
        set((s) => {
          const current = s.clubs[clubId];
          if (!current) return s;
          const clubs = { ...s.clubs };
          if (part) clubs[clubId] = { ...current, [part]: seedFor(clubId)[part] };
          else delete clubs[clubId];
          return { clubs };
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ clubs: s.clubs }),
      // Read localStorage only after the first render, so server HTML and the first client render match.
      skipHydration: true,
      onRehydrateStorage: () => () => useClubStore.setState({ hydrated: true }),
    },
  ),
);

/** One club's current data: saved edits if there are any, otherwise the seed. */
export function useClubState(clubId: string): ClubState {
  return useClubStore((s) => s.clubs[clubId] ?? seedFor(clubId));
}

export function useHydrated() {
  return useClubStore((s) => s.hydrated);
}
