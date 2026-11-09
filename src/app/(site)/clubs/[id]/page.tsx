import { notFound } from "next/navigation";
import { clubs, getClub } from "@/lib/data";
import ClubPageView from "@/components/club/ClubPageView";

export const generateStaticParams = () => clubs.map((c) => ({ id: c.id }));

export default async function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getClub(id)) notFound();
  // The page content is a client component so the club president's edits show up immediately.
  return <ClubPageView id={id} />;
}
