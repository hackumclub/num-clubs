import Link from "next/link";
import { notFound } from "next/navigation";
import { clubs, events, getClub, reviews } from "@/lib/data";
import EventCard from "@/components/EventCard";
import ReviewCard from "@/components/ReviewCard";
import Accordion from "@/components/Accordion";
import SocialLinks from "@/components/SocialLinks";
import MemberStack from "@/components/MemberStack";
import SectionHeading from "@/components/SectionHeading";

export const generateStaticParams = () => clubs.map((c) => ({ id: c.id }));

const activities = ["Tech Meetup", "Workshop", "Knowledge Day", "Hackathon", "Pitch Night", "Quiz Night"];

export default async function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const club = getClub(id);
  if (!club) notFound();
  const list = events.filter((e) => e.clubId === club.id);
  const shown = (list.length ? list : events.slice(0, 3)).slice(0, 3);
  return (
    <>
      <section className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-14 md:px-[100px] lg:flex-row lg:justify-between">
        <div className="flex w-full max-w-[640px] flex-col gap-6">
          <h1 className="text-5xl font-bold tracking-[-0.96px]">{club.name}</h1>
          <div className="flex flex-wrap gap-1">
            <span className="chip">{club.category}</span>
            <span className="chip">{club.school}</span>
            {club.tags.map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
          <Accordion
            items={[
              { title: "Зорилго", body: club.desc },
              { title: "Алсын хараа", body: `${club.name} нь ${club.founded} оноос хойш оюутнуудын хамтын нийгэмлэгийг бэхжүүлж, гишүүн бүрийн хөгжилд тууштай дэмжлэг үзүүлнэ.` },
            ]}
          />
        </div>
        <div className="flex flex-row items-end justify-between gap-6 lg:flex-col lg:items-end lg:justify-start">
          <SocialLinks />
          <MemberStack count={club.members} />
        </div>
      </section>

      <div className="bg-wash">
        <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <SectionHeading title="Үйл ажиллагаа" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((t) => (
              <div key={t} className="rounded-lg bg-white px-4 py-5 font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-shadow hover:shadow-[0_6px_16px_rgba(0,0,0,0.15)]">{t}</div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <SectionHeading title="Гишүүнээр элсэх" sub="Шалгуурууд" />
          <Link href={`/clubs/${club.id}/apply`} className="btn w-full">Гишүүнээр элсэх</Link>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <SectionHeading title="Эвэнтүүд" sub="Танд санал болгох" />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{shown.map((e) => <EventCard key={e.id} event={e} />)}</div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <SectionHeading title="Сэтгэгдэл" sub="Төгсөгчидийн үлдээсэн сэтгэгдэл" />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {reviews.map((r) => <ReviewCard key={r.id} review={{ ...r, clubId: club.id }} />)}
          </div>
        </section>
      </div>
    </>
  );
}
