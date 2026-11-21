"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { LoginRoleT, SignupValuesT } from "@/types/auth";
import { useForm } from "react-hook-form";
import { loginAction } from "@/lib/actions/auth";
import { useSignup } from "@/hooks/auth";

import { useAuthStore } from "@/providers/auth-provider";

const roles: { id: LoginRoleT; label: string }[] = [
  { id: "student", label: "Оюутан" },
  { id: "club_admin", label: "Клубын ерөнхийлөгч" },
];

// Only same-site paths: "/clubs/x/apply" yes, "//evil.com" or "https://…" no.
const safeNext = (next?: string) => (next && /^\/(?![/\\])/.test(next) ? next : undefined);

export default function AuthForm({ mode, confirmationError = false, next: rawNext }: { mode: "in" | "up"; confirmationError?: boolean; next?: string }) {
  const up = mode === "up";
  const next = safeNext(rawNext);
  const signupFlow = useSignup(next);
  const setAuthState = useAuthStore((state) => state.setAuthState);

  const inFlight = useRef(false);
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [role, setRole] = useState<LoginRoleT>("student");

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<SignupValuesT>({
    shouldUnregister: true,
    defaultValues: {
      email: "",
      password: "",
      name: "",
      code: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: SignupValuesT) {
    if (inFlight.current) return;
    clearErrors("root");

    if (up) {
      const result = await signupFlow.signup(values);
      if (result?.success) {
        resetField("password");
        resetField("confirmPassword");
      }
      return;
    }

    inFlight.current = true;
    try {
      const result = await loginAction({ ...values, role });

      if (!result.success) {
        if (result.sessionCleared) setAuthState(null, null);
        setError("root", { message: result.error });
        router.refresh();
        return;
      }

      setAuthState(result.user, result.access);
      router.replace(next ?? "/profile");
      router.refresh();
    } catch {
      setError("root", {
        message: "Холболтын алдаа гарлаа. Дахин оролдоно уу.",
      });
      router.refresh();
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <div className="bg-wash px-5 py-16">
      <h1 className="text-center text-5xl font-bold tracking-[-0.96px]">
        {up ? "Бүртгүүлэх" : "Нэвтрэх"}
      </h1>
      <form
        className="mx-auto mt-8 flex w-full max-w-[480px] flex-col gap-6 rounded-lg bg-white p-6"
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <fieldset>
          <legend className="mb-2 text-sm text-mute">Эрх</legend>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-wash p-1">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={(up ? "student" : role) === r.id}
                disabled={isSubmitting || (up && r.id !== "student")}
                onClick={() => {
                  setRole(r.id);
                  clearErrors("root");
                }}
                className={`rounded-md px-2 py-2 text-sm transition-colors ${(up ? "student" : role) === r.id ? "bg-ink-2 text-white" : "hover:bg-line"}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </fieldset>
        {up && (
          <input
            autoComplete="name"
            maxLength={100}
            {...register("name", { required: up ? "Нэрээ оруулна уу." : false })}
            required
            placeholder="Нэр"
            aria-label="Нэр"
            className="input"
          />
        )}
        <input
          type="email"
          required
          placeholder="И-мэйл"
          aria-label="И-мэйл"
          className="input"
          id="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email", {
            required: "Имэйлээ оруулна уу.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Имэйлийн хэлбэр буруу байна.",
            },
          })}
        />

        {errors.email && (
          <p id="email-error" role="alert">
            {errors.email.message}
          </p>
        )}

        {up && (
          <input
            maxLength={50}
            {...register("code", { required: up ? "Оюутны кодоо оруулна уу." : false })}
            required
            placeholder="Оюутны код"
            aria-label="Оюутны код"
            className="input"
          />
        )}
        <input
          type={show ? "text" : "password"}
          required
          minLength={up ? 8 : undefined}
          placeholder="Нууц үг"
          aria-label="Нууц үг"
          className="input"
          id="password"
          autoComplete={up ? "new-password" : "current-password"}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password", {
            required: "Нууц үгээ оруулна уу.",
          })}
        />
        {errors.password && (
          <p id="password-error" role="alert">
            {errors.password.message}
          </p>
        )}

        {up && (
          <input
            type={show ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            {...register("confirmPassword", {
              required: up ? "Нууц үгээ давтан оруулна уу." : false,
              validate: (value) => !up || value === getValues("password") || "Давтан нууц үг таарахгүй байна.",
            })}
            placeholder="Нууц үг давтах"
            aria-label="Нууц үг давтах"
            className="input"
          />
        )}

        <div className="flex items-center justify-between text-base">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={show}
              onChange={() => setShow(!show)}
              className="size-4 appearance-none rounded bg-white ring-1 ring-line checked:bg-ink-2 checked:ring-ink-2"
            />
            Нууц үг харах
          </label>
          {!up && (
            <button type="button" className="text-mute hover:text-ink">
              Нууц үг сэргээх
            </button>
          )}
        </div>

        {up && <p className="text-sm text-mute">Шинэ бүртгэл оюутны эрхтэй байна. Клубийн эрхийг админ олгоно.</p>}
        {errors.name && <p role="alert">{errors.name.message}</p>}
        {errors.code && <p role="alert">{errors.code.message}</p>}
        {errors.confirmPassword && <p role="alert">{errors.confirmPassword.message}</p>}
        {errors.root && <p role="alert">{errors.root.message}</p>}
        {up && signupFlow.error && <p role="alert">{signupFlow.error}</p>}
        {up && signupFlow.message && <p role="status" className="text-sm text-mute">{signupFlow.message}</p>}
        {confirmationError && <p role="alert">Баталгаажуулах холбоос хүчингүй эсвэл хугацаа дууссан байна. Баталгаажуулсан бол нэвтэрнэ үү. Үгүй бол шинэ баталгаажуулах холбоос авах шаардлагатай.</p>}

        <button className="btn w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (up ? "Бүртгүүлж байна..." : "Нэвтэрч байна...") : up ? "Бүртгүүлэх" : "Нэвтрэх"}
        </button>

        <p className="text-center text-sm text-mute">
          {up ? "Бүртгэлтэй юу? " : "Бүртгэлгүй юу? "}
          <Link
            href={`${up ? "/sign-in" : "/sign-up"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="text-ink underline"
          >
            {up ? "Нэвтрэх" : "Бүртгүүлэх"}
          </Link>
        </p>
      </form>
    </div>
  );
}
