"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useAuthStore } from "@/providers/auth-provider";
import { useLogout } from "@/hooks/auth";
import { toProfileUser, type User } from "@/lib/auth/profile-user";

export type { Role, User } from "@/lib/auth/profile-user";

const Ctx = createContext<{
  user: User | null;
  ready: boolean;
  signOut: () => Promise<boolean>;
} | null>(null);

// Keep the existing UI contract while using only the Supabase-backed store.
export function AuthProvider({ children }: { children: ReactNode }) {
  const currentUser = useAuthStore((state) => state.currentUser);
  const access = useAuthStore((state) => state.access);
  const ready = useAuthStore((state) => state.ready);
  const signOut = useLogout();
  const user = toProfileUser(currentUser, access);

  return <Ctx.Provider value={{ user, ready, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const context = useContext(Ctx);
  if (!context) throw new Error("useAuth requires AuthProvider");
  return context;
}

export const homeFor = () => "/profile";
