"use server";

import { z } from "zod";
import { checkClubPermission } from "@/lib/auth/access";
import { getAdminClubState, getLookups } from "@/lib/clubs/queries";
import { localToIso } from "@/lib/dates";
import { CLUB_MEDIA_BUCKET, isClubImagePath, type ClubImageKind } from "@/lib/storage/paths";
import {
  eventSchema,
  firstError,
  formSchema,
  markSchema,
  meetingSchema,
  memberPatchSchema,
  memberSchema,
  postSchema,
  profileSchema,
  settingsSchema,
  uuid,
} from "@/lib/validations/club";
import type { PermissionT } from "@/types/auth";
import type { ClubState } from "@/types/club";

/*
 * Every write from the club dashboard. Each action re-checks the permission on the server and then
 * writes as the signed-in user, so Row Level Security checks it a second time in the database.
 */

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const DENIED = "Энэ үйлдлийг хийх эрх танд алга. Дахин нэвтэрч үзнэ үү.";
const FAILED = "Хадгалж чадсангүй. Дахин оролдоно уу.";

async function guard(clubId: string, permission: PermissionT) {
  return checkClubPermission(clubId, permission);
}

type Db = NonNullable<Awaited<ReturnType<typeof guard>>>["supabase"];

// A write that RLS silently filters returns 0 rows; .select() makes that visible.
function done(res: { error: { message: string } | null; data?: unknown[] | null }, what: string): ActionResult {
  if (res.error) {
    console.error(`[club-admin] ${what}:`, res.error.message);
    return { ok: false, error: FAILED };
  }
  if (res.data && !res.data.length) return { ok: false, error: DENIED };
  return { ok: true };
}

async function removeFile(db: Db, clubId: string, kind: ClubImageKind, path: string | null | undefined) {
  if (isClubImagePath(clubId, kind, path)) await db.storage.from(CLUB_MEDIA_BUCKET).remove([path]);
}

/** Full fresh copy of the club, used to resync the dashboard after a failed save. */
export async function reloadClubStateAction(clubId: string): Promise<ActionResult<ClubState>> {
  if (!(await guard(clubId, "club.access"))) return { ok: false, error: DENIED };
  try {
    return { ok: true, data: await getAdminClubState(clubId) };
  } catch {
    return { ok: false, error: "Өгөгдлийг дахин уншиж чадсангүй." };
  }
}

/* ---------- Club page ---------- */

export async function saveProfileAction(clubId: string, input: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "club.update");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const p = parsed.data;

  const [lookups, { data: before }] = await Promise.all([
    getLookups(),
    ctx.supabase.from("clubs").select("cover_path, category, school").eq("id", clubId).maybeSingle(),
  ]);
  // Empty, a listed value, or the value the club already has (it may have been removed from the list since).
  const okValue = (v: string, list: string[], current: string | null | undefined) => !v || list.includes(v) || v === current;
  if (!okValue(p.category, lookups.categories, before?.category)) return { ok: false, error: "Ангилал буруу байна." };
  if (!okValue(p.school, lookups.schools, before?.school)) return { ok: false, error: "Сургууль буруу байна." };
  const cover = p.cover && isClubImagePath(clubId, "cover", p.cover) ? p.cover : null;
  if (p.cover && !cover) return { ok: false, error: "Зургийн зам буруу байна." };

  const res = await ctx.supabase
    .from("clubs")
    .update({
      name: p.name,
      category: p.category || null,
      school: p.school || null,
      founded: p.founded,
      description: p.desc,
      vision: p.vision,
      tags: [...new Set(p.tags)],
      cover_path: cover,
      theme: p.theme,
      requirements: p.requirements,
      activities: p.activities,
      socials: p.socials,
    })
    .eq("id", clubId)
    .select("id");
  const result = done(res, "profile");
  if (result.ok && before?.cover_path && before.cover_path !== cover) await removeFile(ctx.supabase, clubId, "cover", before.cover_path);
  return result;
}

/* ---------- Roles, leave terms, meeting kinds ---------- */

export async function saveSettingsAction(clubId: string, input: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const s = parsed.data;
  const res = await ctx.supabase
    .from("club_settings")
    .upsert({ club_id: clubId, roles: [...new Set(s.roles)], terms: [...new Set(s.terms)], meeting_kinds: [...new Set(s.meetingKinds)] })
    .select("club_id");
  return done(res, "settings");
}

/** Renames a role everywhere: the role list (`settings`, already renamed) and every member who has it. */
export async function renameRoleAction(clubId: string, from: string, to: string, settings: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const target = z.string().trim().min(1).max(60).safeParse(to);
  if (!target.success) return { ok: false, error: "Үүргийн нэр буруу байна." };
  const saved = await saveSettingsAction(clubId, settings);
  if (!saved.ok) return saved;
  const res = await ctx.supabase.from("club_roster").update({ role: target.data }).eq("club_id", clubId).eq("role", from);
  return res.error ? done(res, "rename role") : { ok: true };
}

/** Deletes a role (`settings` already without it); members who had it get `fallback`. */
export async function removeRoleAction(clubId: string, role: string, fallback: string, settings: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const saved = await saveSettingsAction(clubId, settings);
  if (!saved.ok) return saved;
  const res = await ctx.supabase.from("club_roster").update({ role: fallback.slice(0, 60) }).eq("club_id", clubId).eq("role", role);
  return res.error ? done(res, "remove role") : { ok: true };
}

/* ---------- Recruitment form ---------- */

export async function saveFormAction(clubId: string, input: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "forms.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = formSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const f = parsed.data;
  const res = await ctx.supabase
    .from("recruit_forms")
    .upsert({
      club_id: clubId,
      open: f.open,
      title: f.title,
      intro: f.intro,
      deadline: f.deadline || null,
      success_message: f.successMessage,
      // the name question can't be hidden or optional
      questions: f.questions.map((q) => (q.core === "name" ? { ...q, required: true, hidden: false } : q)),
    })
    .select("club_id");
  return done(res, "form");
}

/* ---------- Applications ---------- */

export async function setApplicationNoteAction(clubId: string, appId: string, note: string): Promise<ActionResult> {
  const ctx = await guard(clubId, "responses.read");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(appId).success) return { ok: false, error: FAILED };
  const res = await ctx.supabase
    .from("club_applications")
    .update({ note: String(note).slice(0, 4000) })
    .eq("id", appId)
    .eq("club_id", clubId)
    .select("id");
  return done(res, "note");
}

/** Accepts an application and adds the applicant to the roster (as a member on probation). */
export async function approveApplicationAction(clubId: string, appId: string, memberId: string): Promise<ActionResult<{ memberId: string }>> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(appId).success || !uuid.safeParse(memberId).success) return { ok: false, error: FAILED };
  const { data, error } = await ctx.supabase.rpc("approve_club_application", { p_application: appId, p_member: memberId });
  if (error) {
    console.error("[club-admin] approve:", error.message);
    return { ok: false, error: error.message.includes("not_found") ? "Хүсэлт олдсонгүй." : FAILED };
  }
  // A returning member keeps their old roster row, so the id can differ from the one we sent.
  return { ok: true, data: { memberId: String(data ?? memberId) } };
}

/** Rejects, or puts back to pending. Leaving "ok" removes the member the approval created. */
export async function setApplicationStateAction(clubId: string, appId: string, state: "pending" | "no"): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(appId).success || !["pending", "no"].includes(state)) return { ok: false, error: FAILED };
  const { error } = await ctx.supabase.rpc("set_club_application_state", { p_application: appId, p_state: state });
  if (error) {
    console.error("[club-admin] application state:", error.message);
    return { ok: false, error: FAILED };
  }
  return { ok: true };
}

export async function deleteApplicationAction(clubId: string, appId: string): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(appId).success) return { ok: false, error: FAILED };
  const res = await ctx.supabase.from("club_applications").delete().eq("id", appId).eq("club_id", clubId).select("id");
  return done(res, "delete application");
}

/* ---------- Roster ---------- */

const rosterRow = (m: z.infer<typeof memberSchema>) => ({
  name: m.name,
  student_id: m.studentId,
  school: m.school,
  year: m.year,
  role: m.role,
  status: m.status,
  leave_term: m.status === "leave" ? m.leaveTerm : "",
  note: m.note,
  phone: m.phone,
  email: m.email,
  joined_at: m.joinedAt,
});

export async function addMemberAction(clubId: string, input: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const res = await ctx.supabase
    .from("club_roster")
    .insert({ id: parsed.data.id, club_id: clubId, ...rosterRow(parsed.data) })
    .select("id");
  return done(res, "add member");
}

export async function saveMemberAction(clubId: string, input: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const res = await ctx.supabase
    .from("club_roster")
    .update(rosterRow(parsed.data))
    .eq("id", parsed.data.id)
    .eq("club_id", clubId)
    .select("id");
  return done(res, "save member");
}

/** Same change (status and/or role) for many members. */
export async function updateMembersAction(clubId: string, ids: string[], input: unknown): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const list = z.array(uuid).min(1).max(2000).safeParse(ids);
  const patch = memberPatchSchema.pick({ status: true, role: true, leaveTerm: true }).safeParse(input);
  if (!list.success || !patch.success) return { ok: false, error: FAILED };
  const row: Record<string, string> = {};
  if (patch.data.role !== undefined) row.role = patch.data.role;
  if (patch.data.status !== undefined) {
    row.status = patch.data.status;
    if (patch.data.status !== "leave") row.leave_term = "";
  }
  if (patch.data.leaveTerm !== undefined) row.leave_term = patch.data.leaveTerm;
  if (!Object.keys(row).length) return { ok: true };
  const res = await ctx.supabase.from("club_roster").update(row).eq("club_id", clubId).in("id", list.data).select("id");
  return done(res, "update members");
}

export async function removeMembersAction(clubId: string, ids: string[]): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const list = z.array(uuid).min(1).max(2000).safeParse(ids);
  if (!list.success) return { ok: false, error: FAILED };
  const res = await ctx.supabase.from("club_roster").delete().eq("club_id", clubId).in("id", list.data).select("id");
  return done(res, "remove members");
}

/* ---------- Meetings and attendance ---------- */

export async function saveMeetingAction(clubId: string, input: unknown, create = false): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = meetingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const m = parsed.data;
  const row = { title: m.title, kind: m.kind, starts_at: localToIso(m.date), place: m.place };
  const res = create
    ? await ctx.supabase.from("club_meetings").insert({ id: m.id, club_id: clubId, ...row }).select("id")
    : await ctx.supabase.from("club_meetings").update(row).eq("id", m.id).eq("club_id", clubId).select("id");
  return done(res, "meeting");
}

export async function deleteMeetingAction(clubId: string, meetingId: string): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(meetingId).success) return { ok: false, error: FAILED };
  const res = await ctx.supabase.from("club_meetings").delete().eq("id", meetingId).eq("club_id", clubId).select("id");
  return done(res, "delete meeting");
}

/** Sets (or, with null, clears) attendance marks for one meeting. */
export async function setMarksAction(clubId: string, meetingId: string, marks: Record<string, string | null>): Promise<ActionResult> {
  const ctx = await guard(clubId, "members.manage");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = z.record(uuid, markSchema.nullable()).safeParse(marks);
  if (!uuid.safeParse(meetingId).success || !parsed.success) return { ok: false, error: FAILED };
  const entries = Object.entries(parsed.data);
  if (entries.length > 2000) return { ok: false, error: FAILED };

  const set = entries.filter(([, v]) => v).map(([roster_id, mark]) => ({ meeting_id: meetingId, roster_id, club_id: clubId, mark }));
  const clear = entries.filter(([, v]) => !v).map(([id]) => id);
  if (set.length) {
    const res = await ctx.supabase.from("club_attendance").upsert(set, { onConflict: "meeting_id,roster_id" }).select("roster_id");
    const r = done(res, "marks");
    if (!r.ok) return r;
  }
  if (clear.length) {
    const res = await ctx.supabase.from("club_attendance").delete().eq("meeting_id", meetingId).in("roster_id", clear);
    if (res.error) return done(res, "clear marks");
  }
  return { ok: true };
}

/* ---------- Posts ---------- */

export async function savePostAction(clubId: string, input: unknown, create = false): Promise<ActionResult> {
  const ctx = await guard(clubId, "content.publish");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const p = parsed.data;
  const image = p.image && isClubImagePath(clubId, "post", p.image) ? p.image : null;
  if (p.image && !image) return { ok: false, error: "Зургийн зам буруу байна." };
  const row = { kind: p.kind, title: p.title, body: p.body, image_path: image, pinned: p.pinned };

  if (create) {
    const res = await ctx.supabase.from("club_posts").insert({ id: p.id, club_id: clubId, ...row }).select("id");
    return done(res, "create post");
  }
  const { data: before } = await ctx.supabase.from("club_posts").select("image_path").eq("id", p.id).eq("club_id", clubId).maybeSingle();
  const res = await ctx.supabase.from("club_posts").update(row).eq("id", p.id).eq("club_id", clubId).select("id");
  const result = done(res, "update post");
  if (result.ok && before?.image_path && before.image_path !== image) await removeFile(ctx.supabase, clubId, "post", before.image_path);
  return result;
}

export async function deletePostAction(clubId: string, postId: string): Promise<ActionResult> {
  const ctx = await guard(clubId, "content.delete");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(postId).success) return { ok: false, error: FAILED };
  const res = await ctx.supabase.from("club_posts").delete().eq("id", postId).eq("club_id", clubId).select("image_path");
  const result = done(res, "delete post");
  if (result.ok) await removeFile(ctx.supabase, clubId, "post", (res.data?.[0] as { image_path: string | null })?.image_path);
  return result;
}

/* ---------- Events ---------- */

export async function saveEventAction(clubId: string, input: unknown, create = false): Promise<ActionResult> {
  const ctx = await guard(clubId, "content.publish");
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const e = parsed.data;
  const image = e.cover && isClubImagePath(clubId, "event", e.cover) ? e.cover : null;
  if (e.cover && !image) return { ok: false, error: "Зургийн зам буруу байна." };
  const row = {
    title: e.title,
    starts_at: localToIso(e.date),
    location: e.place,
    // events.status: only "published" events are public (there are no drafts in the dashboard yet)
    status: "published",
    price: e.price,
    seats: e.seats,
    description: e.desc,
    image_path: image,
  };

  if (create) {
    const res = await ctx.supabase.from("events").insert({ id: e.id, club_id: clubId, ...row }).select("id");
    return done(res, "create event");
  }
  const { data: before } = await ctx.supabase.from("events").select("image_path").eq("id", e.id).eq("club_id", clubId).maybeSingle();
  const res = await ctx.supabase.from("events").update(row).eq("id", e.id).eq("club_id", clubId).select("id");
  const result = done(res, "update event");
  if (result.ok && before?.image_path && before.image_path !== image) await removeFile(ctx.supabase, clubId, "event", before.image_path);
  return result;
}

export async function deleteEventAction(clubId: string, eventId: string): Promise<ActionResult> {
  const ctx = await guard(clubId, "content.delete");
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(eventId).success) return { ok: false, error: FAILED };
  const res = await ctx.supabase.from("events").delete().eq("id", eventId).eq("club_id", clubId).select("image_path");
  const result = done(res, "delete event");
  if (result.ok) await removeFile(ctx.supabase, clubId, "event", (res.data?.[0] as { image_path: string | null })?.image_path);
  return result;
}
