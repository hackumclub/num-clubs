import { Review, getClub } from "@/lib/data";

export default function ReviewCard({ review }: { review: Review }) {
  const club = getClub(review.clubId);
  return (
    <figure className="card flex flex-col gap-3 p-6">
      <div className="flex gap-0.5" role="img" aria-label={`${review.rating} од`}>
        {[1, 2, 3, 4, 5].map((i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src="/assets/763e5.svg" alt="" width={20} height={20} className={`review-star ${i > review.rating ? "opacity-20" : ""}`} />
        ))}
      </div>
      <figcaption className="sr-only">{review.author}</figcaption>
      <h3 className="text-2xl font-semibold leading-tight tracking-[-0.48px]">{review.title}</h3>
      <p className="flex-1">{review.body}</p>
      <div className="flex items-center gap-3 pt-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={review.avatar} alt="" className="size-10 rounded-full bg-wash object-cover" />
        <div className="text-base leading-snug">
          <p className="font-semibold text-mute">{club?.name}</p>
          <p className="text-[#b3b3b3]">{review.author}</p>
        </div>
      </div>
    </figure>
  );
}
