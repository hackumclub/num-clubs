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
import { loadBrowserClient } from "@/lib/supabase/lazy-client";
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
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unsubscribe = () => {};
    // Roles are rechecked when the user comes back to the tab, but at most once a minute (each check is a server round trip).
    let lastCheck = Date.now();

    function refreshAccess() {
      lastCheck = Date.now();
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

    // Listen for sign-in/out (also from other tabs). The client is loaded once the page is idle, so it never delays
    // the first paint or hydration.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
    idle(() => {
      void loadBrowserClient().then((supabase) => {
        if (!active) return;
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
        unsubscribe = () => subscription.unsubscribe();
      });
    });

    // Recheck revoked/changed roles when returning to the app (throttled; signed-out visitors have nothing to check).
    const onFocus = () => {
      if (!store.getState().currentUser || Date.now() - lastCheck < 60_000) return;
      clearTimeout(timer);
      timer = setTimeout(refreshAccess, 0);
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearTimeout(timer);
      unsubscribe();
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
