"use client";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

export type Role = "client" | "club-admin" | "admin";
export type User = { name: string; role: Role };

const Ctx = createContext<{ user: User | null; ready: boolean; signIn: (u: User) => void; signOut: () => void }>({
  user: null,
  ready: false,
  signIn: () => {},
  signOut: () => {},
});

// The signed-in user lives in localStorage; read it through useSyncExternalStore so
// the server render and first client render agree, and other tabs stay in sync.
const KEY = "club-user";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}
const getRaw = () => localStorage.getItem(KEY);
const getServerRaw = () => null;

const noopSubscribe = () => () => {};

function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getRaw, getServerRaw);
  // false during the server render and hydration, true once running in the browser.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const user = useMemo(() => parseUser(raw), [raw]);

  const signIn = (u: User) => {
    localStorage.setItem(KEY, JSON.stringify(u));
    notify();
  };
  const signOut = () => {
    localStorage.removeItem(KEY);
    notify();
  };
  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

export const homeFor = (r: Role) => (r === "admin" ? "/admin" : r === "club-admin" ? "/club-admin" : "/profile");
