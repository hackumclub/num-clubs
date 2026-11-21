import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClubPageView from "@/components/club/ClubPageView";
import { getSignedInUser } from "@/lib/auth/access";
import { getMyApplicationFor, getPublicClub, listEvents } from "@/lib/clubs/queries";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

// The URL segment is the club's slug (clubs.slug).
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const club = await getPublicClub((await params).id);
  if (!club) return {};
  return { title: club.profile.name, description: club.profile.desc.slice(0, 160) || undefined };
}

export default async function ClubPage({ params }: Params) {
  const { id: slug } = await params;
  const club = await getPublicClub(slug);
  if (!club) notFound();

  const signedIn = await getSignedInUser();
  const [mine, isMember, others] = await Promise.all([
    signedIn ? getMyApplicationFor(club.id) : null,
    signedIn ? amMember(club.id) : false,
    club.events.length ? [] : listEvents(true),
  ]);

  return (
    <ClubPageView
      club={club}
      myApplication={mine}
      signedIn={!!signedIn}
      isMember={isMember}
      suggested={others.slice(0, 4)}
    />
  );
}

async function amMember(clubId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("my_club_memberships");
  return ((data ?? []) as { club_id: string; status: string }[]).some((m) => m.club_id === clubId && m.status !== "left");
}
