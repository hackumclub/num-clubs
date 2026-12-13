import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClubPageView from "@/components/club/ClubPageView";
import { getSignedInUser } from "@/lib/auth/access";
import { getClubId, getMyApplicationFor, getPublicClub, listEvents } from "@/lib/clubs/queries";
import { createClient } from "@/lib/supabase/server";
import type { MyApplication } from "@/types/club";

type Params = { params: Promise<{ id: string }> };

// The URL segment is the club's slug (clubs.slug).
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const club = await getPublicClub((await params).id);
  if (!club) return {};
  return { title: club.profile.name, description: club.profile.desc.slice(0, 160) || undefined };
}

export default async function ClubPage({ params }: Params) {
  const { id: slug } = await params;
  // The per-user lookups only need the club id, so they start as soon as it is known, alongside the club's
  // posts/events/reviews instead of after them.
  // Other clubs' events are shown only when this club has none; asked for up front so that case costs no extra wait.
  const [club, signedIn, [mine, isMember], upcoming] = await Promise.all([getPublicClub(slug), getSignedInUser(), myStatus(slug), listEvents(true)]);
  if (!club) notFound();
  const others = club.events.length ? [] : upcoming;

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

/** The visitor's application and membership for this club; only needs the club id, not the whole page data. */
async function myStatus(slug: string): Promise<[MyApplication | null, boolean]> {
  const [id, user] = await Promise.all([getClubId(slug), getSignedInUser()]);
  if (!id || !user) return [null, false];
  return Promise.all([getMyApplicationFor(id), amMember(id)]);
}

async function amMember(clubId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("my_club_memberships");
  return ((data ?? []) as { club_id: string; status: string }[]).some((m) => m.club_id === clubId && m.status !== "left");
}
