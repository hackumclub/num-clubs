"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useT } from "@/i18n/client";

/** Shown by error.tsx when a page can't load its data (for example Supabase is down or not set up yet). */
export default function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useT().error;
  useEffect(() => {
    console.error(error);
  }, [error]);
  const message = error instanceof Error ? error.message : String(error);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-5 py-24 text-center">
      <p className="font-display text-2xl font-black">{t.title}</p>
      <p className="text-mute">{t.text}</p>
      {process.env.NODE_ENV === "development" && (
        <p className="rounded-2xl bg-wash p-4 text-left text-sm text-mute">
          <b className="text-ink">{t.dev}</b> {message}
          <br />
          {t.devHint}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={() => retry()} className="btn">{t.retry}</button>
        <Link href="/" className="btn-ghost">{t.home}</Link>
      </div>
    </div>
  );
}
