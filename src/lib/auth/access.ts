import "server-only";

import { z } from "zod";
import { redirect, notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { PermissionT, UserAccessT } from "@/types/auth";

type ServerSupabase = Awaited<ReturnType<typeof createClient>>;

const systemRoleSchema = z.enum(["student", "super_admin"]);

const membershipSchema = z.object({
  club_id: z.string().uuid(),
  role: z.enum(["admin", "editor", "viewer"]),
});

const rolePermissionSchema = z.object({
  role: z.enum(["admin", "editor", "viewer"]),
  permission_key: z.string(),
});

// Серверийн баталгаажсан user ID-аар дуудна.
export async function getUserAccess(
  supabase: ServerSupabase,
  userId: string,
): Promise<UserAccessT> {
  const [roleResult, membershipsResult] = await Promise.all([
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle(),

    supabase.from("club_members").select("club_id, role").eq("user_id", userId),
  ]);

  if (roleResult.error || membershipsResult.error) {
    throw new Error("ACCESS_QUERY_FAILED");
  }

  // New Auth accounts have baseline student access until an explicit role is assigned.
  // A failed query is handled above; a malformed existing role still fails validation.
  const systemRole = roleResult.data
    ? systemRoleSchema.parse(roleResult.data.role)
    : "student";

  const memberships = z
    .array(membershipSchema)
    .parse(membershipsResult.data ?? []);

  if (memberships.length === 0) {
    return {
      systemRole,
      clubs: [],
    };
  }

  const roles = [...new Set(memberships.map((membership) => membership.role))];

  const { data, error } = await supabase
    .from("club_role_permissions")
    .select("role, permission_key")
    .in("role", roles);

  if (error) {
    throw new Error("PERMISSION_QUERY_FAILED");
  }

  const rolePermissions = z.array(rolePermissionSchema).parse(data ?? []);

  return {
    systemRole,

    clubs: memberships.map((membership) => ({
      clubId: membership.club_id,
      role: membership.role,

      permissions: rolePermissions
        .filter((item) => item.role === membership.role)
        .map((item) => item.permission_key),
    })),
  };
}

// Profile болон бусад серверийн кодоос ашиглана.
export async function requireAuthContext() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/sign-in");
  }

  const access = await getUserAccess(supabase, user.id);

  return {
    supabase,
    user,
    access,
  };
}

// Контент өөрчлөх action бүрд ашиглана.
export async function requireClubPermission(
  clubId: string,
  permission: PermissionT,
) {
  if (!z.string().uuid().safeParse(clubId).success) {
    notFound();
  }

  const context = await requireAuthContext();

  const clubAccess = context.access.clubs.find(
    (club) => club.clubId === clubId,
  );

  const allowed =
    context.access.systemRole === "super_admin" ||
    Boolean(clubAccess?.permissions.includes(permission));

  if (!allowed) {
    notFound();
  }

  return {
    ...context,
    clubAccess,
  };
}

// Read the authenticated identity and database roles without trusting browser state.
export async function readAuthState() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { user: null, access: null };
  try {
    const access = await getUserAccess(supabase, user.id);
    return { user, access };
  } catch {
    // Preserve the authenticated identity but never render privileged UI on failure.
    return { user, access: null };
  }
}

/** Every permission key the user has in a club ("*" stands for all, for super admins). */
export function clubPermissions(access: UserAccessT | null, clubId: string): string[] {
  if (!access) return [];
  if (access.systemRole === "super_admin") return ["*"];
  return access.clubs.find((club) => club.clubId === clubId)?.permissions ?? [];
}

export type ActionContext = Awaited<ReturnType<typeof requireAuthContext>>;

/**
 * Like requireClubPermission, but for server actions: returns null instead of redirecting or
 * throwing notFound, so the action can answer with a normal error message.
 */
export async function checkClubPermission(
  clubId: string,
  permission: PermissionT,
): Promise<ActionContext | null> {
  if (!z.string().uuid().safeParse(clubId).success) return null;
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  let access: UserAccessT;
  try {
    access = await getUserAccess(supabase, user.id);
  } catch {
    return null;
  }
  const perms = clubPermissions(access, clubId);
  if (!perms.includes("*") && !perms.includes(permission)) return null;
  return { supabase, user, access };
}

/** Signed-in user for actions that only need an account (apply, register, review). */
export async function getSignedInUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { supabase, user };
}
