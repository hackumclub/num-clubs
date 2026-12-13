import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth/access";
import { isClubLogoPath } from "@/lib/storage/paths";
import {
  APPLICATION_COLUMNS,
  CLUB_CARD_COLUMNS,
  CLUB_PROFILE_COLUMNS,
  EVENT_COLUMNS,
  FORM_COLUMNS,
  MEETING_COLUMNS,
  POST_COLUMNS,
  ROSTER_COLUMNS,
  sortPosts,
  toApplication,
  toClub,
  toEvent,
  toForm,
  toMeetings,
  toMember,
  toPost,
  toProfile,
  toRegistrations,
  toReview,
  toSettings,
  type ApplicationRow,
  type AttendanceRow,
  type ClubRow,
  type EventRow,
  type FormRow,
  type MeetingRow,
  type PostRow,
  type RegistrationRow,
  type ReviewRow,
  type RosterRow,
  type SettingsRow,
} from "./mappers";
import type {
  ApplicationState,
  Club,
  ClubEvent,
  ClubState,
  EventWithClub,
  Lookups,
  MyApplication,
  PublicClub,
} from "@/types/club";

/*
 * Reads for server components. Every query runs as the signed-in user (or anon), so Row Level
 * Security decides what comes back; nothing here bypasses it.
 */

const fail = (what: string, error: { message: string } | null) => {
  // Surface the real cause in server logs; the page shows the error boundary.
  console.error(`[clubs] ${what}:`, error?.message);
  return new Error(`Өгөгдөл уншиж чадсангүй (${what}).`);
};

const DEFAULT_CATEGORIES = ["Спорт", "Урлаг", "Шинжлэх ухаан"];
const DEFAULT_SCHOOLS = ["БС", "ИТС", "МТЭС", "УТСОУХНУС", "ХЗС", "ШУС"];

export const getLookups = cache(async (): Promise<Lookups> => {
  const supabase = await createClient();
  const [cats, schools] = await Promise.all([
    supabase.from("club_categories").select("name").order("position").order("name"),
    supabase.from("club_schools").select("code").order("position").order("code"),
  ]);
  // The lists only drive filters and dropdowns, so fall back to the defaults instead of failing the page.
  if (cats.error) console.error("[clubs] ангилал:", cats.error.message);
  if (schools.error) console.error("[clubs] сургууль:", schools.error.message);
  return {
    categories: cats.data?.length ? cats.data.map((c) => c.name) : [...DEFAULT_CATEGORIES],
    schools: schools.data?.length ? schools.data.map((s) => s.code) : [...DEFAULT_SCHOOLS],
  };
});

/** Public club directory: published clubs only. */
export const listClubs = cache(async (): Promise<Club[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clubs")
    .select(CLUB_CARD_COLUMNS)
    .eq("is_published", true)
    .order("member_count", { ascending: false })
    .order("name");
  if (error) throw fail("клубууд", error);
  return (data as ClubRow[]).map(toClub);
});

type ClubRef = EventWithClub["club"];

function clubRefs(clubs: Club[]): Map<string, ClubRef> {
  return new Map(clubs.map((c) => [c.id, { id: c.id, slug: c.slug, name: c.name, logo: c.logo }]));
}

function withClub(events: ClubEvent[], refs: Map<string, ClubRef>): EventWithClub[] {
  return events.flatMap((e) => {
    const club = refs.get(e.clubId);
    return club ? [{ ...e, club }] : [];
  });
}

/** Events of visible clubs. `upcoming` keeps only those that haven't started. */
export const listEvents = cache(async (upcoming = false): Promise<EventWithClub[]> => {
  const supabase = await createClient();
  let q = supabase.from("events").select(EVENT_COLUMNS).eq("status", "published").not("starts_at", "is", null).order("starts_at");
  if (upcoming) q = q.gte("starts_at", new Date().toISOString());
  const [{ data, error }, clubs] = await Promise.all([q, listClubs()]);
  if (error) throw fail("арга хэмжээ", error);
  return withClub((data as EventRow[]).map(toEvent), clubRefs(clubs));
});

export const getEvent = cache(async (id: string): Promise<EventWithClub | null> => {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const [{ data, error }, clubs] = await Promise.all([
    supabase.from("events").select(EVENT_COLUMNS).eq("id", id).eq("status", "published").maybeSingle(),
    listClubs(),
  ]);
  if (error) throw fail("арга хэмжээ", error);
  if (!data) return null;
  return withClub([toEvent(data as EventRow)], clubRefs(clubs))[0] ?? null;
});

/** The published club row for a slug (first step of getPublicClub; shared per request). */
const getClubRow = cache(async (slug: string): Promise<ClubRow | null> => {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("clubs")
    .select(CLUB_PROFILE_COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw fail("клуб", error);
  return (row as ClubRow | null) ?? null;
});

/** Just the id of a published club, as soon as it is known (lets per-user lookups start before the rest loads). */
export const getClubId = async (slug: string) => (await getClubRow(slug))?.id ?? null;

export const getPublicClub = cache(async (slug: string): Promise<PublicClub | null> => {
  const club = await getClubRow(slug);
  if (!club) return null;
  const supabase = await createClient();

  const [{ user }, form, posts, events, reviews, lookups] = await Promise.all([
    getAuthUser(),
    supabase.from("recruit_forms").select(FORM_COLUMNS).eq("club_id", club.id).maybeSingle(),
    supabase.from("club_posts").select(POST_COLUMNS).eq("club_id", club.id).order("created_at", { ascending: false }).limit(20),
    supabase.from("events").select(EVENT_COLUMNS).eq("club_id", club.id).eq("status", "published").not("starts_at", "is", null).order("starts_at"),
    supabase
      .from("club_reviews")
      .select("id, user_id, rating, title, body, author_name, created_at")
      .eq("club_id", club.id)
      .order("created_at", { ascending: false })
      .limit(30),
    getLookups(),
  ]);
  for (const [what, r] of [["анкет", form], ["мэдээ", posts], ["арга хэмжээ", events], ["сэтгэгдэл", reviews]] as const) {
    if (r.error) throw fail(what, r.error);
  }

  const profile = toProfile(club);
  return {
    id: club.id,
    slug: club.slug,
    status: toClub(club).status,
    profile,
    members: club.member_count ?? 0,
    form: toForm(form.data as FormRow | null, profile.name, lookups.schools),
    posts: sortPosts((posts.data as PostRow[]).map(toPost)),
    events: (events.data as EventRow[]).map(toEvent),
    reviews: (reviews.data as ReviewRow[]).map((r) => toReview(r, user?.id)),
  };
});

/** Everything the club dashboard edits. Tables the user may not read simply come back empty. */
export async function getAdminClubState(clubId: string): Promise<ClubState> {
  const supabase = await createClient();
  const [club, form, apps, roster, settings, meetings, attendance, posts, events, regs, lookups] = await Promise.all([
    supabase.from("clubs").select(CLUB_PROFILE_COLUMNS).eq("id", clubId).single(),
    supabase.from("recruit_forms").select(FORM_COLUMNS).eq("club_id", clubId).maybeSingle(),
    supabase.from("club_applications").select(APPLICATION_COLUMNS).eq("club_id", clubId).order("submitted_at", { ascending: false }),
    supabase.from("club_roster").select(ROSTER_COLUMNS).eq("club_id", clubId).order("created_at"),
    supabase.from("club_settings").select("roles, terms, meeting_kinds").eq("club_id", clubId).maybeSingle(),
    supabase.from("club_meetings").select(MEETING_COLUMNS).eq("club_id", clubId),
    supabase.from("club_attendance").select("meeting_id, roster_id, mark").eq("club_id", clubId),
    supabase.from("club_posts").select(POST_COLUMNS).eq("club_id", clubId).order("created_at", { ascending: false }),
    supabase.from("events").select(EVENT_COLUMNS).eq("club_id", clubId).not("starts_at", "is", null).order("starts_at"),
    supabase.from("event_registrations").select("id, event_id, name, phone, created_at").eq("club_id", clubId).order("created_at"),
    getLookups(),
  ]);
  const checks = { club, form, apps, roster, settings, meetings, attendance, posts, events, regs };
  for (const [what, r] of Object.entries(checks)) if (r.error) throw fail(what, r.error);

  const profile = toProfile(club.data as ClubRow);
  return {
    profile,
    status: toClub(club.data as ClubRow).status,
    form: toForm(form.data as FormRow | null, profile.name, lookups.schools),
    applications: (apps.data as ApplicationRow[]).map(toApplication),
    members: (roster.data as RosterRow[]).map(toMember),
    settings: toSettings(settings.data as SettingsRow | null),
    meetings: toMeetings(meetings.data as MeetingRow[], attendance.data as AttendanceRow[]),
    posts: (posts.data as PostRow[]).map(toPost),
    events: (events.data as EventRow[]).map(toEvent),
    registrations: toRegistrations(regs.data as RegistrationRow[]),
  };
}

/** Clubs shown in the dashboard club switcher. Super admins see every club. */
export async function getClubsByIds(ids: string[] | "all"): Promise<Club[]> {
  const supabase = await createClient();
  let q = supabase.from("clubs").select(CLUB_CARD_COLUMNS).order("name");
  if (ids !== "all") {
    if (!ids.length) return [];
    q = q.in("id", ids);
  }
  const { data, error } = await q;
  if (error) throw fail("клубууд", error);
  return (data as ClubRow[]).map(toClub);
}

/* ---------- The signed-in student ---------- */

export async function getMyApplications(): Promise<MyApplication[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_club_applications");
  if (error) throw fail("миний хүсэлтүүд", error);
  return (data as { id: string; club_id: string; club_slug: string; club_name: string; club_logo: string | null; state: string; submitted_at: string }[]).map((r) => ({
    id: r.id,
    clubId: r.club_id,
    clubSlug: r.club_slug,
    clubName: r.club_name,
    clubLogo: isClubLogoPath(r.club_id, r.club_logo) ? r.club_logo : undefined,
    state: r.state as ApplicationState,
    submittedAt: r.submitted_at,
  }));
}

export async function getMyClubs(): Promise<(Club & { memberStatus: string; memberRole: string })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_club_memberships");
  if (error) throw fail("миний клубууд", error);
  const rows = data as { club_id: string; status: string; role: string }[];
  if (!rows.length) return [];
  const clubs = await getClubsByIds(rows.map((r) => r.club_id));
  return clubs.flatMap((c) => {
    const r = rows.find((x) => x.club_id === c.id);
    return r ? [{ ...c, memberStatus: r.status, memberRole: r.role }] : [];
  });
}

export async function getMyRegistrations(): Promise<EventWithClub[]> {
  const { supabase, user } = await getAuthUser();
  if (!user) return [];
  // Both at once: the event list doesn't depend on which events the user registered for.
  const [{ data, error }, events] = await Promise.all([
    supabase.from("event_registrations").select("event_id").eq("user_id", user.id),
    listEvents(),
  ]);
  if (error) throw fail("миний бүртгэл", error);
  const ids = new Set(data.map((r) => r.event_id as string));
  return events.filter((e) => ids.has(e.id));
}

/** Has the signed-in user registered for this event? */
export async function isRegistered(eventId: string): Promise<boolean> {
  if (!isUuid(eventId)) return false;
  const { supabase, user } = await getAuthUser();
  if (!user) return false;
  const { count } = await supabase
    .from("event_registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId)
    .eq("user_id", user.id);
  return (count ?? 0) > 0;
}

/** The user's latest application to a club, if any (pending/ok/no). */
export async function getMyApplicationFor(clubId: string): Promise<MyApplication | null> {
  const mine = await getMyApplications();
  return mine.find((a) => a.clubId === clubId && a.state !== "withdrawn") ?? null;
}

/* ---------- Helpers ---------- */

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** For the home page hero card: the next event that hasn't started yet. */
export async function getNextEvent(): Promise<EventWithClub | null> {
  return (await listEvents(true))[0] ?? null;
}

