"use client"

import { useRef } from "react"
import { gsap, useGSAP } from "@/motion/gsap"
import { DUR, EASE, MQ, onScreen } from "@/motion/config"
import { onceInView } from "@/motion/inview"

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** Delay in milliseconds before the reveal starts once it scrolls into view (capped so nothing waits long). */
  delay?: number
}

/** Fades its content up the first time it scrolls into view. Content already on screen at load is shown immediately. */
export default function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current
      if (!el || !contextSafe || onScreen(el) || !window.matchMedia(MQ.motion).matches) return
      gsap.set(el, { y: 20, opacity: 0 })
      return onceInView(el, contextSafe(() => {
        gsap.to(el, { y: 0, opacity: 1, duration: DUR.base, ease: EASE.ui, delay: Math.min(delay, 150) / 1000, clearProps: "transform,opacity" })
      }))
    },
    { scope: ref, dependencies: [delay] },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
