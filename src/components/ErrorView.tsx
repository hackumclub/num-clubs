"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown by error.tsx when a page can't load its data (for example Supabase is down or not set up yet). */
export default function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const message = error instanceof Error ? error.message : String(error);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-5 py-24 text-center">
      <p className="text-2xl font-semibold">Хуудсыг ачаалж чадсангүй</p>
      <p className="text-mute">Түр хүлээгээд дахин оролдоно уу. Асуудал үргэлжилбэл сайтын админд мэдэгдэнэ үү.</p>
      {process.env.NODE_ENV === "development" && (
        <p className="rounded-xl bg-wash p-4 text-left text-sm text-mute">
          <b className="text-ink">Хөгжүүлэгчид:</b> {message}
          <br />
          Supabase дээр <code>supabase/migrations</code>-ийн SQL ажиллуулсан эсэхээ шалгана уу (supabase/README.md).
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={() => retry()} className="btn">Дахин оролдох</button>
        <Link href="/" className="btn-ghost">Нүүр хуудас</Link>
      </div>
    </div>
  );
}
