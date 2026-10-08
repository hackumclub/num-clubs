"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type Role = "client" | "club-admin" | "admin";
export type User = { name: string; role: Role };

const Ctx = createContext<{ user: User | null; ready: boolean; signIn: (u: User) => void; signOut: () => void }>({
  user: null,
  ready: false,
  signIn: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const raw = localStorage.getItem("club-user");
    if (raw) setUser(JSON.parse(raw));
    setReady(true);
  }, []);
  const signIn = (u: User) => {
    localStorage.setItem("club-user", JSON.stringify(u));
    setUser(u);
  };
  const signOut = () => {
    localStorage.removeItem("club-user");
    setUser(null);
  };
  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

export const homeFor = (r: Role) => (r === "admin" ? "/admin" : r === "club-admin" ? "/club-admin" : "/profile");
