import "server-only";

import { cache } from "react";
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
  // All three in one round trip. The role → permission table is tiny, so it is read whole and filtered below
  // instead of waiting for the memberships to know which roles to ask for.
  const [roleResult, membershipsResult, permissionsResult] = await Promise.all([
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle(),

    supabase.from("club_members").select("club_id, role").eq("user_id", userId),

    supabase.from("club_role_permissions").select("role, permission_key"),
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

  const roles = new Set(memberships.map((membership) => membership.role));

  if (permissionsResult.error) {
    throw new Error("PERMISSION_QUERY_FAILED");
  }

  const rolePermissions = z
    .array(rolePermissionSchema)
    .parse(permissionsResult.data ?? [])
    .filter((item) => roles.has(item.role));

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
/**
 * The signed-in user for this request, asked of Supabase once. React's cache() shares the answer between the root
 * layout, the page and the data helpers rendered for the same request (each used to ask again, one after another).
 * Outside a server render (server actions) cache() simply calls through.
 */
export const getAuthUser = cache(async () => {
  const supabase = await authClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return { supabase, user: error ? null : user };
});

/** One server Supabase client per request, so the session is read (and, if needed, refreshed) by a single client. */
const authClient = cache(() => createClient());

/**
 * The user id written in the session cookie, read locally (no network). NOT trusted on its own: it only lets the
 * role lookup start while Supabase verifies the user; readAuthState keeps that lookup only if the verified id matches.
 */
async function claimedUserId(): Promise<string | null> {
  const { data } = await (await authClient()).auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;
  try {
    const sub = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString()).sub;
    return typeof sub === "string" ? sub : null;
  } catch {
    return null;
  }
}

/** Identity + database roles, once per request (the root layout and /profile both read it). */
export const readAuthState = cache(async () => {
  const supabase = await authClient();
  // Start the role lookup in parallel with verifying the user (it used to wait for it). Queries run with the user's
  // own token, so Row Level Security still applies; the result is used only if the verified id is the same.
  const claimed = await claimedUserId();
  const early = claimed
    ? getUserAccess(supabase, claimed).then((access) => ({ access }), () => ({ access: null }))
    : null;

  const { user } = await getAuthUser();
  if (!user) return { user: null, access: null };
  if (early && claimed === user.id) return { user, ...(await early) };
  try {
    const access = await getUserAccess(supabase, user.id);
    return { user, access };
  } catch {
    // Preserve the authenticated identity but never render privileged UI on failure.
    return { user, access: null };
  }
});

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
  const { supabase, user } = await getAuthUser();
  return user ? { supabase, user } : null;
}
