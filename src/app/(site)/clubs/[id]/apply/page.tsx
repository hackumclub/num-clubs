import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApplyForm from "@/components/ApplyForm";
import { getSignedInUser } from "@/lib/auth/access";
import { applicationStateMeta } from "@/lib/club-ops";
import { getMyApplicationFor, getPublicClub } from "@/lib/clubs/queries";
import { fmtDay, todayLocal } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { Answer } from "@/types/club";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const club = await getPublicClub((await params).id);
  return club ? { title: `${club.profile.name} — элсэлтийн анкет`, robots: { index: false } } : {};
}

export default async function ApplyPage({ params }: Params) {
  const { id: slug } = await params;
  const club = await getPublicClub(slug);
  if (!club) notFound();
  const back = `/clubs/${club.slug}`;
  const ctx = await getSignedInUser();

  const header = (
    <div className="text-center">
      <p className="eyebrow">JOIN / {club.profile.category}</p>
      <h1 className="mt-3 text-[clamp(2.7rem,7vw,4.5rem)] font-black leading-none tracking-[-0.07em]">Нэгдээрэй.</h1>
      <p className="mt-4 text-xl text-mute">{club.profile.name}</p>
    </div>
  );

  const message = (title: string, text: string, action: React.ReactNode = <Link href={back} className="btn-ghost mt-6">Клуб руу буцах</Link>) => (
    <div className="w-full rounded-2xl bg-white p-10 text-center">
      <p className="text-2xl font-semibold">{title}</p>
      <p className="mt-2 text-mute">{text}</p>
      {action}
    </div>
  );

  let body: React.ReactNode;
  const form = club.form;
  const closed = !form.open || club.status !== "active" || (!!form.deadline && form.deadline < todayLocal());

  if (closed) {
    body = message(
      "Элсэлт түр хаалттай",
      form.deadline && form.deadline < todayLocal()
        ? `Анкет хүлээн авах хугацаа ${form.deadline.replaceAll("-", ".")}-нд дууссан.`
        : "Клуб одоогоор шинэ гишүүн авахгүй байна. Мэдэгдлийг клубын хуудаснаас хараарай.",
    );
  } else if (!ctx) {
    body = message(
      "Эхлээд нэвтэрнэ үү",
      "Анкет илгээхийн тулд оюутны бүртгэлээрээ нэвтэрнэ. Ингэснээр хариуг профайл хуудаснаасаа харах боломжтой.",
      <div className="mt-6 flex justify-center gap-2">
        <Link href={`/sign-in?next=${encodeURIComponent(`${back}/apply`)}`} className="btn">Нэвтрэх</Link>
        <Link href={`/sign-up?next=${encodeURIComponent(`${back}/apply`)}`} className="btn-ghost">Бүртгүүлэх</Link>
      </div>,
    );
  } else {
    const [mine, member] = await Promise.all([getMyApplicationFor(club.id), isMember(club.id)]);
    if (member) {
      body = message("Та энэ клубын гишүүн байна", "Дахин анкет бөглөх шаардлагагүй.");
    } else if (mine && mine.state !== "no") {
      body = message(
        `Анкет илгээсэн: ${applicationStateMeta[mine.state].label}`,
        `Та ${fmtDay(mine.submittedAt)}-нд анкет илгээсэн. Хариуг профайл хуудаснаасаа харна уу.`,
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/profile" className="btn">Профайл</Link>
          <Link href={back} className="btn-ghost">Клуб руу буцах</Link>
        </div>,
      );
    } else {
      // Fill what we already know from the account; the applicant can still change it.
      const meta = ctx.user.user_metadata ?? {};
      const initial: Record<string, Answer> = {};
      for (const q of form.questions) {
        if (q.core === "name" && typeof meta.full_name === "string") initial[q.id] = meta.full_name;
        if (q.core === "studentId" && typeof meta.student_code === "string") initial[q.id] = meta.student_code;
        if (q.core === "email" && ctx.user.email) initial[q.id] = ctx.user.email;
      }
      body = <ApplyForm clubId={club.id} slug={club.slug} form={form} initial={initial} reapply={mine?.state === "no"} />;
    }
  }

  return (
    <div className="form-page">
      <div className="mx-auto flex max-w-[680px] flex-col items-center gap-6">
        {header}
        {body}
      </div>
    </div>
  );
}

async function isMember(clubId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("my_club_memberships");
  return ((data ?? []) as { club_id: string; status: string }[]).some((m) => m.club_id === clubId && m.status !== "left");
}
