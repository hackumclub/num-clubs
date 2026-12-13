"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Thin bar at the top of the window that appears the moment an internal link is clicked and finishes when the new
 * page is on screen. It gives instant feedback while the server renders the next page, without a Suspense loading
 * boundary (which React keeps on screen for at least ~300 ms, delaying fast pages). Transform/opacity only.
 */
export default function NavProgress() {
  const path = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  // The new page is on screen: finish the bar, then hide it.
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    if (state === "loading") setState("done");
  }
  useEffect(() => {
    if (state !== "done") return;
    const id = setTimeout(() => setState("idle"), 250);
    return () => clearTimeout(id);
  }, [state]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      setState("loading");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px]">
      <div
        className={`h-full origin-left bg-brand ${
          state === "loading"
            ? "scale-x-[0.8] opacity-100 transition-transform duration-[2500ms] ease-out"
            : state === "done"
              ? "scale-x-100 opacity-0 transition-[transform,opacity] duration-200"
              : "scale-x-0 opacity-0"
        }`}
      />
    </div>
  );
}
