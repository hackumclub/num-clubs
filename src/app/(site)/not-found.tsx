import Link from "next/link";
import { getDict } from "@/i18n/server";

export default async function NotFound() {
  const t = (await getDict()).notFound;
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-5 py-24 text-center">
      <p className="font-display text-[clamp(64px,10vw,120px)] font-black leading-none text-brand">404</p>
      <p className="font-display text-2xl font-black">{t.title}</p>
      <p className="text-mute">{t.text}</p>
      <div className="mt-2 flex gap-2">
        <Link href="/clubs" className="btn">{t.clubs}</Link>
        <Link href="/" className="btn-ghost">{t.home}</Link>
      </div>
    </div>
  );
}
