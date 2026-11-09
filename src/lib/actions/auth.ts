"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { signupSchema } from "@/lib/validations/signup";
import { getAuthSiteUrl } from "@/lib/auth/site-url";

import { createClient } from "@/lib/supabase/server";
import { getUserAccess, readAuthState } from "@/lib/auth/access";
import type { LoginResultT, UserAccessT, SignupResultT } from "@/types/auth";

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

export async function signupAction(input: unknown): Promise<SignupResultT> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Мэдээллээ шалгана уу." };
  }

  let siteUrl: string;
  try {
    siteUrl = getAuthSiteUrl((await headers()).get("origin"));
  } catch {
    return { success: false, error: "Бүртгэлийн холбоосын тохиргоо дутуу байна. Админтай холбогдоно уу." };
  }

  const { name, code, email, password } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm`,
      // Profile information only. Authorization never reads this metadata.
      data: { full_name: name, student_code: code },
    },
  });

  if (error) {
    const messages: Record<string, string> = {
      weak_password: "Нууц үг шаардлага хангахгүй байна. Илүү хүчтэй нууц үг сонгоно уу.",
      over_email_send_rate_limit: "Имэйл илгээх хязгаарт хүрлээ. Түр хүлээгээд дахин оролдоно уу.",
      over_request_rate_limit: "Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.",
      signup_disabled: "Шинэ бүртгэл одоогоор хаалттай байна.",
      email_address_invalid: "Зөв имэйл хаяг оруулна уу.",
      email_address_not_authorized: "Энэ имэйлд захиа илгээх боломжгүй байна. Админтай холбогдоно уу.",
      user_already_exists: "Энэ мэдээллээр бүртгүүлэх боломжгүй байна. Нэвтрэх хэсгээр оролдоно уу.",
    };
    return { success: false, error: messages[error.code ?? ""] ?? "Бүртгүүлж чадсангүй. Түр хүлээгээд дахин оролдоно уу." };
  }

  // Supabase may return an obfuscated user for duplicate emails. Do not claim
  // a new account exists or expose the user/session until a real session exists.
  if (!data.session) {
    return {
      success: true,
      status: "confirmation_required",
      message: "Баталгаажуулах захиа ирсэн бол холбоосыг нээгээрэй. Inbox болон Spam хавтсаа шалгана уу. Өмнө бүртгэлтэй бол нэвтрэх хэсгийг ашиглана уу.",
    };
  }

  if (!data.user) return { success: false, error: "Бүртгэлийн төлөвийг шалгаж чадсангүй. Нэвтрэх хэсгээр оролдоно уу." };
  revalidatePath("/", "layout");
  try {
    const access = await getUserAccess(supabase, data.user.id);
    return { success: true, status: "signed_in", user: data.user, access };
  } catch {
    return {
      success: true,
      status: "sign_in_required",
      message: "Бүртгэл үүслээ. Эрхийн мэдээллийг ачаалж чадсангүй. Түр хүлээгээд нэвтрэх хэсгээр оролдоно уу.",
    };
  }
}
