import type { Club } from "@/lib/data";
import type {
  Answer,
  ClubEvent,
  ClubState,
  CoverTheme,
  Mark,
  Meeting,
  Member,
  MemberStatus,
  PostKind,
  Registrant,
} from "@/types/club";

/* ---------- Ids ---------- */

// crypto.randomUUID only exists on https/localhost; the dev server is also opened over a LAN IP.
export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/* ---------- Labels ---------- */

export const statusMeta: Record<MemberStatus, { label: string; pill: string; hint: string }> = {
  active: { label: "Идэвхтэй", pill: "pill-ok", hint: "Үйл ажиллагаанд тогтмол оролцдог" },
  probation: { label: "Туршилтын", pill: "pill-wait", hint: "Шинэ гишүүн, туршилтын хугацаанд" },
  leave: { label: "Чөлөөтэй", pill: "pill-info", hint: "Тодорхой улирал чөлөө авсан" },
  inactive: { label: "Идэвхгүй", pill: "pill-no", hint: "Сүүлийн үед оролцоогүй" },
  left: { label: "Гарсан", pill: "pill-off", hint: "Клубээс гарсан" },
};
export const statusOrder: MemberStatus[] = ["active", "probation", "leave", "inactive", "left"];
export const statusColor: Record<MemberStatus, string> = {
  active: "#22a03b",
  probation: "#e8a317",
  leave: "#2858d9",
  inactive: "#9aa3b2",
  left: "#d9d9d9",
};

export const markMeta: Record<Mark, { label: string; short: string; cls: string }> = {
  present: { label: "Ирсэн", short: "И", cls: "seg-ok" },
  late: { label: "Хоцорсон", short: "Х", cls: "seg-wait" },
  excused: { label: "Чөлөөтэй", short: "Ч", cls: "seg-info" },
  absent: { label: "Тасалсан", short: "Т", cls: "seg-no" },
};
export const postKindLabel: Record<PostKind, string> = { news: "Мэдээ", notice: "Мэдэгдэл" };

export const markOrder: Mark[] = ["present", "late", "excused", "absent"];

export const themes: Record<CoverTheme, { label: string; css: string }> = {
  blue: { label: "Цэнхэр", css: "radial-gradient(circle at 75% 15%, rgb(106 155 255 / 0.82), transparent 24%), radial-gradient(circle at 5% 85%, rgb(94 65 255 / 0.84), transparent 38%), linear-gradient(130deg, #1635a1 0%, #2858d9 48%, #17328e 100%)" },
  violet: { label: "Ягаан", css: "radial-gradient(circle at 80% 10%, rgb(255 140 220 / 0.7), transparent 26%), radial-gradient(circle at 5% 90%, rgb(120 70 255 / 0.85), transparent 40%), linear-gradient(130deg, #3a1580 0%, #7a2fd0 50%, #2c1270 100%)" },
  emerald: { label: "Ногоон", css: "radial-gradient(circle at 80% 12%, rgb(160 255 200 / 0.55), transparent 26%), radial-gradient(circle at 5% 90%, rgb(20 160 140 / 0.85), transparent 40%), linear-gradient(130deg, #0b4d3c 0%, #138a63 50%, #0a3d33 100%)" },
  sunset: { label: "Улбар", css: "radial-gradient(circle at 80% 12%, rgb(255 220 140 / 0.75), transparent 26%), radial-gradient(circle at 5% 90%, rgb(240 70 90 / 0.8), transparent 40%), linear-gradient(130deg, #8a2a1a 0%, #e0612c 50%, #7a1f2a 100%)" },
  graphite: { label: "Бараан", css: "radial-gradient(circle at 80% 12%, rgb(140 160 200 / 0.45), transparent 26%), radial-gradient(circle at 5% 90%, rgb(70 80 110 / 0.8), transparent 40%), linear-gradient(130deg, #14161d 0%, #2b3040 50%, #101218 100%)" },
};

/** Background for a club hero: the uploaded cover under a tinted overlay, or the theme gradient. */
export function heroBackground(cover: string | undefined, theme: CoverTheme) {
  if (!cover) return { background: themes[theme].css };
  return {
    backgroundImage: `linear-gradient(180deg, rgb(8 16 48 / 0.35), rgb(8 16 48 / 0.78)), url("${cover}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

/* ---------- Club views ---------- */

export const memberCount = (s: ClubState) => s.members.filter((m) => m.status !== "left").length;

/** The static club with the president's edits applied, for cards and lists. */
export function mergeClub(club: Club, s: ClubState): Club {
  const p = s.profile;
  return {
    ...club,
    name: p.name,
    category: p.category,
    school: p.school,
    founded: p.founded,
    desc: p.desc,
    tags: p.tags,
    logo: p.logo,
    members: memberCount(s),
  };
}

export const takenSeats = (e: ClubEvent, regs: Registrant[] | undefined) => e.taken + (regs?.length ?? 0);

/* ---------- Dates ---------- */

const weekdays = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];
const pad = (n: number) => String(n).padStart(2, "0");

/** "2026.10.18 18:00" -> "2026-10-18T18:00" (for <input type="datetime-local">) */
export const eventDateToInput = (d: string) => {
  const [date, time = "00:00"] = d.split(" ");
  return `${date.replaceAll(".", "-")}T${time}`;
};
/** "2026-10-18T18:00" -> "2026.10.18 18:00" */
export const inputToEventDate = (d: string) => d.replace("T", " ").replaceAll("-", ".");

/** Parses "2026-10-08T18:00" or "2026.10.08 18:00" as local time. */
export function parseLocal(d: string) {
  const [y, m, day, hh = 0, mm = 0] = d.split(/[-.T :]/).map(Number);
  return new Date(y, m - 1, day, hh, mm);
}

export function fmtMeetingDate(d: string) {
  const date = parseLocal(d);
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} · ${weekdays[date.getDay()]} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fmtDay(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

export function nowInput() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const today = () => nowInput().slice(0, 10);

/* ---------- Attendance ---------- */

/** Members expected at a meeting: everyone except those who left (and, optionally, inactive ones). */
export const attendees = (members: Member[], withInactive: boolean) =>
  members.filter((m) => m.status !== "left" && (withInactive || m.status !== "inactive"));

/** People expected at a meeting: those who had joined by then, plus anyone already marked. */
export const expectedAt = (meeting: Meeting, people: Member[]) =>
  people.filter((m) => m.joinedAt <= meeting.date.slice(0, 10) || meeting.marks[m.id]);

export function meetingCounts(meeting: Meeting, people: Member[]) {
  const expected = expectedAt(meeting, people);
  const counts: Record<Mark | "none", number> = { present: 0, late: 0, excused: 0, absent: 0, none: 0 };
  for (const m of expected) counts[meeting.marks[m.id] ?? "none"]++;
  const counted = counts.present + counts.late + counts.absent;
  return {
    counts,
    expected: expected.length,
    came: counts.present + counts.late,
    /** Share of marked, non-excused people who came. */
    rate: counted ? Math.round(((counts.present + counts.late) / counted) * 100) : null,
  };
}

/** Attendance of one member across meetings (excused meetings don't count against them). */
export function memberAttendance(meetings: Meeting[], memberId: string) {
  let came = 0;
  let total = 0;
  let missedInRow = 0;
  let streakOpen = true;
  // meetings are stored newest first
  for (const mt of meetings) {
    const mark = mt.marks[memberId];
    if (!mark || mark === "excused") continue;
    total++;
    if (mark === "present" || mark === "late") {
      came++;
      streakOpen = false;
    } else if (streakOpen) missedInRow++;
  }
  return { came, total, rate: total ? Math.round((came / total) * 100) : null, missedInRow };
}

/* ---------- Applications ---------- */

const text = (v: Answer | undefined) => (Array.isArray(v) ? v.join(", ") : (v ?? ""));

/** Approving an application turns the applicant into a member on probation. */
export function approve(s: ClubState, appId: string): ClubState {
  const app = s.applications.find((a) => a.id === appId);
  if (!app || app.state === "ok") return s;
  const get = (core: string) => text(app.answers.find((a) => a.core === core)?.value);
  const member: Member = {
    id: uid("m"),
    name: app.name,
    studentId: get("studentId"),
    school: get("school") || app.school,
    year: get("year"),
    role: "Гишүүн",
    status: "probation",
    leaveTerm: "",
    note: "",
    phone: get("phone"),
    email: get("email"),
    joinedAt: today(),
  };
  return {
    ...s,
    members: [member, ...s.members],
    applications: s.applications.map((a) => (a.id === appId ? { ...a, state: "ok", memberId: member.id } : a)),
  };
}

/** Rejecting or undoing an approval also removes the member it created. */
export function setApplicationState(s: ClubState, appId: string, state: "pending" | "no"): ClubState {
  const app = s.applications.find((a) => a.id === appId);
  if (!app) return s;
  return {
    ...s,
    members: app.memberId ? s.members.filter((m) => m.id !== app.memberId) : s.members,
    applications: s.applications.map((a) => (a.id === appId ? { ...a, state, memberId: undefined } : a)),
  };
}

export const answerText = text;

/* ---------- Export ---------- */

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  // The BOM makes Excel read Cyrillic correctly.
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

