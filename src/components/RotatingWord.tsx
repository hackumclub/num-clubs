"use client"

import { useEffect, useState } from "react"

type RotatingWordProps = {
  words: string[]
  interval?: number
}

export default function RotatingWord({
  words,
  interval = 2400,
}: RotatingWordProps) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length)
    }, interval)

    return () => window.clearInterval(timer)
  }, [interval, words.length])

  return (
    <span className="rotating-word" aria-live="polite">
      <span key={words[index]}>{words[index]}</span>
    </span>
  )
}
