import type { Metadata } from "next";
import { Suspense } from "react";
import ClubsExplorer from "@/components/ClubsExplorer";
import { getLookups, listClubs } from "@/lib/clubs/queries";

export const metadata: Metadata = { title: "Клубууд" };

export default async function ClubsPage() {
  const [clubs, lookups] = await Promise.all([listClubs(), getLookups()]);
  return (
    <Suspense>
      <ClubsExplorer clubs={clubs} categories={lookups.categories} schools={lookups.schools} />
    </Suspense>
  );
}
