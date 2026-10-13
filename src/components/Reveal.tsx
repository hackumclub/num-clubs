"use client"

import { useRef } from "react"
import { gsap, useGSAP } from "@/motion/gsap"
import { DUR, EASE, MQ, REVEAL_START } from "@/motion/config"

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** Delay in milliseconds before the reveal starts once it scrolls into view. */
  delay?: number
}

/** Fades and slides its content up the first time it scrolls into view. */
export default function Reveal({
  children,
  className = "",
  delay = 0,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(ref.current, {
          y: 22,
          autoAlpha: 0,
          duration: DUR.base,
          ease: EASE.ui,
          delay: delay / 1000,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: ref.current, start: REVEAL_START, once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [delay] },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
