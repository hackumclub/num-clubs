import type { User } from "@supabase/supabase-js";
import { createStore } from "zustand/vanilla";
import type { UserAccessT } from "@/types/auth";

export type AuthStore = {
  currentUser: User | null;
  access: UserAccessT | null;
  ready: boolean;
  revision: number;
  setCurrentUser: (user: User | null) => void;
  setAuthState: (user: User | null, access: UserAccessT | null) => void;
};

export function createAuthStore(
  initialUser: User | null,
  initialAccess: UserAccessT | null = null,
) {
  return createStore<AuthStore>()((set) => ({
    currentUser: initialUser,
    access: initialUser ? initialAccess : null,
    ready: true,
    revision: 0,
    setCurrentUser: (user) => set((state) => {
      const sameUser = Boolean(user && user.id === state.currentUser?.id);
      return {
        currentUser: user,
        access: sameUser ? state.access : null,
        ready: !user || (sameUser && state.access !== null),
        revision: state.revision + 1,
      };
    }),
    setAuthState: (user, access) => set((state) => ({
      currentUser: user,
      access: user ? access : null,
      ready: true,
      revision: state.revision + 1,
    })),
  }));
}

export type AuthStoreApi = ReturnType<typeof createAuthStore>;
