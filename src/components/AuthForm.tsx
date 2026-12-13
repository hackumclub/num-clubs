"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { LoginRoleT, SignupValuesT } from "@/types/auth";
import { useForm } from "react-hook-form";
import { loginAction } from "@/lib/actions/auth";
import { useSignup } from "@/hooks/auth";

import { useAuthStore } from "@/providers/auth-provider";
import Split from "@/components/motion/Split";
import { useT } from "@/i18n/client";

const roles: LoginRoleT[] = ["student", "club_admin"];

// Only same-site paths: "/clubs/x/apply" yes, "//evil.com" or "https://…" no.
const safeNext = (next?: string) => (next && /^\/(?![/\\])/.test(next) ? next : undefined);

export default function AuthForm({ mode, confirmationError = false, next: rawNext }: { mode: "in" | "up"; confirmationError?: boolean; next?: string }) {
  const up = mode === "up";
  const t = useT().auth;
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
        message: t.network,
      });
      router.refresh();
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <div className="form-page relative overflow-hidden">
      <div className="mx-auto max-w-[480px] text-center">
        <p className="eyebrow">{up ? t.oneAccount : t.welcomeBack}</p>
        <Split as="h1" mode="lines" hero className="mt-2 font-display text-[clamp(34px,5vw,52px)] font-black leading-none">
          {up ? t.signUp : t.signIn}
        </Split>
      </div>
      <form
        className="form-panel relative mx-auto mt-8 flex w-full max-w-[440px] flex-col gap-4 p-5 sm:p-7"
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <fieldset>
          <legend className="label">{t.role}</legend>
          <div className="seg grid w-full grid-cols-2">
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={(up ? "student" : role) === r}
                disabled={isSubmitting || (up && r !== "student")}
                onClick={() => {
                  setRole(r);
                  clearErrors("root");
                }}
                className="!py-2 disabled:opacity-40"
              >
                {r === "student" ? t.student : t.president}
              </button>
            ))}
          </div>
        </fieldset>
        {up && (
          <input
            autoComplete="name"
            maxLength={100}
            {...register("name", { required: up ? t.nameRequired : false })}
            required
            placeholder={t.name}
            aria-label={t.name}
            className="input"
          />
        )}
        <input
          type="email"
          required
          placeholder={t.email}
          aria-label={t.email}
          className="input"
          id="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email", {
            required: t.emailRequired,
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: t.emailInvalid,
            },
          })}
        />

        {errors.email && (
          <p id="email-error" role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">
            {errors.email.message}
          </p>
        )}

        {up && (
          <input
            maxLength={50}
            {...register("code", { required: up ? t.codeRequired : false })}
            required
            placeholder={t.code}
            aria-label={t.code}
            className="input"
          />
        )}
        <input
          type={show ? "text" : "password"}
          required
          minLength={up ? 8 : undefined}
          placeholder={t.password}
          aria-label={t.password}
          className="input"
          id="password"
          autoComplete={up ? "new-password" : "current-password"}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password", {
            required: t.passwordRequired,
          })}
        />
        {errors.password && (
          <p id="password-error" role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">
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
              required: up ? t.confirmRequired : false,
              validate: (value) => !up || value === getValues("password") || t.mismatch,
            })}
            placeholder={t.confirm}
            aria-label={t.confirm}
            className="input"
          />
        )}

        <div className="flex items-center justify-between gap-3 text-[15px]">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={show}
              onChange={() => setShow(!show)}
              className="size-4 appearance-none rounded bg-white ring-1 ring-line checked:bg-brand checked:ring-brand"
            />
            {t.show}
          </label>
          {!up && (
            <button type="button" className="text-sm font-semibold text-mute hover:text-brand">
              {t.reset}
            </button>
          )}
        </div>

        {up && <p className="text-sm text-mute">{t.newNote}</p>}
        {errors.name && <p role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">{errors.name.message}</p>}
        {errors.code && <p role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">{errors.code.message}</p>}
        {errors.confirmPassword && <p role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">{errors.confirmPassword.message}</p>}
        {errors.root && <p role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">{errors.root.message}</p>}
        {up && signupFlow.error && <p role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">{signupFlow.error}</p>}
        {up && signupFlow.message && <p role="status" className="text-sm text-mute">{signupFlow.message}</p>}
        {confirmationError && <p role="alert" className="text-sm font-semibold text-[#c42b2b] dark:text-[#ff8f8f]">{t.confirmationError}</p>}

        <button className="btn w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (up ? t.signingUp : t.signingIn) : up ? t.signUp : t.signIn}
        </button>

        <p className="text-center text-sm text-mute">
          {up ? t.haveAccount : t.noAccount}{" "}
          <Link
            href={`${up ? "/sign-in" : "/sign-up"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-bold text-brand-dark underline underline-offset-4"
          >
            {up ? t.signIn : t.signUp}
          </Link>
        </p>
      </form>
    </div>
  );
}
