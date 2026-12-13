import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./config";
import mn from "./mn";
import en from "./en";

/** The visitor's language from the `lang` cookie (default Mongolian). */
export const getLocale = cache(async (): Promise<Locale> => {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
});

/** The UI dictionary for the visitor's language (server components). */
export async function getDict() {
  return (await getLocale()) === "en" ? en : mn;
}
