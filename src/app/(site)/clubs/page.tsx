import type { Metadata } from "next";
import { Suspense } from "react";
import ClubsExplorer from "@/components/ClubsExplorer";
import { getLookups, listClubs } from "@/lib/clubs/queries";
import { getDict } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).meta.clubs };
}

export default async function ClubsPage() {
  const [clubs, lookups] = await Promise.all([listClubs(), getLookups()]);
  return (
    <Suspense>
      <ClubsExplorer clubs={clubs} categories={lookups.categories} schools={lookups.schools} />
    </Suspense>
  );
}
