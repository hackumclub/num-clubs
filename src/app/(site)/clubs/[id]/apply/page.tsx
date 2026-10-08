<<<<<<< ours
import { notFound } from "next/navigation";
import { clubs, getClub } from "@/lib/data";
import ApplyForm from "@/components/ApplyForm";

export const generateStaticParams = () => clubs.map((c) => ({ id: c.id }));

export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const club = getClub(id);
  if (!club) notFound();
  return (
    <div className="bg-wash px-5 py-16">
      <div className="mx-auto flex max-w-[680px] flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-[-0.96px]">Элсэлтийн форм</h1>
          <p className="mt-4 text-xl">{club.name}</p>
=======
import { notFound } from "next/navigation"
import { clubs, getClub } from "@/lib/data"
import ApplyForm from "@/components/ApplyForm"

export const generateStaticParams = () => clubs.map((c) => ({ id: c.id }))

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const club = getClub(id)
  if (!club) notFound()
  return (
    <div className="form-page">
      <div className="mx-auto flex max-w-[680px] flex-col items-center gap-6">
        <div className="text-center">
          <p className="eyebrow">JOIN / {club.category}</p>
          <h1 className="mt-3 text-[clamp(2.7rem,7vw,4.5rem)] font-black leading-none tracking-[-0.07em]">
            Нэгдээрэй.
          </h1>
          <p className="mt-4 text-xl text-mute">{club.name}</p>
>>>>>>> theirs
        </div>
        <ApplyForm clubId={club.id} />
      </div>
    </div>
<<<<<<< ours
  );
=======
  )
>>>>>>> theirs
}
