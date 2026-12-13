"use client";
import { useRef, type ElementType } from "react";
import { gsap, useGSAP } from "@/motion/gsap";
import { DUR, EASE, MQ, STAGGER, onScreen } from "@/motion/config";
import { onceInView } from "@/motion/inview";

/** Staggered entrance for a list/grid: children below the fold fade up as they enter. Ones already on screen just show. */
export default function RevealGroup({ as: Tag = "div", className, children }: { as?: ElementType; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP((_ctx, contextSafe) => {
    if (!ref.current || !contextSafe || !window.matchMedia(MQ.motion).matches) return;
    const items = Array.from(ref.current.children).filter((el) => !onScreen(el));
    if (!items.length) return;
    gsap.set(items, { y: 20, opacity: 0 });
    // Items that enter in the same frame are staggered together.
    let batch: Element[] = [];
    let frame = 0;
    const flush = contextSafe(() => {
      frame = 0;
      gsap.to(batch, { y: 0, opacity: 1, duration: DUR.base, ease: EASE.ui, stagger: STAGGER.cards, overwrite: true, clearProps: "transform,opacity" });
      batch = [];
    });
    const offs = items.map((el) => onceInView(el, () => {
      batch.push(el);
      frame ||= requestAnimationFrame(flush);
    }));
    return () => { offs.forEach((off) => off()); cancelAnimationFrame(frame); };
  }, { scope: ref });

  return <Tag ref={ref} className={className}>{children}</Tag>;
}
