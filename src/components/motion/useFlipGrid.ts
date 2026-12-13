"use client";
import { useLayoutEffect, useRef, type DependencyList } from "react";
import { gsap } from "@/motion/gsap";
import { Flip } from "@/motion/flip";
import { DUR, EASE, MQ } from "@/motion/config";

/**
 * Flip re-layout for a filtered grid. Call `capture()` right before a filter-chip change that re-filters (not on
 * every keystroke: measuring the whole grid per key made typing lag); after the next render the cards glide to their new places, new ones fade in and removed ones fade out.
 */
export function useFlipGrid(deps: DependencyList, selector = "[data-flip]") {
  const grid = useRef<HTMLDivElement>(null);
  const state = useRef<Flip.FlipState | null>(null);

  const capture = () => {
    if (grid.current && window.matchMedia(MQ.motion).matches) state.current = Flip.getState(grid.current.querySelectorAll(selector));
  };

  useLayoutEffect(() => {
    const s = state.current;
    if (!s) return;
    state.current = null;
    Flip.from(s, {
      duration: DUR.base, ease: EASE.ui, absoluteOnLeave: true, nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: DUR.base, ease: EASE.ui, stagger: 0.04 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, y: -12, duration: DUR.fast }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { grid, capture };
}
