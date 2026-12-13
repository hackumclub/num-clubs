"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteReviewAction, saveReviewAction } from "@/lib/actions/club-public";
import type { Review } from "@/types/club";
import { useT } from "@/i18n/client";

/** Members leave (or change) one review of their club. */
export default function ReviewForm({ clubId, mine }: { clubId: string; mine?: Review }) {
  const router = useRouter();
  const t = useT().review;
  const [open, setOpen] = useState(!mine);
  const [rating, setRating] = useState(mine?.rating ?? 5);
  const [title, setTitle] = useState(mine?.title ?? "");
  const [body, setBody] = useState(mine?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open)
    return (
      <div className="flex flex-wrap gap-4 text-sm">
        <button type="button" onClick={() => setOpen(true)} className="link-btn font-semibold">{t.edit}</button>
        <button
          type="button"
          onClick={async () => {
            if (!mine) return;
            setBusy(true);
            const res = await deleteReviewAction(mine.id);
            setBusy(false);
            if (res.ok) router.refresh();
            else setError(res.error);
          }}
          disabled={busy}
          className="link-btn link-btn-danger"
        >
          {t.delete}
        </button>
        {error && <p role="alert" className="text-[#d64545]">{error}</p>}
      </div>
    );

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const res = await saveReviewAction(clubId, { rating, title, body });
        setBusy(false);
        if (!res.ok) return setError(res.error);
        setOpen(false);
        router.refresh();
      }}
      className="surface space-y-4 p-5 md:p-6"
    >
      <p className="font-display font-black">{mine ? t.editTitle : t.newTitle}</p>
      <div className="flex gap-1" role="radiogroup" aria-label={t.rating}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i}
            aria-label={t.stars(i)}
            onClick={() => setRating(i)}
            className="p-0.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/763e5.svg" alt="" width={24} height={24} className={`review-star ${i > rating ? "opacity-20" : ""}`} />
          </button>
        ))}
      </div>
      <input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.titleField} aria-label={t.titleField} className="input" />
      <textarea required maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder={t.bodyPlaceholder} aria-label={t.body} className="input resize-y" />
      {error && <p role="alert" className="text-sm text-[#d64545]">{error}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="btn">{busy ? t.saving : t.publish}</button>
        {mine && <button type="button" onClick={() => setOpen(false)} className="btn-ghost">{t.cancel}</button>}
      </div>
    </form>
  );
}
