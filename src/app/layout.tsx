import type { Metadata } from "next";
import { Inter, Leckerli_One } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import { readAuthState } from "@/lib/auth/access";
import { AuthProvider as SupabaseAuthProvider } from "@/providers/auth-provider";
import { ClubRecordsProvider } from "@/providers/club-records-provider";
import { getClubRecords } from "@/lib/clubs/records";
import ClubStoreHydrator from "@/components/ClubStoreHydrator";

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
  title: "Club — Их сургуулийн клубууд",
  description:
    "Их сургуулийн оюутны клубүүдийг нэг дор: клуб хайх, арга хэмжээнд бүртгүүлэх, клубт элсэх.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ user, access }, clubRecords] = await Promise.all([
    readAuthState(),
    getClubRecords(),
  ]);

  return (
    <html lang="mn" className={`${inter.variable} ${leckerli.variable}`}>
      <body>
        <SupabaseAuthProvider initialUser={user} initialAccess={access}>
          <AuthProvider>{children}</AuthProvider>
          <ClubRecordsProvider records={clubRecords}>
            <AuthProvider>{children}</AuthProvider>
          </ClubRecordsProvider>
        </SupabaseAuthProvider>
        <ClubStoreHydrator />
      </body>
    </html>
  );
}
