"use client"

import { useEffect, useSyncExternalStore } from "react"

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

  // Keep the <html> class in step with the current theme.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  const toggle = () => setTheme(theme === "light" ? "dark" : "light")

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === "light"
          ? "Харанхуй горим идэвхжүүлэх"
          : "Цайвар горим идэвхжүүлэх"
      }
      aria-pressed={theme === "dark"}
      className={`theme-toggle ${compact ? "theme-toggle-compact" : ""}`}
    >
      <span aria-hidden="true">{theme === "light" ? "◐" : "☀"}</span>
      {!compact && <span>{theme === "light" ? "Dark" : "Light"}</span>}
    </button>
  )
}
