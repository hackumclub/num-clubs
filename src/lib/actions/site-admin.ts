"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getUserAccess } from "@/lib/auth/access";
import { activitiesFor } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { firstError, lookupsSchema, newClubSchema, uuid } from "@/lib/validations/club";
import type { ActionResult } from "./club-admin";

/* Super admin only: clubs, who runs them, and the category / school lists. */

const DENIED = "Зөвхөн системийн админ хийнэ.";

async function requireSuperAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  try {
    const access = await getUserAccess(supabase, user.id);
    return access.systemRole === "super_admin" ? { supabase, user } : null;
  } catch {
    return null;
  }
}

function fail(error: { message: string; code?: string }, what: string): ActionResult {
  console.error(`[site-admin] ${what}:`, error.message);
  if (error.code === "23505") return { ok: false, error: "Ийм нэр эсвэл холбоос (slug)-той клуб аль хэдийн байна." };
  return { ok: false, error: "Хадгалж чадсангүй." };
}

export async function createClubAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  const ctx = await requireSuperAdmin();
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = newClubSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const c = parsed.data;
  const { data, error } = await ctx.supabase
    .from("clubs")
    .insert({
      name: c.name,
      slug: c.slug,
      category: c.category,
      school: c.school,
      founded: new Date().getFullYear(),
      description: "",
      profile_picture: "",
      is_published: false,
      activities: activitiesFor(c.category),
    })
    .select("id")
    .single();
  if (error) return fail(error, "create club");
  revalidatePath("/", "layout");
  return { ok: true, data: { id: data.id } };
}

export async function setClubStatusAction(clubId: string, status: string): Promise<ActionResult> {
  const ctx = await requireSuperAdmin();
  if (!ctx) return { ok: false, error: DENIED };
  const s = z.enum(["active", "pending", "hidden"]).safeParse(status);
  if (!uuid.safeParse(clubId).success || !s.success) return { ok: false, error: "Буруу утга." };
  // clubs.is_published: "active" = published, anything else = not published
  const { data, error } = await ctx.supabase.from("clubs").update({ is_published: s.data === "active" }).eq("id", clubId).select("id");
  if (error) return fail(error, "status");
  if (!data.length) return { ok: false, error: DENIED };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteClubAction(clubId: string): Promise<ActionResult> {
  const ctx = await requireSuperAdmin();
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(clubId).success) return { ok: false, error: "Буруу утга." };
  // older tables don't cascade, so the database function clears them first
  const { error } = await ctx.supabase.rpc("admin_delete_club", { p_club: clubId });
  if (error) return fail(error, "delete club");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveLookupsAction(input: unknown): Promise<ActionResult> {
  const ctx = await requireSuperAdmin();
  if (!ctx) return { ok: false, error: DENIED };
  const parsed = lookupsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { error } = await ctx.supabase.rpc("admin_save_lookups", {
    p_categories: [...new Set(parsed.data.categories)],
    p_schools: [...new Set(parsed.data.schools)],
  });
  if (error) return fail(error, "lookups");
  revalidatePath("/", "layout");
  return { ok: true };
}

export type ClubStaff = { userId: string; email: string; name: string; role: "admin" | "editor" | "viewer" };

export async function listClubStaffAction(clubId: string): Promise<ActionResult<ClubStaff[]>> {
  const ctx = await requireSuperAdmin();
  if (!ctx) return { ok: false, error: DENIED };
  if (!uuid.safeParse(clubId).success) return { ok: false, error: "Буруу утга." };
  const { data, error } = await ctx.supabase.rpc("admin_list_club_staff", { p_club: clubId });
  if (error) return fail(error, "list staff");
  return {
    ok: true,
    data: (data as { user_id: string; email: string; full_name: string | null; role: ClubStaff["role"] }[]).map((r) => ({
      userId: r.user_id,
      email: r.email,
      name: r.full_name ?? "",
      role: r.role,
    })),
  };
}

/** Gives an existing account a role in a club (president = admin). */
export async function setClubStaffAction(clubId: string, email: string, role: string): Promise<ActionResult> {
  const ctx = await requireSuperAdmin();
  if (!ctx) return { ok: false, error: DENIED };
  const e = z.string().trim().toLowerCase().email().safeParse(email);
  const r = z.enum(["admin", "editor", "viewer", "none"]).safeParse(role);
  if (!uuid.safeParse(clubId).success || !e.success || !r.success) return { ok: false, error: "Имэйл эсвэл эрх буруу байна." };
  const { error } = await ctx.supabase.rpc("admin_set_club_staff", { p_club: clubId, p_email: e.data, p_role: r.data });
  if (error) {
    if (error.message.includes("user_not_found")) return { ok: false, error: "Ийм имэйлтэй бүртгэл олдсонгүй. Эхлээд сайтад бүртгүүлэх хэрэгтэй." };
    return fail(error, "staff");
  }
  return { ok: true };
}
