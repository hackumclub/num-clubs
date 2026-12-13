"use client";
import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import mn, { type Dict } from "./mn";
import en from "./en";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Gives client components the visitor's language. Only the locale string crosses from the server: the dictionaries
 *  (which contain formatting functions) are imported here. */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
/** The UI dictionary for the visitor's language (client components). */
export const useT = (): Dict => (useContext(LocaleContext) === "en" ? en : mn);
