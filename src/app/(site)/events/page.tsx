import type { Metadata } from "next";
import EventsExplorer from "@/components/EventsExplorer";
import { listEvents } from "@/lib/clubs/queries";
import { getDict } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).meta.events };
}

export default async function EventsPage() {
  const events = await listEvents();
  return <EventsExplorer events={events} />;
}
