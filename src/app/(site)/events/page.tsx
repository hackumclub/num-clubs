import type { Metadata } from "next";
import EventsExplorer from "@/components/EventsExplorer";
import { listEvents } from "@/lib/clubs/queries";

export const metadata: Metadata = { title: "Арга хэмжээ" };

export default async function EventsPage() {
  const events = await listEvents();
  return (
    <>
      <section className="bg-wash">
        <div className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <h1 className="text-5xl font-bold tracking-[-0.96px]">Арга хэмжээ</h1>
          <p className="mt-3 max-w-xl text-mute">Уулзалт, сургалт, тэмцээн, тоглолт — бүх клубын удахгүй болох үйл явдлууд.</p>
        </div>
      </section>
      <EventsExplorer events={events} />
    </>
  );
}
