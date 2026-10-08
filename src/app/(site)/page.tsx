import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import ClubCard from "@/components/ClubCard";
import EventCard from "@/components/EventCard";
import { clubs, events } from "@/lib/data";

export default function Home() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/27c30.png" alt="" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="mx-auto flex min-h-[455px] max-w-[1440px] flex-col items-center justify-center gap-14 px-5 py-16">
          <div className="text-center text-white">
            <h1 className="text-5xl font-bold leading-[1.2] tracking-[-0.96px]">NUM CLUBS</h1>
            <p className="mt-3 text-base text-white/70">{clubs.length} клуб · {clubs.reduce((s, c) => s + c.members, 0)} гишүүн · {events.length} удахгүй болох арга хэмжээ</p>
          </div>
          <HeroSearch />
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-[100px]">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Онцлох клубууд</h2>
          <Link href="/clubs" className="text-sm underline-offset-4 hover:underline">Бүгдийг үзэх →</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {clubs.slice(0, 6).map((c) => <ClubCard key={c.id} club={c} />)}
        </div>
      </section>

      <section className="bg-wash">
        <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-[100px]">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-3xl font-bold tracking-tight">Удахгүй болох арга хэмжээ</h2>
            <Link href="/events" className="text-sm underline-offset-4 hover:underline">Бүгдийг үзэх →</Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.slice(0, 3).map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        </div>
      </section>
    </>
  );
}
