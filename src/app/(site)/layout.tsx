import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NavProgress from "@/components/NavProgress";
import { getDict } from "@/i18n/server";

/** Public-site chrome: skip link, click-feedback progress bar, fixed glass header, footer. Native scrolling (no smooth-scroll layer). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const t = await getDict();
  return (
    <>
      <a href="#main" className="sr-only z-[95] rounded-full bg-brand px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t.nav.skip}
      </a>
      <NavProgress />
      <Header />
      <div className="flex min-h-screen flex-col overflow-x-clip pt-[72px]">
        <main id="main" className="flex-1">{children}</main>
        <Footer />
      </div>
    </>
  );
}
