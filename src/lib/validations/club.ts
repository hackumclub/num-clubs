import { z } from "zod";
import { FORM_LIMITS } from "@/lib/club-defaults";

/* Input checks for every club server action. The database repeats the important ones. */

const text = (max: number) => z.string().trim().max(max);
const line = (max: number) => z.string().max(max);

export const uuid = z.string().uuid();
const localDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
const url = z.union([z.literal(""), z.string().trim().max(300).regex(/^(https?:\/\/)?[^\s<>"']+\.[^\s<>"']+$/i)]);

export const profileSchema = z.object({
  name: text(120).min(1, "Клубын нэр хоосон байна."),
  category: text(60),
  school: text(60),
  founded: z.number().int().min(1900).max(2100),
  desc: text(2000),
  vision: text(2000),
  tags: z.array(text(40).min(1)).max(15),
  cover: z.string().max(200).optional(),
  theme: z.enum(["blue", "violet", "emerald", "sunset", "graphite"]),
  requirements: z.array(line(200)).max(20),
  activities: z.array(z.object({ title: line(80), body: line(400) })).max(20),
  socials: z.object({ facebook: url, instagram: url, website: url, youtube: url }),
});

export const settingsSchema = z.object({
  roles: z.array(text(60).min(1)).min(1).max(40),
  terms: z.array(text(60).min(1)).max(40),
  meetingKinds: z.array(text(60).min(1)).min(1).max(40),
});

const questionSchema = z.object({
  id: z.string().regex(/^[\w-]{1,60}$/),
  label: line(FORM_LIMITS.label),
  type: z.enum(["short", "long", "email", "phone", "number", "date", "url", "select", "radio", "checkbox"]),
  required: z.boolean(),
  help: line(FORM_LIMITS.help).optional(),
  options: z.array(line(FORM_LIMITS.option)).max(FORM_LIMITS.options).optional(),
  core: z.enum(["name", "studentId", "school", "year", "phone", "email", "motivation"]).optional(),
  hidden: z.boolean().optional(),
});

export const formSchema = z
  .object({
    open: z.boolean(),
    title: text(200),
    intro: text(2000),
    deadline: z.union([z.literal(""), localDate]),
    successMessage: text(500),
    questions: z.array(questionSchema).min(1).max(FORM_LIMITS.questions),
  })
  .superRefine((f, ctx) => {
    const ids = new Set<string>();
    for (const q of f.questions) {
      if (ids.has(q.id)) ctx.addIssue({ code: "custom", message: "Асуултын id давхардсан." });
      ids.add(q.id);
    }
    const name = f.questions.find((q) => q.core === "name");
    if (!name || name.hidden) ctx.addIssue({ code: "custom", message: "«Овог нэр» асуулт заавал байх ёстой." });
    // Blank labels / choice questions without options are allowed while editing; the public form
    // and submit_club_application skip them.
  });

export const memberStatus = z.enum(["active", "probation", "leave", "inactive", "left"]);

export const memberSchema = z.object({
  id: uuid,
  name: text(120).min(1, "Нэр хоосон байна."),
  studentId: text(40),
  school: text(60),
  year: text(40),
  role: text(60),
  status: memberStatus,
  leaveTerm: text(60),
  note: text(1000),
  phone: text(30),
  email: z.union([z.literal(""), z.string().trim().max(200).email()]),
  joinedAt: localDate,
});

export const memberPatchSchema = memberSchema.omit({ id: true }).partial();

export const meetingSchema = z.object({
  id: uuid,
  title: text(160).min(1),
  kind: text(60),
  date: localDateTime,
  place: text(160),
});

export const markSchema = z.enum(["present", "late", "excused", "absent"]);

export const postSchema = z.object({
  id: uuid,
  kind: z.enum(["news", "notice"]),
  title: text(200).min(1, "Гарчиг хоосон байна."),
  body: text(10000).min(1, "Агуулга хоосон байна."),
  image: z.string().max(200).optional(),
  pinned: z.boolean(),
});

export const eventSchema = z.object({
  id: uuid,
  title: text(200).min(1, "Нэр хоосон байна."),
  date: localDateTime,
  place: text(200).min(1, "Байршил хоосон байна."),
  price: z.number().int().min(0).max(100_000_000),
  seats: z.number().int().min(1).max(100_000),
  desc: text(5000),
  cover: z.string().max(200).optional(),
});

export const answerSchema = z.record(
  z.string().max(60),
  z.union([z.string().max(FORM_LIMITS.answer), z.array(z.string().max(FORM_LIMITS.option)).max(FORM_LIMITS.options)]),
);

export const registerSchema = z.object({
  name: text(120).min(1, "Нэрээ бичнэ үү."),
  phone: z.string().trim().regex(/^[0-9]{8}$/, "8 оронтой утасны дугаар оруулна уу."),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: text(120).min(1, "Гарчиг бичнэ үү."),
  body: text(2000).min(1, "Сэтгэгдлээ бичнэ үү."),
});

export const newClubSchema = z.object({
  name: text(120).min(1, "Нэр хоосон байна."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Холбоос зөвхөн латин жижиг үсэг, тоо, зураас байна.")
    .max(60),
  category: text(60).min(1),
  school: text(60).min(1),
});

export const lookupsSchema = z.object({
  categories: z.array(text(60).min(1)).min(1).max(50),
  schools: z.array(text(60).min(1)).min(1).max(50),
});

/** First readable message of a failed parse. */
export const firstError = (e: z.ZodError) => e.issues[0]?.message || "Оруулсан мэдээлэл буруу байна.";
