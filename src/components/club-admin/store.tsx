"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createStore, type StoreApi } from "zustand/vanilla";
import { reloadClubStateAction, type ActionResult } from "@/lib/actions/club-admin";
import type { ClubState, Lookups } from "@/types/club";

/*
 * Client copy of one club for the dashboard. Edits show at once (optimistic) and are written to
 * Supabase through server actions. Typing is debounced per field group (`autosave`); clicks are sent
 * immediately (`mutate`). A failed write shows an error and reloads the club from the database.
 */

type AdminState = {
  clubId: string;
  slug: string;
  perms: string[];
  lookups: Lookups;
  state: ClubState;
  /** writes in flight */
  pending: number;
  /** debounced writes waiting to be sent */
  queued: number;
  error: string | null;
  savedAt: number | null;
};

type Recipe = (s: ClubState) => ClubState;
type Call = () => Promise<ActionResult<unknown>>;

export type AdminApi = {
  store: StoreApi<AdminState>;
  /** Apply a change locally now and send `call` to the server right away. */
  mutate: (recipe: Recipe | null, call: Call) => Promise<ActionResult<unknown>>;
  /** Apply a change locally now and send it after a pause in typing. `call` gets the latest state. */
  autosave: (key: string, recipe: Recipe | null, call: (s: ClubState) => Promise<ActionResult<unknown>>, delay?: number) => void;
  /** Send every waiting autosave now. */
  flush: () => void;
  /** Send the autosaves that failed again (with the latest local data). */
  retry: () => void;
  /** Reload the club from the database (after a change the server shapes, like approving). */
  reload: () => void;
  clearError: () => void;
};

type Init = Pick<AdminState, "clubId" | "slug" | "perms" | "lookups" | "state">;

function createAdminApi(init: Init): AdminApi {
  const store = createStore<AdminState>()(() => ({ ...init, pending: 0, queued: 0, error: null, savedAt: null }));
  const timers = new Map<string, { timer: ReturnType<typeof setTimeout>; run: () => void }>();
  // Autosaves that failed: kept (not reloaded over) so typed text isn't lost; "retry" sends them again.
  const failed = new Map<string, (s: ClubState) => Promise<ActionResult<unknown>>>();
  let resyncWanted = false;

  const set = (recipe: Recipe) => store.setState((s) => ({ state: recipe(s.state) }));

  async function resyncIfIdle() {
    const s = store.getState();
    if (!resyncWanted || s.pending > 0 || s.queued > 0) return;
    resyncWanted = false;
    const res = await reloadClubStateAction(s.clubId).catch(() => null);
    if (res?.ok && res.data) store.setState({ state: res.data });
  }

  async function exec(call: Call, autosaveKey?: string) {
    store.setState((s) => ({ pending: s.pending + 1 }));
    let res: ActionResult<unknown>;
    try {
      res = await call();
    } catch {
      res = { ok: false, error: "Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу." };
    }
    store.setState((s) => ({
      pending: s.pending - 1,
      ...(res.ok ? { savedAt: Date.now() } : { error: res.error }),
    }));
    // A failed click-action leaves the screen out of step with the database: reload it.
    // A failed autosave keeps the local text instead (see `failed`).
    if (!res.ok && !autosaveKey) resyncWanted = true;
    void resyncIfIdle();
    return res;
  }

  const api: AdminApi = {
    store,
    mutate(recipe, call) {
      if (recipe) set(recipe);
      return exec(call);
    },
    autosave(key, recipe, call, delay = 700) {
      if (recipe) set(recipe);
      const prev = timers.get(key);
      if (prev) clearTimeout(prev.timer);
      else store.setState((s) => ({ queued: s.queued + 1 }));
      const run = () => {
        timers.delete(key);
        store.setState((s) => ({ queued: s.queued - 1 }));
        void exec(() => call(store.getState().state), key).then((res) => {
          if (res.ok) failed.delete(key);
          else failed.set(key, call);
        });
      };
      timers.set(key, { timer: setTimeout(run, delay), run });
    },
    flush() {
      for (const { timer, run } of [...timers.values()]) {
        clearTimeout(timer);
        run();
      }
    },
    reload() {
      resyncWanted = true;
      void resyncIfIdle();
    },
    retry() {
      store.setState({ error: null });
      for (const [key, call] of [...failed.entries()]) api.autosave(key, null, call, 0);
    },
    clearError: () => store.setState({ error: null }),
  };
  return api;
}

const Ctx = createContext<AdminApi | null>(null);

export function ClubAdminProvider({ clubId, slug, perms, lookups, initial, children }: {
  clubId: string; slug: string; perms: string[]; lookups: Lookups; initial: ClubState; children: ReactNode;
}) {
  // The server sends `initial` once; later server renders must not overwrite unsaved local edits.
  const [api] = useState(() => createAdminApi({ clubId, slug, perms, lookups, state: initial }));

  // Leaving the page: send waiting edits, and warn while anything is still on its way.
  useEffect(() => {
    const onHide = () => api.flush();
    const onUnload = (e: BeforeUnloadEvent) => {
      const s = api.store.getState();
      if (s.pending > 0 || s.queued > 0) {
        api.flush();
        e.preventDefault();
      }
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      api.flush();
    };
  }, [api]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAdminApi(): AdminApi {
  const api = useContext(Ctx);
  if (!api) throw new Error("useAdminApi must be used inside ClubAdminProvider");
  return api;
}

export function useAdmin<T>(selector: (s: AdminState) => T): T {
  return useStore(useAdminApi().store, selector);
}

/** The club being edited, plus helpers. */
export function useClub() {
  const api = useAdminApi();
  const state = useStore(api.store, (s) => s.state);
  const clubId = useStore(api.store, (s) => s.clubId);
  const slug = useStore(api.store, (s) => s.slug);
  const perms = useStore(api.store, (s) => s.perms);
  const lookups = useStore(api.store, (s) => s.lookups);
  const can = (perm: string) => perms.includes("*") || perms.includes(perm);
  return { s: state, clubId, slug, lookups, can, mutate: api.mutate, autosave: api.autosave };
}

/** "Saving…" / "Saved" / error, for panel headers. */
export function SaveStatus() {
  const pending = useAdmin((s) => s.pending + s.queued);
  const error = useAdmin((s) => s.error);
  if (pending) return <span className="text-xs text-mute">Хадгалж байна…</span>;
  if (error) return <span className="text-xs text-[#d64545]">Хадгалагдаагүй</span>;
  return <span className="text-xs text-mute">✓ Өөрчлөлт автоматаар хадгалагдана</span>;
}
