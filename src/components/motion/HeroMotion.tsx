"use client"

import { useRef } from "react"
import { gsap, useGSAP } from "@/motion/gsap"
import { EASE, MQ, STAGGER } from "@/motion/config"

/**
 * Wraps the home hero. Staggers the `.hero-entrance` lines in on load and keeps the
 * background glows, orbit pills and floating club card drifting.
 */
export default function HeroMotion({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        gsap.fromTo(
          ".hero-entrance",
          { y: 25, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.85, ease: EASE.ui, stagger: STAGGER.lines, clearProps: "transform" },
        )

        gsap.fromTo(
          ".hero-glow-one",
          { scale: 0.94, xPercent: -3, yPercent: 2, opacity: 0.65 },
          { scale: 1.08, xPercent: 4, yPercent: -3, opacity: 1, duration: 9, ease: EASE.inOut, repeat: -1, yoyo: true },
        )
        gsap.fromTo(
          ".hero-glow-two",
          { scale: 1.08, xPercent: 4, yPercent: -3, opacity: 1 },
          { scale: 0.94, xPercent: -3, yPercent: 2, opacity: 0.65, duration: 12, ease: EASE.inOut, repeat: -1, yoyo: true },
        )

        // Only the home hero has these; other pages share this component.
        const float = (selector: string, vars: gsap.TweenVars) => {
          if (ref.current?.querySelector(selector)) gsap.to(selector, vars)
        }
        float(".hero-orbit-top", { y: -14, duration: 2.5, ease: EASE.float, repeat: -1, yoyo: true })
        float(".hero-orbit-bottom", { y: 12, duration: 3.25, ease: EASE.float, repeat: -1, yoyo: true })
        float(".hero-club-card", { y: -14, duration: 3, delay: 0.6, ease: EASE.float, repeat: -1, yoyo: true })
      })

      // Reduced motion: show everything at rest.
      mm.add(MQ.reduce, () => {
        gsap.set(".hero-entrance", { autoAlpha: 1 })
      })

      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
