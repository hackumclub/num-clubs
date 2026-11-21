import { todayLocal } from "@/lib/dates";
import type { Answer, ApplicationState, ClubState, CoverTheme, Mark, Meeting, Member, MemberStatus, PostKind, RecruitForm } from "@/types/club";

/* ---------- Ids ---------- */

/**
 * Random v4 UUID made in the browser, so an optimistic row and the database row share one id.
 * crypto.randomUUID only exists on https/localhost (the dev server is also opened over a LAN IP);
 * getRandomValues works everywhere.
 */
export function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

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
export const applicationStateMeta: Record<ApplicationState, { label: string; pill: string }> = {
  pending: { label: "Хүлээгдэж буй", pill: "pill-wait" },
  ok: { label: "Зөвшөөрсөн", pill: "pill-ok" },
  no: { label: "Татгалзсан", pill: "pill-no" },
  withdrawn: { label: "Буцаасан", pill: "pill-off" },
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

export const memberCount = (s: Pick<ClubState, "members">) => s.members.filter((m) => m.status !== "left").length;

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

const choiceTypes = new Set(["select", "radio", "checkbox"]);

/** Questions applicants see: not hidden, with a label, and (for choices) with at least one option. */
export const visibleQuestions = (form: RecruitForm) =>
  form.questions.filter((q) => !q.hidden && q.label.trim() && (!choiceTypes.has(q.type) || q.options?.some((o) => o.trim())));

const text = (v: Answer | undefined) => (Array.isArray(v) ? v.join(", ") : (v ?? ""));

/** Approving an application turns the applicant into a member on probation. */
export function approve(s: ClubState, appId: string, memberId: string): ClubState {
  const app = s.applications.find((a) => a.id === appId);
  if (!app || app.state === "ok") return s;
  const get = (core: string) => text(app.answers.find((a) => a.core === core)?.value);
  const member: Member = {
    id: memberId,
    name: app.name,
    studentId: get("studentId"),
    school: get("school") || app.school,
    year: get("year"),
    role: "Гишүүн",
    status: "probation",
    leaveTerm: "",
    note: "",
    phone: get("phone"),
    email: get("email") || app.email,
    joinedAt: todayLocal(),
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

// A cell starting with = + - @ (or tab/CR) runs as a formula in Excel. Answers come from applicants,
// so neutralise those with a leading apostrophe.
const safeCell = (c: string | number) => {
  const v = String(c);
  return typeof c === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
};

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${safeCell(c).replaceAll('"', '""')}"`).join(","))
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

