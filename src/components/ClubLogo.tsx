import { Club } from "@/lib/data";

export default function ClubLogo({ club, size = 40 }: { club: Club; size?: number }) {
  return club.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={club.logo} alt="" width={size} height={size} className="shrink-0 rounded-lg object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="grid shrink-0 place-items-center rounded-lg bg-[#2c2c2c] font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {club.name[0]}
    </span>
  );
}
