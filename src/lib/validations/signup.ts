import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Нэрээ оруулна уу.").max(100, "Нэр хэт урт байна."),
  code: z.string().trim().min(1, "Оюутны кодоо оруулна уу.").max(50, "Оюутны код хэт урт байна."),
  email: z.string().trim().email("Зөв имэйл оруулна уу.").max(254),
  password: z.string().min(8, "Нууц үг хамгийн багадаа 8 тэмдэгт байна.").max(128),
  confirmPassword: z.string(),
  // Public signup can never grant a club or system administrator role.
  role: z.literal("student").default("student"),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Давтан нууц үг таарахгүй байна.",
});
