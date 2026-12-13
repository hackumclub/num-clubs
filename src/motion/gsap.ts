// Core GSAP used by the motion components: gsap and the React hook. Scroll reveals use IntersectionObserver
// (motion/inview.ts) rather than ScrollTrigger; Flip lives in its own module (flip.ts).
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };
