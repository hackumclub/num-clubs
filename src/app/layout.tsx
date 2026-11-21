import type { Metadata } from "next";
import { Inter, Leckerli_One } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { readAuthState } from "@/lib/auth/access";
import { AuthProvider as SupabaseAuthProvider } from "@/providers/auth-provider";

import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
});
const leckerli = Leckerli_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-leckerli",
});

export const metadata: Metadata = {
  title: { default: "Club — Их сургуулийн клубууд", template: "%s · Club" },
  description:
    "Их сургуулийн оюутны клубүүдийг нэг дор: клуб хайх, арга хэмжээнд бүртгүүлэх, клубт элсэх.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, access } = await readAuthState();

  return (
    // suppressHydrationWarning: the theme script below adds "dark" before React loads.
    <html lang="mn" className={`${inter.variable} ${leckerli.variable}`} suppressHydrationWarning>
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
          <AuthProvider>{children}</AuthProvider>
        </SupabaseAuthProvider>
      </body>
    </html>
  );
}
