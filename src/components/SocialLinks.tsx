import type { Socials } from "@/types/club";

const icons: { key: keyof Socials; label: string; src: string }[] = [
  { key: "facebook", label: "Facebook", src: "/assets/2eda7.svg" },
  { key: "instagram", label: "Instagram", src: "/assets/15404.svg" },
  { key: "website", label: "Вэбсайт", src: "/assets/2075a.svg" },
  { key: "youtube", label: "YouTube", src: "/assets/889a7.svg" },
];

// Only http(s) links; a bare "facebook.com/x" gets https:// added.
const safeUrl = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim().replace(/^[a-z]+:/i, "")}`);

/** With `socials`, shows only the links the club filled in; without, shows every icon as a placeholder. */
export default function SocialLinks({ socials, websiteLabel }: { socials?: Socials; websiteLabel?: string }) {
  const shown = (socials ? icons.filter((i) => socials[i.key].trim()) : icons).map((i) => (i.key === "website" && websiteLabel ? { ...i, label: websiteLabel } : i));
  if (!shown.length) return null;
  return (
    <ul className="flex gap-2">
      {shown.map(({ key, label, src }) => (
        <li key={key}>
          <a
            href={socials ? safeUrl(socials[key]) : "#"}
            target={socials ? "_blank" : undefined}
            rel={socials ? "noopener noreferrer" : undefined}
            aria-label={label}
           
            className="grid size-9 place-items-center rounded-full bg-ink-2 transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-brand-deep"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={20} height={20} />
          </a>
        </li>
      ))}
    </ul>
  );
}
