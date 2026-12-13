/** Site languages. The choice lives in the `lang` cookie (set by LangSwitch); URLs stay the same in both languages. */
export const LOCALES = ["mn", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "mn";
export const LOCALE_COOKIE = "lang";
export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);
