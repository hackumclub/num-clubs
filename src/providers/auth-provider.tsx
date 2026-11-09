"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { useStore } from "zustand";
import {
  createAuthStore,
  type AuthStore,
  type AuthStoreApi,
} from "@/stores/auth.store";
import { createClient } from "@/lib/supabase/client";
import { getAuthStateAction } from "@/lib/actions/auth";
import type { UserAccessT } from "@/types/auth";

const AuthStoreContext = createContext<AuthStoreApi | null>(null);

type AuthProviderProps = {
  children: ReactNode;
  initialUser: User | null;
  initialAccess: UserAccessT | null;
};

export function AuthProvider({
  children,
  initialUser,
  initialAccess,
}: AuthProviderProps) {
  const [store] = useState(() => createAuthStore(initialUser, initialAccess));

  useEffect(() => {
    store.getState().setAuthState(initialUser, initialAccess);
  }, [initialUser, initialAccess, store]);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function refreshAccess() {
      const revision = store.getState().revision;
      void getAuthStateAction()
        .then((snapshot) => {
          // An old request must not restore a user after logout or account switching.
          if (active && store.getState().revision === revision) {
            store.getState().setAuthState(snapshot.user, snapshot.access);
          }
        })
        .catch(() => {
          if (active && store.getState().revision === revision) {
            store.getState().setAuthState(store.getState().currentUser, null);
          }
        });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      clearTimeout(timer);
      if (!session) {
        store.getState().setAuthState(null, null);
        return;
      }
      store.getState().setCurrentUser(session.user);
      // Run outside the synchronous Supabase auth callback.
      timer = setTimeout(refreshAccess, 0);
    });

    // Recheck revoked/changed roles when returning to the app.
    const onFocus = () => {
      clearTimeout(timer);
      timer = setTimeout(refreshAccess, 0);
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
      window.removeEventListener("focus", onFocus);
    };
  }, [store]);

  return (
    <AuthStoreContext.Provider value={store}>
      {children}
    </AuthStoreContext.Provider>
  );
}

export function useAuthStore<T>(selector: (state: AuthStore) => T): T {
  const store = useContext(AuthStoreContext);
  if (!store)
    throw new Error("useAuthStore нь AuthProvider дотор ашиглагдах ёстой.");
  return useStore(store, selector);
}
