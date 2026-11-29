import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Registering plugins wakes GSAP's ticker (setTimeout), which Cloudflare
// Workers forbid in global scope — so register in the browser only. SSR never
// runs effects, so nothing server-side needs the plugins.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  // Safety net: plugin modules also self-register via window.gsap when present,
  // which keeps ScrollTrigger working even if this module is ever tree-shaken
  // or evaluated after the plugin module again.
  (window as unknown as Record<string, unknown>).gsap = gsap;
}

export { gsap, ScrollTrigger };
