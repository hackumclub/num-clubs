"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { loadBrowserClient } from "@/lib/supabase/lazy-client";
import { loginAction, signupAction } from "@/lib/actions/auth";
import { useAuthStore } from "@/providers/auth-provider";
import type { LoginRoleT, LoginValuesT, SignupValuesT } from "@/types/auth";

export function useLogin(role: LoginRoleT) {
  const router = useRouter();

  const setAuthState = useAuthStore((state) => state.setAuthState);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlight = useRef(false);

  async function login(values: LoginValuesT) {
    if (inFlight.current) return;

    inFlight.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const result = await loginAction({
        email: values.email,
        password: values.password,
        role,
      });

      if (!result.success) {
        if (result.sessionCleared) {
          setAuthState(null, null);
        }

        setError(result.error);
        router.refresh();

        return result;
      }

      setAuthState(result.user, result.access);

      // Бүх хэрэглэгч нэг profile хуудас руу орно.
      router.replace("/profile");
      router.refresh();

      return result;
    } catch {
      setError("Холболтын алдаа гарлаа. Дахин оролдоно уу.");

      router.refresh();
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  }

  function clearError() {
    setError(null);
  }

  return {
    login,
    isLoading,
    error,
    clearError,
  };
}

export function useLogout() {
  const router = useRouter();
  const setAuthState = useAuthStore((state) => state.setAuthState);
  const inFlight = useRef(false);

  return async function signOut(): Promise<boolean> {
    if (inFlight.current) return false;
    inFlight.current = true;
    try {
      const { error } = await (await loadBrowserClient()).auth.signOut({ scope: "local" });
      if (error) throw error;
      setAuthState(null, null);
      router.refresh();
      return true;
    } catch {
      console.error(
        "Supabase sign-out failed; session was not marked as cleared.",
      );
      return false;
    } finally {
      inFlight.current = false;
    }
  };
}

export function useSignup(next?: string) {
  const router = useRouter();
  const setAuthState = useAuthStore((state) => state.setAuthState);
  const inFlight = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function signup(values: SignupValuesT) {
    if (inFlight.current) return;
    inFlight.current = true;
    setIsLoading(true);
    setError(null);
    setMessage(null);
    try {
      const result = await signupAction({ ...values, role: "student" });
      if (!result.success) {
        setError(result.error);
      } else if (result.status === "signed_in") {
        setAuthState(result.user, result.access);
        router.replace(next ?? "/profile");
        router.refresh();
      } else {
        setMessage(result.message);
        if (result.status === "sign_in_required") router.refresh();
      }
      return result;
    } catch {
      setError("Холболтын алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  }

  return { signup, isLoading, error, message };
}
