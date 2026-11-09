"use client";

import { useEffect } from "react";
import { STORAGE_KEY, useClubStore } from "@/stores/club.store";

/** Loads saved club edits after the first render and keeps other open tabs in sync. */
export default function ClubStoreHydrator() {
  useEffect(() => {
    void useClubStore.persist.rehydrate();
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) void useClubStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
