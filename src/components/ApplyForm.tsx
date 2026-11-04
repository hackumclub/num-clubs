"use client";
import Link from "next/link";
import { useState } from "react";
import RecruitFormView from "@/components/RecruitFormView";
import { useClubState, useClubView, useHydrated } from "@/hooks/use-club";
import { answerText, uid } from "@/lib/club-ops";
import { useClubStore } from "@/stores/club.store";
import type { Answer, Application } from "@/types/club";

export default function ApplyForm({ clubId }: { clubId: string }) {
  const club = useClubView(clubId);
  return (
    <>
      <div className="text-center">
        <p className="eyebrow">JOIN / {club.category}</p>
        <h1 className="mt-3 text-[clamp(2.7rem,7vw,4.5rem)] font-black leading-none tracking-[-0.07em]">
          Нэгдээрэй.
        </h1>
        <p className="mt-4 text-xl text-mute">{club.name}</p>
      </div>
      <ApplyBody clubId={clubId} />
    </>
  );
}

function ApplyBody({ clubId }: { clubId: string }) {
  const { form } = useClubState(clubId);
  const hydrated = useHydrated();
  const update = useClubStore((s) => s.update);
  const [sent, setSent] = useState(false);

  if (sent)
    return (
      <div role="status" className="w-full rounded-2xl bg-white p-10 text-center">
        <p className="text-2xl font-semibold">Таны хүсэлт илгээгдлээ</p>
        <p className="mt-2 text-mute">{form.successMessage}</p>
        <Link href={`/clubs/${clubId}`} className="btn-ghost mt-6">Клуб руу буцах</Link>
      </div>
    );

  if (!hydrated) return <div className="h-96 w-full animate-pulse rounded-2xl bg-white" aria-hidden="true" />;

  if (!form.open)
    return (
      <div className="w-full rounded-2xl bg-white p-10 text-center">
        <p className="text-2xl font-semibold">Элсэлт түр хаалттай</p>
        <p className="mt-2 text-mute">Клуб одоогоор шинэ гишүүн авахгүй байна. Мэдэгдлийг клубын хуудаснаас хараарай.</p>
        <Link href={`/clubs/${clubId}`} className="btn-ghost mt-6">Клуб руу буцах</Link>
      </div>
    );

  function submit(answers: Record<string, Answer>) {
    const list = form.questions
      .filter((q) => !q.hidden)
      .map((q) => ({ qid: q.id, core: q.core, label: q.label, value: answers[q.id] ?? "" }));
    const core = (key: string) => answerText(list.find((a) => a.core === key)?.value);
    const app: Application = {
      id: uid("a"),
      submittedAt: new Date().toISOString(),
      name: core("name") || "Нэргүй",
      school: [core("school"), core("year")].filter(Boolean).join(" · "),
      state: "pending",
      note: "",
      answers: list,
    };
    update(clubId, (s) => ({ ...s, applications: [app, ...s.applications] }));
    setSent(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return <RecruitFormView form={form} onSubmit={submit} />;
}
