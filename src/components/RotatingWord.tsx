"use client"

import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP } from "@/motion/gsap"
import { DUR, EASE, MQ } from "@/motion/config"

type RotatingWordProps = {
  words: string[]
  /** Time each word stays on screen, in milliseconds. */
  interval?: number
}

export default function RotatingWord({
  words,
  interval = 2400,
}: RotatingWordProps) {
  const [index, setIndex] = useState(0)
  const wordRef = useRef<HTMLSpanElement>(null)
  const firstRun = useRef(true)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length)
    }, interval)

    return () => window.clearInterval(timer)
  }, [interval, words.length])

  // Each new word slides up into place.
  useGSAP(
    () => {
      // The first word is already in place on load; only animate changes.
      if (firstRun.current) {
        firstRun.current = false
        return
      }
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(wordRef.current, { y: "0.5em", autoAlpha: 0, duration: DUR.fast, ease: EASE.ui })
      })
      return () => mm.revert()
    },
    { dependencies: [index] },
  )

  return (
    <span className="rotating-word" aria-live="polite">
      <span ref={wordRef}>{words[index]}</span>
    </span>
  )
}
