// Shared motion vocabulary. Kept short on purpose: motion should confirm, never make anyone wait.
export const DUR = { fast: 0.2, base: 0.4, slow: 0.5 } as const;
export const EASE = { text: "power3.out", ui: "power3.out", inOut: "power2.inOut", pop: "back.out(1.7)", float: "sine.inOut" } as const;
export const STAGGER = { words: 0.03, lines: 0.05, cards: 0.04 } as const;

/** gsap.matchMedia() conditions. "full" = desktop with a hover pointer; "lite" = touch/mobile; "reduce" = reduced motion. */
export const MQ = {
  full: "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  lite: "((max-width: 767px) or (hover: none)) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

/** True when the element is already on screen at load: it is shown as is, never hidden and re-revealed. */
export const onScreen = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;
