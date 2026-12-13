import Link from "next/link";

export function StatTile({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="surface p-4 sm:p-5">
      <p className="text-xs text-mute sm:text-sm">{label}</p>
      <p className="mt-2 font-display text-2xl font-black tracking-tight sm:text-3xl">{value}</p>
      {note && <p className="mt-1 text-xs text-mute">{note}</p>}
    </div>
  );
}

export function SectionTitle({ kicker, title, href, linkLabel }: { kicker: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h2 className="mt-2 font-display text-[clamp(24px,3vw,34px)] font-black leading-tight">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="text-sm font-bold underline decoration-2 underline-offset-4 hover:decoration-4">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="surface flex flex-col items-center gap-4 px-6 py-10 text-center">
      <p className="text-mute">{text}</p>
      <Link href={href} className="btn h-10 !py-0 text-sm">{cta}</Link>
    </div>
  );
}
