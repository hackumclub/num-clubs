"use client";

import type { PermissionT, UserAccessT } from "@/types/auth";

export function usePermissions(access: UserAccessT) {
  const isSuperAdmin = access.systemRole === "super_admin";

  function can(clubId: string, permission: PermissionT): boolean {
    if (isSuperAdmin) return true;

    return access.clubs.some(
      (club) => club.clubId === clubId && club.permissions.includes(permission),
    );
  }

  const manageableClubs = access.clubs.filter((club) =>
    club.permissions.includes("club.access"),
  );

  return {
    isSuperAdmin,
    manageableClubs,
    can,
  };
}
