"use client";

import Link from "next/link";
import { useState } from "react";
import RecruitFormView from "@/components/RecruitFormView";
import { submitApplicationAction } from "@/lib/actions/club-public";
import type { Answer, RecruitForm } from "@/types/club";

/** The recruitment form as the president built it; sends the answers to Supabase. */
export default function ApplyForm({ clubId, slug, form, initial, reapply }: {
  clubId: string; slug: string; form: RecruitForm; initial: Record<string, Answer>; reapply?: boolean;
}) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sent)
    return (
      <div role="status" className="w-full rounded-2xl bg-white p-10 text-center">
        <p className="text-2xl font-semibold">Таны хүсэлт илгээгдлээ</p>
        <p className="mt-2 text-mute">{form.successMessage}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/profile" className="btn">Профайл</Link>
          <Link href={`/clubs/${slug}`} className="btn-ghost">Клуб руу буцах</Link>
        </div>
      </div>
    );

  async function submit(answers: Record<string, Answer>) {
    setBusy(true);
    setError(null);
    try {
      const res = await submitApplicationAction(clubId, answers);
      if (!res.ok) return setError(res.error);
      setSent(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {reapply && (
        <p className="w-full rounded-2xl bg-white p-4 text-center text-sm text-mute">
          Өмнөх анкетад татгалзсан хариу ирсэн. Шинээр анкет илгээж болно.
        </p>
      )}
      {form.title && <p className="text-center text-lg font-semibold">{form.title}</p>}
      <RecruitFormView form={form} initial={initial} onSubmit={(a) => void submit(a)} submitting={busy} error={error} />
    </>
  );
}
