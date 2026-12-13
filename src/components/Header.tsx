"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useAuth } from "@/lib/auth"
import { useT } from "@/i18n/client"
import LangSwitch from "./LangSwitch"
import Roll from "./motion/Roll"
import ThemeToggle from "./ThemeToggle"

/** NUM logo. `light` is for dark backgrounds (dashboard sidebar): the logo turns white. */
export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  const t = useT()
  return (
    <Link
      href="/"
      aria-label={t.nav.homeLink}
      className={`flex items-center gap-2.5 font-display text-lg font-black tracking-tight ${light ? "text-white" : "text-ink"} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small brand mark */}
      <img
        src="/img/brand/num-logo.png"
        alt=""
        width={43}
        height={32}
        className={`h-8 w-auto ${light ? "brightness-0 invert" : "dark:brightness-0 dark:invert"}`}
      />
    </Link>
  )
}

/**
 * Glass bar fixed to the top: logo | centred links | language, theme and account. On phones the bar keeps only the
 * logo and a menu button, which opens a sidebar from the right with the links, language, theme and account actions.
 */
export default function Header() {
  const { user, ready, signOut } = useAuth()
  const t = useT()
  const router = useRouter()
  const path = usePathname() ?? "/"
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  // Close the sidebar on navigation.
  const [lastPath, setLastPath] = useState(path)
  if (lastPath !== path) {
    setLastPath(path)
    setOpen(false)
  }

  // While the sidebar is open: lock page scroll, close on Esc, move focus in; give focus back to the button after.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    const button = menuButton.current
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
      button?.focus()
    }
  }, [open])

  const dash =
    user?.role === "admin"
      ? { href: "/admin", label: t.nav.adminDash }
      : user?.role === "club-admin"
        ? { href: "/club-admin", label: t.nav.clubDash }
        : null
  const links = [
    ["/clubs", t.nav.clubs],
    ["/events", t.nav.events],
  ] as const
  const isActive = (p: string) => (p === "/" ? path === "/" : path.startsWith(p))
  const out = async () => {
    setOpen(false)
    if (await signOut()) router.push("/")
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-2 pt-2 md:px-4">
        <nav
          aria-label={t.nav.main}
          data-scrolled={scrolled ? "" : undefined}
          className="glass-bar relative mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-3 rounded-full pl-4 pr-2"
        >
          <Logo />

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`inline-flex h-9 items-center rounded-full px-4 text-[15px] font-semibold transition-colors ${
                    isActive(href)
                      ? "bg-white text-ink shadow-[0_1px_2px_rgb(0_0_0/0.1),0_4px_12px_-6px_rgb(0_0_0/0.3)] dark:!bg-white/15"
                      : "text-ink/70 hover:bg-white/60 hover:text-ink dark:hover:bg-white/10"
                  }`}
                >
                  <Roll>{label}</Roll>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <LangSwitch className="hidden md:flex" />
            <span className="hidden md:inline-flex"><ThemeToggle compact /></span>
            {dash && (
              <Link href={dash.href} className="hidden h-9 items-center rounded-full px-4 text-sm font-bold text-ink/75 ring-1 ring-line transition hover:text-ink lg:inline-flex">
                <Roll>{dash.label}</Roll>
              </Link>
            )}
            {ready && user ? (
              <>
                <button type="button" onClick={out} className="hidden h-9 items-center rounded-full px-3 text-sm font-semibold text-ink/60 transition-colors hover:text-ink md:inline-flex">
                  <Roll>{t.nav.signOut}</Roll>
                </button>
                <Link
                  href="/profile"
                  aria-label={t.nav.profileOf(user.name)}
                  className="btn-primary hidden size-10 place-items-center rounded-full font-display text-sm font-black md:grid"
                >
                  {user.name.trim()[0]?.toUpperCase() ?? "?"}
                </Link>
              </>
            ) : (
              ready && (
                <>
                  <Link href="/sign-in" className="hidden h-10 items-center rounded-full px-4 text-sm font-bold text-ink/75 transition-colors hover:text-ink md:inline-flex">
                    <Roll>{t.nav.signIn}</Roll>
                  </Link>
                  <Link href="/sign-up" className="btn-primary hidden h-10 items-center rounded-full px-5 text-sm md:inline-flex">
                    <Roll>{t.nav.signUp}</Roll>
                  </Link>
                </>
              )
            )}
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-sidebar"
              aria-label={t.nav.menu}
              className="btn-primary grid size-10 place-items-center rounded-full md:hidden"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round]"><path d="M4 8h16M4 16h16" /></svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile sidebar: slides in from the right over a dimmed page. Hidden from md up. */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`}
        style={{ visibility: open ? "visible" : "hidden", transition: `visibility 0s linear ${open ? "0s" : "250ms"}` }}
        aria-hidden={!open}
        inert={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/40 transition-opacity duration-250 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          id="mobile-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
          className={`absolute inset-y-0 right-0 flex w-[86%] max-w-[340px] flex-col bg-card shadow-[-24px_0_48px_-24px_rgb(0_0_0/0.4)] transition-transform duration-250 ease-out motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5">
            <Logo />
            <button
              ref={closeButton}
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.nav.close}
              className="grid size-10 place-items-center rounded-full bg-wash text-ink transition-colors hover:bg-line"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round]"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="grid gap-1">
              {[["/", t.nav.home] as const, ...links, ...(dash ? [[dash.href, dash.label] as const] : []), ...(ready && user ? [["/profile", t.nav.profile] as const] : [])].map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className="flex h-12 items-center justify-between rounded-2xl px-4 text-base font-bold text-ink/80 transition-colors hover:bg-wash hover:text-ink aria-[current=page]:bg-wash aria-[current=page]:text-ink"
                  >
                    {label}
                    <span aria-hidden className="text-faint">→</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mx-4 mt-6 border-t border-line pt-5">
              <p className="mb-3 text-xs font-bold text-faint">{t.nav.settings}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-mute">{t.lang.label}</span>
                <LangSwitch />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-mute">{t.theme.label}</span>
                <ThemeToggle compact />
              </div>
            </div>
          </nav>

          <div className="shrink-0 border-t border-line p-4">
            {ready && user ? (
              <button type="button" onClick={out} className="btn-ghost h-11 w-full !py-0 text-[15px]">{t.nav.signOut}</button>
            ) : (
              ready && (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/sign-in" className="btn-ghost h-11 !py-0 text-[15px]">{t.nav.signIn}</Link>
                  <Link href="/sign-up" className="btn h-11 !py-0 text-[15px]">{t.nav.signUp}</Link>
                </div>
              )
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
