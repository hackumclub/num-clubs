"use client";
import { useRef, type ElementType } from "react";
import { gsap, useGSAP } from "@/motion/gsap";
import { DUR, EASE, MQ, onScreen } from "@/motion/config";
import { onceInView } from "@/motion/inview";

type Mode = "lines" | "words" | "fade" | "scrub";

/** "Join the [Hackum] community" → text with <mark class="kw">Hackum</mark> (highlighted + underline sweep). */
export function rich(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") && part.endsWith("]") ? <mark key={i} className="kw">{part.slice(1, -1)}</mark> : part);
}

/**
 * Heading / paragraph with a light reveal: one short fade-and-rise of the whole element when it scrolls into view.
 * Text already on screen at load is simply shown. `mode` is kept for compatibility; every mode uses the same reveal.
 * The keyword underline sweeps in once the text is in.
 */
export default function Split({ as: Tag = "p", hero = false, className, children, id }: {
  as?: ElementType; mode?: Mode; hero?: boolean; className?: string; children: string; id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP((_ctx, contextSafe) => {
    const el = ref.current;
    if (!el || !contextSafe) return;
    const mark = () => { el.dataset.in = "1"; };
    if (hero || onScreen(el) || !window.matchMedia(MQ.motion).matches) return mark();
    gsap.set(el, { y: 16, opacity: 0 });
    return onceInView(el, contextSafe(() => {
      gsap.to(el, { y: 0, opacity: 1, duration: DUR.base, ease: EASE.text, clearProps: "transform,opacity", onComplete: mark });
    }));
  }, { scope: ref, dependencies: [children, hero] });

  return <Tag ref={ref} id={id} className={className}>{rich(children)}</Tag>;
}
