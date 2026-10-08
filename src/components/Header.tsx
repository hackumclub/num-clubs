"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`font-logo text-[40px] leading-none tracking-[-1.2px] text-ink ${className}`}>
      Club
    </Link>
  );
}

function Pill({ href, children, active }: { href: string; children: React.ReactNode; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`rounded-lg px-2 py-1 text-base leading-none transition-colors ${active ? "bg-wash" : "hover:bg-wash"}`}>
      {children}
    </Link>
  );
}

export default function Header() {
  const { user, ready, signOut } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const dash =
    user?.role === "admin"
      ? { href: "/admin", label: "Админ самбар" }
      : user?.role === "club-admin"
        ? { href: "/club-admin", label: "Клубын самбар" }
        : null;
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-5 py-5 md:px-[100px] md:py-6">
        <Logo />
        <div className="flex-1" />
        <nav className="flex items-center gap-1">
          <Pill href="/clubs" active={path.startsWith("/clubs")}>Клуб</Pill>
          <Pill href="/events" active={path.startsWith("/events")}>Эвент</Pill>
          {dash && (
            <Link href={dash.href} className="ml-2 rounded-lg bg-ink-2 px-3 py-1.5 text-base leading-none text-white transition-colors hover:bg-black">
              {dash.label}
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3">
          {ready && user ? (
            <>
              <Link href={"/profile"} aria-label={`${user.name} — профайл`} className="grid size-8 place-items-center rounded-full bg-ink-2 transition-colors hover:bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/7585c.svg" alt="" width={20} height={20} />
              </Link>
              <button onClick={() => { signOut(); router.push("/"); }} className="hidden text-sm text-mute hover:text-ink sm:block">Гарах</button>
            </>
          ) : (
            ready && (
              <>
                <Link href="/sign-in" className="btn-ghost !px-4 !py-2">Нэвтрэх</Link>
                <Link href="/sign-up" className="btn hidden !px-4 !py-2 sm:inline-flex">Бүртгүүлэх</Link>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
