import type { Metadata } from "next";
import { Inter, Leckerli_One } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });
const leckerli = Leckerli_One({ subsets: ["latin"], weight: "400", variable: "--font-leckerli" });

export const metadata: Metadata = {
  title: "Club — Их сургуулийн клубууд",
  description: "Их сургуулийн оюутны клубүүдийг нэг дор: клуб хайх, арга хэмжээнд бүртгүүлэх, клубт элсэх.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${inter.variable} ${leckerli.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
