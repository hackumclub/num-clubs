"use client";
import { fmtDay } from "@/lib/dates";
import { useT } from "@/i18n/client";
import type { Review } from "@/types/club";

export default function ReviewCard({ review, clubName }: { review: Review; clubName: string }) {
  const t = useT().review;
  return (
    <figure className="card flex h-full flex-col gap-3 p-5 md:p-6">
      <div className="flex gap-0.5" role="img" aria-label={t.stars(review.rating)}>
        {[1, 2, 3, 4, 5].map((i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src="/assets/763e5.svg" alt="" width={20} height={20} className={`review-star ${i > review.rating ? "opacity-20" : ""}`} />
        ))}
      </div>
      <h3 className="font-display text-lg font-black leading-tight md:text-xl">{review.title}</h3>
      <blockquote className="flex-1 whitespace-pre-wrap text-[15px] leading-relaxed">{review.body}</blockquote>
      <figcaption className="flex items-center gap-3 pt-2">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-wash font-semibold">
          {review.author.trim()[0] ?? "?"}
        </span>
        <span className="text-base leading-snug">
          <span className="block font-semibold text-mute">{review.author}</span>
          <span className="block text-sm text-mute">{clubName} · {fmtDay(review.createdAt)}</span>
        </span>
      </figcaption>
    </figure>
  );
}
