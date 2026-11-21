"use server";

import { getSignedInUser } from "@/lib/auth/access";
import { answerSchema, firstError, registerSchema, reviewSchema, uuid } from "@/lib/validations/club";
import type { ActionResult } from "./club-admin";

/*
 * Actions any signed-in student can take. The database functions they call (submit_club_application,
 * register_for_event, ...) do the real checks: form open, deadline, required answers, seats left.
 */

const SIGN_IN = "Эхлээд нэвтэрнэ үү.";

// Postgres errors raised by our functions carry a short code; map them to readable text.
const messages: Record<string, string> = {
  form_closed: "Элсэлт хаалттай байна.",
  deadline_passed: "Анкет хүлээн авах хугацаа дууссан.",
  already_applied: "Та энэ клубт анкет илгээсэн байна. Хариуг профайлаасаа харна уу.",
  already_member: "Та энэ клубын гишүүн байна.",
  missing_answer: "Заавал бөглөх асуултад хариулна уу.",
  invalid_answer: "Зарим хариулт буруу байна. Шалгаад дахин илгээнэ үү.",
  club_inactive: "Энэ клуб одоогоор гишүүн авахгүй байна.",
  event_full: "Суудал дүүрсэн байна.",
  event_started: "Арга хэмжээ эхэлсэн тул бүртгэл хаагдсан.",
  already_registered: "Та энэ арга хэмжээнд бүртгүүлсэн байна.",
  not_member: "Зөвхөн клубын гишүүд сэтгэгдэл үлдээнэ.",
  not_found: "Олдсонгүй.",
  too_many: "Өнөөдөр хэт олон анкет илгээсэн байна. Маргааш дахин оролдоно уу.",
};

function dbError(error: { message: string }, fallback = "Илгээж чадсангүй. Дахин оролдоно уу."): ActionResult {
  const code = Object.keys(messages).find((k) => error.message.includes(k));
  if (!code) console.error("[club-public]", error.message);
  return { ok: false, error: code ? messages[code] : fallback };
}

export async function submitApplicationAction(clubId: string, answers: unknown): Promise<ActionResult> {
  const ctx = await getSignedInUser();
  if (!ctx) return { ok: false, error: SIGN_IN };
  const parsed = answerSchema.safeParse(answers);
  if (!uuid.safeParse(clubId).success || !parsed.success) return { ok: false, error: messages.invalid_answer };
  const { error } = await ctx.supabase.rpc("submit_club_application", { p_club: clubId, p_answers: parsed.data });
  return error ? dbError(error) : { ok: true };
}

export async function withdrawApplicationAction(applicationId: string): Promise<ActionResult> {
  const ctx = await getSignedInUser();
  if (!ctx) return { ok: false, error: SIGN_IN };
  if (!uuid.safeParse(applicationId).success) return { ok: false, error: messages.not_found };
  const { error } = await ctx.supabase.rpc("withdraw_club_application", { p_application: applicationId });
  return error ? dbError(error, "Буцааж чадсангүй.") : { ok: true };
}

export async function registerEventAction(eventId: string, input: unknown): Promise<ActionResult> {
  const ctx = await getSignedInUser();
  if (!ctx) return { ok: false, error: SIGN_IN };
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (!uuid.safeParse(eventId).success) return { ok: false, error: messages.not_found };
  const { error } = await ctx.supabase.rpc("register_for_event", {
    p_event: eventId,
    p_name: parsed.data.name,
    p_phone: parsed.data.phone,
  });
  return error ? dbError(error, "Бүртгэж чадсангүй. Дахин оролдоно уу.") : { ok: true };
}

export async function cancelRegistrationAction(eventId: string): Promise<ActionResult> {
  const ctx = await getSignedInUser();
  if (!ctx) return { ok: false, error: SIGN_IN };
  if (!uuid.safeParse(eventId).success) return { ok: false, error: messages.not_found };
  const { data, error } = await ctx.supabase
    .from("event_registrations")
    .delete()
    .eq("event_id", eventId)
    .eq("user_id", ctx.user.id)
    .select("id");
  if (error) return dbError(error, "Цуцалж чадсангүй.");
  return data.length ? { ok: true } : { ok: false, error: messages.not_found };
}

export async function saveReviewAction(clubId: string, input: unknown): Promise<ActionResult> {
  const ctx = await getSignedInUser();
  if (!ctx) return { ok: false, error: SIGN_IN };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  if (!uuid.safeParse(clubId).success) return { ok: false, error: messages.not_found };
  const { error } = await ctx.supabase.rpc("save_club_review", {
    p_club: clubId,
    p_rating: parsed.data.rating,
    p_title: parsed.data.title,
    p_body: parsed.data.body,
  });
  return error ? dbError(error, "Хадгалж чадсангүй.") : { ok: true };
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const ctx = await getSignedInUser();
  if (!ctx) return { ok: false, error: SIGN_IN };
  if (!uuid.safeParse(reviewId).success) return { ok: false, error: messages.not_found };
  const { data, error } = await ctx.supabase.from("club_reviews").delete().eq("id", reviewId).select("id");
  if (error) return dbError(error, "Устгаж чадсангүй.");
  return data.length ? { ok: true } : { ok: false, error: messages.not_found };
}
