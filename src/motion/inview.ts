/**
 * Runs `cb` once, the first time `el` scrolls near the viewport. A shared IntersectionObserver replaces GSAP
 * ScrollTrigger here: no scroll listeners, no layout measuring on load, and the ScrollTrigger plugin is no longer shipped.
 * Returns a cleanup function.
 */
const callbacks = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        observer!.unobserve(e.target);
        const cb = callbacks.get(e.target);
        callbacks.delete(e.target);
        cb?.();
      }
    },
    // Start a little before the element is fully in view (≈ "top 92%" of the old ScrollTrigger setting).
    { rootMargin: "0px 0px -8% 0px" },
  );
  return observer;
}

export function onceInView(el: Element, cb: () => void) {
  callbacks.set(el, cb);
  getObserver().observe(el);
  return () => {
    callbacks.delete(el);
    observer?.unobserve(el);
  };
}
