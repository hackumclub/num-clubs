import Link from "next/link";

export function StatTile({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="surface p-4 sm:p-5">
      <p className="text-xs text-mute sm:text-sm">{label}</p>
      <p className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{value}</p>
      {note && <p className="mt-1 text-xs text-mute">{note}</p>}
    </div>
  );
}

export function SectionTitle({ kicker, title, href, linkLabel }: { kicker: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.25rem)] font-black leading-none tracking-[-0.05em]">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="text-sm font-semibold underline decoration-2 underline-offset-4 transition-all hover:decoration-4">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="surface flex flex-col items-center gap-4 px-6 py-12 text-center">
      <p className="text-mute">{text}</p>
      <Link href={href} className="btn !py-2">{cta}</Link>
    </div>
  );
}
