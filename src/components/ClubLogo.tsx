import { clubImageUrl } from "@/lib/storage/paths";
import type { Club } from "@/types/club";

/** Club logo from Supabase Storage, or the first letter of the name on a brand-blue tile. */
export default function ClubLogo({ club, size = 40 }: { club: Pick<Club, "name" | "logo">; size?: number }) {
  const src = clubImageUrl(club.logo);
  const radius = Math.max(6, Math.round(size * 0.28));
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img loading="lazy" decoding="async" src={src} alt="" width={size} height={size} className="shrink-0 object-cover" style={{ width: size, height: size, borderRadius: radius }} />
  ) : (
    <span
      className="grid shrink-0 place-items-center bg-ink-2 font-display font-black text-white"
      style={{ width: size, height: size, fontSize: size * 0.42, borderRadius: radius }}
    >
      {club.name[0]}
    </span>
  );
}
