import { clubImageUrl } from "@/lib/storage/paths";

/** An event's uploaded cover, or (without one) a quiet dotted tile with a calendar mark. */
export default function EventCover({ cover, className = "" }: { cover?: string; seed?: string; className?: string; iconClass?: string }) {
  const src = clubImageUrl(cover);
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img loading="lazy" decoding="async" src={src} alt="" className={`size-full object-cover ${className}`} />;
  return (
    <div aria-hidden className={`relative grid size-full place-items-center overflow-hidden bg-wash ${className}`}>
      <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(circle_at_center,var(--color-line)_1.5px,transparent_2px)] [background-size:18px_18px]" />
      <svg viewBox="0 0 24 24" className="relative size-10 fill-none stroke-faint stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]">
        <rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    </div>
  );
}
