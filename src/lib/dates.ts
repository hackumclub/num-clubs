/*
 * All club times are Ulaanbaatar time (UTC+8, no daylight saving since 2017). Formatting through a
 * fixed offset keeps server HTML and the browser render identical, wherever either one runs.
 */

export const TIME_ZONE = "Asia/Ulaanbaatar";
const OFFSET_MS = 8 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");

/** ISO date-time -> "2026-10-18T18:00" in Ulaanbaatar time (for <input type="datetime-local">). */
export function isoToLocal(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  return new Date(t + OFFSET_MS).toISOString().slice(0, 16);
}

/** "2026-10-18T18:00" (Ulaanbaatar time) -> ISO date-time. */
export function localToIso(local: string): string {
  const [date, time = "00:00"] = local.split("T");
  return new Date(`${date}T${time.slice(0, 5)}:00+08:00`).toISOString();
}

/** ISO -> "2026.10.18 18:00" */
export const fmtDateTime = (iso: string) => isoToLocal(iso).replace("T", " ").replaceAll("-", ".");

/** ISO -> "2026.10.18" */
export const fmtDay = (iso: string) => isoToLocal(iso).slice(0, 10).replaceAll("-", ".");

/** Current Ulaanbaatar time as "2026-10-18T18:00". */
export const nowLocal = () => isoToLocal(new Date().toISOString());

/** Today in Ulaanbaatar as "2026-10-18". */
export const todayLocal = () => nowLocal().slice(0, 10);

const weekdays = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];

/** "2026-10-08T18:00" -> "2026.10.08 · Пүрэв 18:00" */
export function fmtMeetingDate(local: string) {
  const [date, time = "00:00"] = local.split("T");
  const [y, m, d] = date.split("-").map(Number);
  const weekday = weekdays[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}.${pad(m)}.${pad(d)} · ${weekday} ${time.slice(0, 5)}`;
}
