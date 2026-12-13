"use client"

import { useEffect, useSyncExternalStore } from "react"
import { useT } from "@/i18n/client"

type Theme = "light" | "dark"

// The theme lives in localStorage (falling back to the OS setting); read it through
// useSyncExternalStore so it stays in sync across tabs and with OS changes.
const KEY = "club-theme"
const DARK_QUERY = "(prefers-color-scheme: dark)"
const listeners = new Set<() => void>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const media = window.matchMedia(DARK_QUERY)
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange()
  media.addEventListener("change", onChange)
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(onChange)
    media.removeEventListener("change", onChange)
    window.removeEventListener("storage", onStorage)
  }
}

function getTheme(): Theme {
  const saved = localStorage.getItem(KEY)
  if (saved === "light" || saved === "dark") return saved
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light"
}

const getServerTheme = (): Theme => "light"

function setTheme(theme: Theme) {
  localStorage.setItem(KEY, theme)
  listeners.forEach((l) => l())
}

export default function ThemeToggle({
  compact = false,
}: {
  compact?: boolean
}) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme)
  const t = useT()

  // Keep the <html> class in step with the current theme.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  const toggle = () => setTheme(theme === "light" ? "dark" : "light")

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "light" ? t.theme.toDark : t.theme.toLight}
      aria-pressed={theme === "dark"}
      className={`theme-toggle ${compact ? "theme-toggle-compact" : ""}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
        {theme === "light" ? (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
      {!compact && <span>{theme === "light" ? "Dark" : "Light"}</span>}
    </button>
  )
}
