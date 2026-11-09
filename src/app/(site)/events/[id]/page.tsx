import { events } from "@/lib/data";
import EventView from "@/components/club/EventView";

export const generateStaticParams = () => events.map((e) => ({ id: e.id }));

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Events added by club presidents live in the club store, so the lookup happens in the browser.
  return <EventView id={id} />;
}
