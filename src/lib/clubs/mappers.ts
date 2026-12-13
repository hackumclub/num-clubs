// Database rows <-> UI types. The only file that knows column names besides the SQL and actions.
// Note the live names: clubs.is_published (UI "status"), events.location (UI "place"),
// events.status = 'published' for public events.
import { defaultForm, defaultSettings, defaultWebsites } from "@/lib/club-defaults";
import { activitiesFor } from "@/lib/data";
import { fmtDateTime, isoToLocal } from "@/lib/dates";
import { isClubLogoPath } from "@/lib/storage/paths";
import type {
  Activity,
  Application,
  ApplicationAnswer,
  ApplicationState,
  Club,
  ClubEvent,
  ClubProfile,
  ClubSettings,
  ClubStatus,
  CoverTheme,
  FormQuestion,
  Mark,
  Meeting,
  Member,
  MemberStatus,
  Post,
  RecruitForm,
  Registrant,
  Review,
  Socials,
} from "@/types/club";

/* ---------- Column lists (keep selects in one place) ---------- */

export const CLUB_CARD_COLUMNS =
  "id, slug, name, category, school, founded, description, tags, profile_picture, is_published, member_count";
export const CLUB_PROFILE_COLUMNS = `${CLUB_CARD_COLUMNS}, vision, cover_path, theme, requirements, activities, socials`;
export const FORM_COLUMNS = "club_id, open, title, intro, deadline, success_message, questions";
export const APPLICATION_COLUMNS = "id, club_id, email, name, school, state, answers, note, member_id, submitted_at";
export const ROSTER_COLUMNS =
  "id, club_id, user_id, name, student_id, school, year, role, status, leave_term, note, phone, email, joined_at";
export const POST_COLUMNS = "id, club_id, kind, title, body, image_path, pinned, created_at";
export const EVENT_COLUMNS =
  "id, club_id, title, starts_at, location, price, seats, description, image_path, registered_count";
export const MEETING_COLUMNS = "id, club_id, title, kind, starts_at, place";

/* ---------- Row types ---------- */

export type ClubRow = {
  id: string;
  slug: string;
  name: string | null;
  category: string | null;
  school: string | null;
  founded: number | null;
  description: string | null;
  tags: string[] | null;
  profile_picture: string | null;
  is_published: boolean | null;
  member_count: number | null;
  vision?: string | null;
  cover_path?: string | null;
  theme?: string | null;
  requirements?: string[] | null;
  activities?: unknown;
  socials?: unknown;
};

export type FormRow = {
  club_id: string;
  open: boolean;
  title: string;
  intro: string;
  deadline: string | null;
  success_message: string;
  questions: unknown;
};

export type ApplicationRow = {
  id: string;
  club_id: string;
  email: string | null;
  name: string;
  school: string;
  state: string;
  answers: unknown;
  note: string;
  member_id: string | null;
  submitted_at: string;
};

export type RosterRow = {
  id: string;
  club_id: string;
  user_id: string | null;
  name: string;
  student_id: string;
  school: string;
  year: string;
  role: string;
  status: string;
  leave_term: string;
  note: string;
  phone: string;
  email: string;
  joined_at: string;
};

export type PostRow = {
  id: string;
  club_id: string;
  kind: string;
  title: string;
  body: string;
  image_path: string | null;
  pinned: boolean;
  created_at: string;
};

export type EventRow = {
  id: string;
  club_id: string;
  title: string | null;
  starts_at: string;
  location: string | null;
  price: number | null;
  seats: number | null;
  description: string | null;
  image_path: string | null;
  registered_count: number | null;
};

export type MeetingRow = { id: string; club_id: string; title: string; kind: string; starts_at: string; place: string };
export type AttendanceRow = { meeting_id: string; roster_id: string; mark: string };
export type RegistrationRow = { id: string; event_id: string; name: string; phone: string; created_at: string };
export type SettingsRow = { roles: string[] | null; terms: string[] | null; meeting_kinds: string[] | null };
export type ReviewRow = {
  id: string;
  user_id: string;
  rating: number;
  title: string;
  body: string;
  author_name: string;
  created_at: string;
};

/* ---------- Guards for jsonb / free text ---------- */

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const strList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const themes: CoverTheme[] = ["blue", "violet", "emerald", "sunset", "graphite"];

function toActivities(v: unknown): Activity[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((a) =>
    a && typeof a === "object" ? [{ title: str((a as Activity).title), body: str((a as Activity).body) }] : [],
  );
}

/** Fills in a club's known website (club-defaults) when none is saved yet. */
function withDefaultWebsite(slug: string, s: Socials): Socials {
  return s.website.trim() ? s : { ...s, website: defaultWebsites[slug] ?? "" };
}

function toSocials(v: unknown): Socials {
  const o = (v && typeof v === "object" ? v : {}) as Partial<Socials>;
  return { facebook: str(o.facebook), instagram: str(o.instagram), website: str(o.website), youtube: str(o.youtube) };
}

const questionTypes = new Set(["short", "long", "email", "phone", "number", "date", "url", "select", "radio", "checkbox"]);
const coreKeys = new Set(["name", "studentId", "school", "year", "phone", "email", "motivation"]);

export function toQuestions(v: unknown): FormQuestion[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((q) => {
    if (!q || typeof q !== "object") return [];
    const o = q as Record<string, unknown>;
    if (typeof o.id !== "string" || !questionTypes.has(o.type as string)) return [];
    const out: FormQuestion = {
      id: o.id,
      label: str(o.label),
      type: o.type as FormQuestion["type"],
      required: o.required === true,
    };
    if (typeof o.help === "string" && o.help) out.help = o.help;
    if (Array.isArray(o.options)) out.options = strList(o.options);
    if (coreKeys.has(o.core as string)) out.core = o.core as FormQuestion["core"];
    if (o.hidden === true) out.hidden = true;
    return [out];
  });
}

function toAnswers(v: unknown): ApplicationAnswer[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((a) => {
    if (!a || typeof a !== "object") return [];
    const o = a as Record<string, unknown>;
    const value = Array.isArray(o.value) ? strList(o.value) : str(o.value);
    const out: ApplicationAnswer = { qid: str(o.qid), label: str(o.label), value };
    if (coreKeys.has(o.core as string)) out.core = o.core as ApplicationAnswer["core"];
    return [out];
  });
}

/* ---------- Rows -> UI ---------- */

export function toClub(r: ClubRow): Club {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name ?? r.slug,
    category: r.category ?? "",
    school: r.school ?? "",
    members: r.member_count ?? 0,
    founded: r.founded ?? new Date().getFullYear(),
    tags: r.tags ?? [],
    desc: r.description ?? "",
    // only a real uploaded logo of this club ("" / test values would show a broken image)
    logo: isClubLogoPath(r.id, r.profile_picture) ? r.profile_picture : undefined,
    // clubs.is_published: unpublished clubs are "pending" until the super admin publishes them
    status: (r.is_published === false ? "pending" : "active") satisfies ClubStatus,
  };
}

export function toProfile(r: ClubRow): ClubProfile {
  const c = toClub(r);
  const activities = r.activities == null ? activitiesFor(c.category) : toActivities(r.activities);
  return {
    name: c.name,
    category: c.category,
    school: c.school,
    founded: c.founded,
    desc: c.desc,
    vision: r.vision ?? "",
    tags: c.tags,
    logo: c.logo,
    cover: r.cover_path || undefined,
    theme: themes.includes(r.theme as CoverTheme) ? (r.theme as CoverTheme) : "blue",
    requirements: r.requirements ?? [],
    activities,
    socials: withDefaultWebsite(r.slug, toSocials(r.socials)),
  };
}

export function toForm(r: FormRow | null | undefined, clubName: string, schools: string[]): RecruitForm {
  if (!r) return defaultForm(clubName, schools);
  return {
    open: r.open,
    title: r.title,
    intro: r.intro,
    deadline: r.deadline ?? "",
    successMessage: r.success_message,
    questions: toQuestions(r.questions),
  };
}

const appStates: ApplicationState[] = ["pending", "ok", "no", "withdrawn"];

export function toApplication(r: ApplicationRow): Application {
  return {
    id: r.id,
    submittedAt: r.submitted_at,
    name: r.name,
    school: r.school,
    email: r.email ?? "",
    state: appStates.includes(r.state as ApplicationState) ? (r.state as ApplicationState) : "pending",
    note: r.note,
    answers: toAnswers(r.answers),
    memberId: r.member_id ?? undefined,
  };
}

const memberStatuses: MemberStatus[] = ["active", "probation", "leave", "inactive", "left"];

export function toMember(r: RosterRow): Member {
  return {
    id: r.id,
    name: r.name,
    studentId: r.student_id,
    school: r.school,
    year: r.year,
    role: r.role,
    status: memberStatuses.includes(r.status as MemberStatus) ? (r.status as MemberStatus) : "active",
    leaveTerm: r.leave_term,
    note: r.note,
    phone: r.phone,
    email: r.email,
    joinedAt: r.joined_at,
    userId: r.user_id ?? undefined,
  };
}

export function toPost(r: PostRow): Post {
  return {
    id: r.id,
    kind: r.kind === "news" ? "news" : "notice",
    title: r.title,
    body: r.body,
    image: r.image_path || undefined,
    pinned: r.pinned,
    createdAt: r.created_at,
  };
}

export function toEvent(r: EventRow): ClubEvent {
  return {
    id: r.id,
    title: r.title ?? "",
    clubId: r.club_id,
    startsAt: r.starts_at,
    date: fmtDateTime(r.starts_at),
    place: r.location ?? "",
    price: r.price ?? 0,
    seats: r.seats ?? 0,
    taken: r.registered_count ?? 0,
    desc: r.description ?? "",
    cover: r.image_path || undefined,
  };
}

const marks: Mark[] = ["present", "late", "excused", "absent"];

export function toMeetings(rows: MeetingRow[], attendance: AttendanceRow[]): Meeting[] {
  const byMeeting = new Map<string, Record<string, Mark>>();
  for (const a of attendance) {
    if (!marks.includes(a.mark as Mark)) continue;
    const m = byMeeting.get(a.meeting_id) ?? {};
    m[a.roster_id] = a.mark as Mark;
    byMeeting.set(a.meeting_id, m);
  }
  return rows
    .map((r) => ({
      id: r.id,
      title: r.title,
      kind: r.kind,
      date: isoToLocal(r.starts_at),
      place: r.place,
      marks: byMeeting.get(r.id) ?? {},
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function toRegistrations(rows: RegistrationRow[]): Record<string, Registrant[]> {
  const out: Record<string, Registrant[]> = {};
  for (const r of rows) (out[r.event_id] ??= []).push({ id: r.id, name: r.name, phone: r.phone, at: r.created_at });
  return out;
}

export function toSettings(r: SettingsRow | null | undefined): ClubSettings {
  return {
    roles: r?.roles?.length ? r.roles : [...defaultSettings.roles],
    terms: r?.terms?.length ? r.terms : [...defaultSettings.terms],
    meetingKinds: r?.meeting_kinds?.length ? r.meeting_kinds : [...defaultSettings.meetingKinds],
  };
}

export function toReview(r: ReviewRow, userId: string | undefined): Review {
  return {
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    author: r.author_name,
    createdAt: r.created_at,
    mine: !!userId && r.user_id === userId,
  };
}

/** Pinned first, then newest. */
export const sortPosts = (posts: Post[]) =>
  [...posts].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));
