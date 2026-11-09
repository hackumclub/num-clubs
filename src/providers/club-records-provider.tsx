"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ClubRecord } from "@/types/club";

const ClubRecordsContext = createContext<ClubRecord[]>([]);

// Records come from the root layout (server), so they refresh after revalidatePath.
export function ClubRecordsProvider({ records, children }: { records: ClubRecord[]; children: ReactNode }) {
  return <ClubRecordsContext.Provider value={records}>{children}</ClubRecordsContext.Provider>;
}

export const useClubRecords = () => useContext(ClubRecordsContext);

export const useClubRecord = (demoId: string) => useClubRecords().find((r) => r.demoId === demoId);
