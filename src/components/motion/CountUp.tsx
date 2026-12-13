"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/motion/gsap";
import { MQ } from "@/motion/config";
import { onceInView } from "@/motion/inview";

/** Counts a number up from 0 the first time it scrolls into view. Reduced motion: final value. */
export default function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP((_ctx, contextSafe) => {
    const el = ref.current;
    if (!el || !contextSafe || !window.matchMedia(MQ.motion).matches) return;
    const n = { v: 0 };
    el.textContent = "0";
    const off = onceInView(el, contextSafe(() => {
      gsap.to(n, { v: value, duration: 0.8, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString("en-US"); } });
    }));
    return () => { off(); el.textContent = value.toLocaleString("en-US"); };
  }, { scope: ref, dependencies: [value] });

  return <span ref={ref} className={className}>{value.toLocaleString("en-US")}</span>;
}
