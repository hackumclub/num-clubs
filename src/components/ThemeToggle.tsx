"use client"

import { useEffect, useState } from "react"

type Theme = "light" | "dark"

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
  localStorage.setItem("club-theme", theme)
}

export default function ThemeToggle({
  compact = false,
}: {
  compact?: boolean
}) {
  const [theme, setTheme] = useState<Theme>("light")

  useEffect(() => {
    const saved = localStorage.getItem("club-theme") as Theme | null
    const next =
      saved ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light")
    setTheme(next)
    applyTheme(next)
  }, [])

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light"
    setTheme(next)
    applyTheme(next)
  }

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
