"use client"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import ThemeToggle from "./ThemeToggle"

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`font-logo text-[32px] leading-none tracking-[-1.2px] text-ink sm:text-[40px] ${className}`}
    >
      Club
    </Link>
  )
}

function Pill({
  href,
  children,
  active,
}: {
  href: string
  children: React.ReactNode
  active: boolean
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-lg px-2 py-1 text-base leading-none transition-colors ${
        active ? "bg-wash" : "hover:bg-wash"
      }`}
    >
      {children}
    </Link>
  )
}

export default function Header() {
  const { user, ready, signOut } = useAuth()
  const router = useRouter()
  const path = usePathname()
  const dash =
    user?.role === "admin"
      ? { href: "/admin", label: "Админ самбар" }
      : user?.role === "club-admin"
        ? { href: "/club-admin", label: "Клубын самбар" }
        : null
  return (
    <header className="sticky top-0 z-30 px-2 pt-2 md:px-4 md:pt-4">
      <div className="site-header mx-auto flex max-w-[1280px] items-center gap-2 rounded-2xl px-3 py-3 sm:gap-4 sm:px-4 md:gap-6 md:px-6">
        <Logo />
        <div className="flex-1" />
        <nav className="flex items-center gap-0.5 sm:gap-1">
          <Pill href="/clubs" active={path.startsWith("/clubs")}>
            Клуб
          </Pill>
          <Pill href="/events" active={path.startsWith("/events")}>
            Эвент
          </Pill>
          {dash && (
            <Link
              href={dash.href}
              className="btn ml-2 hidden !px-3 !py-1.5 leading-none sm:inline-flex"
            >
              {dash.label}
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <ThemeToggle compact />
          {ready && user ? (
            <>
              <Link
                href={"/profile"}
                aria-label={`${user.name} — профайл`}
                className="grid size-8 place-items-center rounded-full bg-ink-2 transition-colors hover:bg-black"
              >
                <Image src="/assets/7585c.svg" alt="" width={20} height={20} unoptimized />
              </Link>
              <button
                onClick={() => {
                  signOut()
                  router.push("/")
                }}
                className="hidden text-sm text-mute hover:text-ink sm:block"
              >
                Гарах
              </button>
            </>
          ) : (
            ready && (
              <>
                {/* Icon-only on phones so both buttons fit; text from sm up. */}
                <Link
                  href="/sign-in"
                  aria-label="Нэвтрэх"
                  className="btn-ghost size-9 !p-0 sm:size-auto sm:!px-4 sm:!py-2"
                >
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:hidden">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <path d="M10 17l5-5-5-5" />
                    <path d="M15 12H3" />
                  </svg>
                  <span className="hidden sm:inline">Нэвтрэх</span>
                </Link>
                <Link
                  href="/sign-up"
                  aria-label="Бүртгүүлэх"
                  className="btn size-9 !p-0 sm:size-auto sm:!px-4 sm:!py-2"
                >
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:hidden">
                    <circle cx="9" cy="8" r="4" />
                    <path d="M2 21a7 7 0 0 1 14 0" />
                    <path d="M19 8v6M16 11h6" />
                  </svg>
                  <span className="hidden sm:inline">Бүртгүүлэх</span>
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </header>
  )
}
