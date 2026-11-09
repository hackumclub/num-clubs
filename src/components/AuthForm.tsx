"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { LoginRoleT, LoginValuesT } from "@/types/auth";
import { useForm } from "react-hook-form";
import { loginAction } from "@/lib/actions/auth";

import { useAuthStore } from "@/providers/auth-provider";

const roles: { id: LoginRoleT; label: string }[] = [
  { id: "student", label: "Оюутан" },
  { id: "club_admin", label: "Клубын ерөнхийлөгч" },
];

export default function AuthForm({ mode }: { mode: "in" | "up" }) {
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
    formState: { errors, isSubmitting },
  } = useForm<LoginValuesT>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginValuesT) {
    if (inFlight.current) return;
    clearErrors("root");

    if (mode === "up") {
      setError("root", {
        message:
          "Энэ хувилбар зөвхөн нэвтрэлтийг холбоно. Бүртгүүлэх үйлдлийг тусад нь тохируулна уу.",
      });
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
      router.replace("/profile");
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

  const up = mode === "up";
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
          <legend className="mb-2 text-sm text-mute">Эрх (демо)</legend>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-wash p-1">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={role === r.id}
                disabled={isSubmitting}
                onClick={() => {
                  setRole(r.id);
                  clearErrors("root");
                }}
                className={`rounded-md px-2 py-2 text-sm transition-colors ${role === r.id ? "bg-ink-2 text-white" : "hover:bg-line"}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </fieldset>
        {up && (
          <input
            name="name"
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
            name="code"
            required
            placeholder="Оюутны код"
            aria-label="Оюутны код"
            className="input"
          />
        )}
        <input
          type={show ? "text" : "password"}
          required
          minLength={up ? 6 : undefined}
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
            minLength={6}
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

        {errors.root && <p role="alert">{errors.root.message}</p>}

        <button className="btn w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Нэвтэрч байна..." : up ? "Бүртгүүлэх" : "Нэвтрэх"}
        </button>

        <p className="text-center text-sm text-mute">
          {up ? "Бүртгэлтэй юу? " : "Бүртгэлгүй юу? "}
          <Link
            href={up ? "/sign-in" : "/sign-up"}
            className="text-ink underline"
          >
            {up ? "Нэвтрэх" : "Бүртгүүлэх"}
          </Link>
        </p>
      </form>
    </div>
  );
}
