"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getUserAccess, readAuthState } from "@/lib/auth/access";
import type { LoginResultT, UserAccessT } from "@/types/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  role: z.enum(["student", "club_admin"]),
});

export async function loginAction(input: unknown): Promise<LoginResultT> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: "Имэйл, нууц үг болон нэвтрэх хэсгээ шалгана уу.",
      sessionCleared: false,
    };
  }

  const { email, password, role } = parsed.data;
  const supabase = await createClient();

  // 1. Нэвтрэх мэдээллийг Supabase-аар шалгах
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      success: false,
      error: "Нэвтэрч чадсангүй. Имэйл болон нууц үгээ шалгана уу.",
      sessionCleared: false,
    };
  }

  // Нууц үг зөв боловч role/permission шалгалт амжилтгүй
  // бол шинээр нээсэн session-ийг хаана.
  async function rejectLogin(message: string): Promise<LoginResultT> {
    let sessionCleared = false;

    try {
      const { error: signOutError } = await supabase.auth.signOut({
        scope: "local",
      });

      sessionCleared = !signOutError;
    } catch {
      sessionCleared = false;
    }

    revalidatePath("/", "layout");

    return {
      success: false,

      error: sessionCleared
        ? message
        : "Эрхийг баталгаажуулж чадсангүй. Session хаахад алдаа гарсан тул гарах үйлдэл хийгээд дахин оролдоно уу.",

      sessionCleared,
    };
  }

  // 2. Бодит role, permission-ийг database-аас авах
  let access: UserAccessT;

  try {
    access = await getUserAccess(supabase, data.user.id);
  } catch {
    return rejectLogin(
      "Таны эрхийн мэдээллийг шалгаж чадсангүй. Админтай холбогдоно уу.",
    );
  }

  // 3. Клубын админ tab-ын нэмэлт шалгалт
  if (role === "club_admin") {
    const canAccessClub =
      access.systemRole === "super_admin" ||
      access.clubs.some((club) => club.permissions.includes("club.access"));

    if (!canAccessClub) {
      return rejectLogin(
        "Танд клуб удирдах эрх байхгүй. Оюутан хэсгээр нэвтэрнэ үү.",
      );
    }
  }

  revalidatePath("/", "layout");

  return {
    success: true,
    user: data.user,
    access,
  };
}

export async function getAuthStateAction() {
  return readAuthState();
}
