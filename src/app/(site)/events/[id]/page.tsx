import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventView from "@/components/club/EventView";
import { getSignedInUser } from "@/lib/auth/access";
import { getEvent, isRegistered, listEvents } from "@/lib/clubs/queries";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const event = await getEvent((await params).id);
  return event ? { title: event.title, description: event.desc.slice(0, 160) || undefined } : {};
}

export default async function EventPage({ params }: Params) {
  const { id } = await params;
  // One round: none of these depend on each other (isRegistered answers false when signed out).
  const [event, ctx, upcoming, registered] = await Promise.all([getEvent(id), getSignedInUser(), listEvents(true), isRegistered(id)]);
  if (!event) notFound();
  const name = typeof ctx?.user.user_metadata?.full_name === "string" ? ctx.user.user_metadata.full_name : "";

  return (
    <EventView
      event={event}
      more={upcoming.filter((e) => e.id !== event.id).slice(0, 3)}
      signedIn={!!ctx}
      registered={registered}
      defaultName={name}
    />
  );
}
