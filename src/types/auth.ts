import type { User } from "@supabase/supabase-js";

export type LoginRoleT = "student" | "club_admin";

export type SystemRoleT = "student" | "super_admin";

export type ClubRoleT = "admin" | "editor" | "viewer";

export type PermissionT =
  | "club.access"
  | "content.read_internal"
  | "content.create"
  | "content.update_draft"
  | "content.publish"
  | "content.delete"
  | "club.update"
  | "forms.manage"
  | "responses.read"
  | "members.manage";

export type ClubAccessT = {
  clubId: string;
  role: ClubRoleT;
  permissions: string[];
};

export type UserAccessT = {
  systemRole: SystemRoleT;
  clubs: ClubAccessT[];
};

export type LoginValuesT = {
  email: string;
  password: string;
};

export type LoginResultT =
  | {
      success: true;
      user: User;
      access: UserAccessT;
    }
  | {
      success: false;
      error: string;
      sessionCleared: boolean;
    };

export type SignupValuesT = LoginValuesT & {
  name: string;
  code: string;
  confirmPassword: string;
};

export type SignupResultT =
  | { success: false; error: string }
  | { success: true; status: "confirmation_required" | "sign_in_required"; message: string }
  | { success: true; status: "signed_in"; user: User; access: UserAccessT };
