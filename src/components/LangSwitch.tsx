"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LOCALES, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";

/** Saves the choice for a year (proxy-free: server components read this cookie) and updates <html lang>. */
function saveLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = l;
}

/**
 * MN / EN switch (Hackum style): a white chip slides to the chosen language, the choice is saved in the `lang` cookie
 * for a year, and the page re-renders on the server in that language. The URL stays the same.
 */
export default function LangSwitch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const t = useT();
  const router = useRouter();
  const [shown, setShown] = useState<Locale>(locale);
  const [pending, start] = useTransition();
  // Follow the real locale once the refresh lands (or if it changes elsewhere).
  const [last, setLast] = useState(locale);
  if (last !== locale) {
    setLast(locale);
    setShown(locale);
  }

  const pick = (l: Locale) => {
    if (l === locale || pending) return;
    setShown(l);
    saveLocale(l);
    start(() => router.refresh());
  };

  return (
    <div role="group" aria-label={t.lang.label} className={`relative flex rounded-full bg-wash p-1 text-xs font-bold ring-1 ring-line ${className}`}>
      <span
        aria-hidden
        className="absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.12),0_4px_10px_-4px_rgb(0_0_0/0.2)] transition-transform duration-200 ease-out motion-reduce:transition-none dark:!bg-[#3f3f46]"
        style={{ transform: `translateX(${LOCALES.indexOf(shown) * 100}%)` }}
      />
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => pick(l)}
          className={`relative z-10 h-7 w-9 text-center uppercase transition-colors ${l === shown ? "text-ink" : "text-mute hover:text-ink"}`}
        >
          {t.lang[l]}
        </button>
      ))}
    </div>
  );
}
