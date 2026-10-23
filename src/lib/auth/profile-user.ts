import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { UserAccessT } from "@/types/auth";

export type Role = "client" | "club-admin" | "admin";
export type User = { name: string; role: Role };

// Compatibility with the existing profile UI. Authorization never uses metadata.
export function toProfileUser(
  user: SupabaseUser | null,
  access: UserAccessT | null,
): User | null {
  if (!user || !access) return null;
  const names: unknown[] = [user.user_metadata?.full_name, user.user_metadata?.name];
  const name = names.find((value): value is string =>
    typeof value === "string" && value.trim().length > 0,
  );
  const role: Role = access.systemRole === "super_admin"
    ? "admin"
    : access.clubs.some((club) => club.permissions.includes("club.access"))
      ? "club-admin"
      : "client";
  return { name: name?.trim() || user.email?.split("@")[0] || "Хэрэглэгч", role };
}
