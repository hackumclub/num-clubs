// Core GSAP used on every page: gsap, ScrollTrigger and the React hook.
// Add feature plugins (SplitText, Flip, Draggable…) in their own modules so a page only ships what it imports.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
