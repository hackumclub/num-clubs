/**
 * The browser Supabase client (~67 KB gzipped) loaded on demand instead of in every page's first bundle. It is only
 * needed to listen for sign-in/sign-out in other tabs and to sign out, so it can arrive after the page is interactive.
 */
export const loadBrowserClient = () => import("./client").then((m) => m.createClient());
