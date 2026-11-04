import { notFound } from "next/navigation";
import { clubs, getClub } from "@/lib/data";
import ApplyForm from "@/components/ApplyForm";

export const generateStaticParams = () => clubs.map((c) => ({ id: c.id }));

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const club = getClub(id);
  if (!club) notFound();

  return (
    <div className="form-page">
      <div className="mx-auto flex max-w-[680px] flex-col items-center gap-6">
        <ApplyForm clubId={club.id} />
      </div>
    </div>
  );
}
