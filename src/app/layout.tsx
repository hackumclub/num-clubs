import type { Metadata } from "next";
import { Montserrat, Nunito_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { readAuthState } from "@/lib/auth/access";
import { AuthProvider as SupabaseAuthProvider } from "@/providers/auth-provider";
import { I18nProvider } from "@/i18n/client";
import { getDict, getLocale } from "@/i18n/server";

import "./globals.css";

const nunito = Nunito_Sans({ subsets: ["latin", "cyrillic"], variable: "--font-nunito" });
const montserrat = Montserrat({ subsets: ["latin", "cyrillic"], variable: "--font-montserrat" });

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDict()).meta;
  return { title: { default: t.title, template: "%s · Club" }, description: t.description };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ user, access }, locale] = await Promise.all([readAuthState(), getLocale()]);

  return (
    // suppressHydrationWarning: the theme script below adds "dark" before React loads.
    <html lang={locale} className={`${nunito.variable} ${montserrat.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Same rule as ThemeToggle: saved choice, else the OS setting. Runs before paint, so no light flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("club-theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <SupabaseAuthProvider initialUser={user} initialAccess={access}>
          <AuthProvider>
            <I18nProvider locale={locale}>{children}</I18nProvider>
          </AuthProvider>
        </SupabaseAuthProvider>
      </body>
    </html>
  );
}
