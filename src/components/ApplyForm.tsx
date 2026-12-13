"use client";

import Link from "next/link";
import { useState } from "react";
import RecruitFormView from "@/components/RecruitFormView";
import { submitApplicationAction } from "@/lib/actions/club-public";
import type { Answer, RecruitForm } from "@/types/club";
import { useT } from "@/i18n/client";

/** The recruitment form as the president built it; sends the answers to Supabase. */
export default function ApplyForm({ clubId, slug, form, initial, reapply }: {
  clubId: string; slug: string; form: RecruitForm; initial: Record<string, Answer>; reapply?: boolean;
}) {
  const t = useT().apply;
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sent)
    return (
      <div role="status" className="form-panel w-full p-8 text-center md:p-10">
        <p className="font-display text-2xl font-black">{t.doneTitle}</p>
        <p className="mt-2 text-mute">{form.successMessage}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/profile" className="btn">{t.profile}</Link>
          <Link href={`/clubs/${slug}`} className="btn-ghost">{t.back}</Link>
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
      setError(t.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {reapply && (
        <p className="form-panel w-full p-4 text-center text-sm text-mute">
          {t.reapply}
        </p>
      )}
      {form.title && <p className="text-center font-display text-xl font-black">{form.title}</p>}
      <RecruitFormView form={form} initial={initial} onSubmit={(a) => void submit(a)} submitting={busy} error={error} />
    </>
  );
}
