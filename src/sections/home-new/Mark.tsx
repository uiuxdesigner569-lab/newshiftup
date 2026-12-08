import { useRef, type CSSProperties } from "react";
import { INK, ORANGE, PAPER, PURPLE, ScrollTrigger, YELLOW, gsap, prefersReduced, useGSAP } from "./shared";

/**
 * PREVIEW: other ways to set the SHIFT UP wordmark at the foot of the footer card. "a" is the one on the site
 * (the word on a curve, drawn in FooterNew itself); the rest are here.
 *   f Slices    the word cut in three bands that slide in from opposite sides and lock together as you scroll
 *   g Echo      outlined copies of the word lift off it one above another, a trail going up
 *   h Tiles     every letter on its own tile in the brand colours, dropped in and bouncing; UP sits a step higher
 *   i Gradient  the letters are a window onto the brand colours, which flow upward through them as you scroll
 */
export const MARK_LOOKS = ["a", "f", "g", "h", "i"] as const;
export type MarkLook = (typeof MARK_LOOKS)[number];
export function readMark(): MarkLook {
  const v = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.mark;
  return v && (MARK_LOOKS as readonly string[]).includes(v) ? (v as MarkLook) : "a";
}

const FONT = { fontFamily: '"Inter Tight","Space Grotesk",sans-serif', fontWeight: 700, letterSpacing: "-0.055em", lineHeight: 0.8 } as const;
const BANDS = [[0, 66.6], [33.3, 33.3], [66.6, 0]] as const;
const TILES = [
  { ch: "S", bg: ORANGE, fg: INK, rot: -6 }, { ch: "H", bg: PURPLE, fg: "#fff", rot: 4 }, { ch: "I", bg: YELLOW, fg: INK, rot: -3 },
  { ch: "F", bg: PAPER, fg: INK, rot: 5 }, { ch: "T", bg: ORANGE, fg: INK, rot: -4 }, null,
  { ch: "U", bg: PURPLE, fg: "#fff", rot: 6 }, { ch: "P", bg: YELLOW, fg: INK, rot: -5 },
];

export function Wordmark({ look }: { look: Exclude<MarkLook, "a"> }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return undefined;
    const foot = el.closest("footer") ?? el;
    const scrub = { trigger: foot, start: "top bottom", end: "bottom bottom", scrub: 0.6 };
    const q = gsap.utils.selector(el);

    if (look === "f") {
      gsap.timeline({ scrollTrigger: scrub })
        .fromTo(q("[data-band]"), { xPercent: (i: number) => [-34, 28, -20][i] }, { xPercent: 0, ease: "power2.out" }, 0)
        .fromTo(q("[data-band='1']"), { color: PAPER }, { color: ORANGE, ease: "none" }, 0.6);
    }

    if (look === "g") {
      gsap.timeline({ scrollTrigger: scrub })
        .fromTo(q("[data-echo]"), { yPercent: 0, autoAlpha: 0 }, { yPercent: (i: number) => -(i + 1) * 26, autoAlpha: (i: number) => 1 - i * 0.25, ease: "power2.out", stagger: 0.08 }, 0)
        .fromTo(q("[data-solid]"), { yPercent: 30 }, { yPercent: 0, ease: "power2.out" }, 0);
    }

    if (look === "h") {
      const tiles = q("[data-tile]") as HTMLElement[];
      gsap.set(tiles, { autoAlpha: 0 });
      const drop = gsap.timeline({ paused: true }).fromTo(tiles, { yPercent: -260, rotation: (i: number) => (i % 2 ? 40 : -40), autoAlpha: 0 },
        { yPercent: 0, rotation: 0, autoAlpha: 1, duration: 1, ease: "bounce.out", stagger: 0.08 });
      ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => drop.play() });
      const hop = (t: HTMLElement) => gsap.timeline().to(t, { yPercent: -22, rotation: (Math.random() - 0.5) * 24, duration: 0.25, ease: "power2.out" }).to(t, { yPercent: 0, rotation: 0, duration: 0.7, ease: "bounce.out" });
      const handlers = tiles.map((t) => { const on = () => { if (!gsap.isTweening(t)) hop(t); }; t.addEventListener("pointerenter", on); return [t, on] as const; });
      return () => handlers.forEach(([t, on]) => t.removeEventListener("pointerenter", on));
    }

    if (look === "i") {
      gsap.fromTo(q("[data-flow]"), { backgroundPosition: "50% 100%" }, { backgroundPosition: "50% 0%", ease: "none", scrollTrigger: { ...scrub, start: "top 80%" } });
      const rise = gsap.fromTo(q("[data-flow]"), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: "power4.out", paused: true });
      ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: () => rise.play() });
    }
    return undefined;
  }, { scope: root, dependencies: [look], revertOnUpdate: true });

  return (
    <div ref={root} dir="ltr" aria-hidden="true" className="relative mb-16 mt-8 overflow-hidden px-3 [container-type:inline-size] md:mb-4">
      {look === "f" && (
        <div className="relative whitespace-nowrap py-[2cqw] text-center text-[22.5cqw]" style={FONT}>
          <p className="invisible">SHIFT UP</p>
          {BANDS.map(([top, bottom], i) => (
            <p key={i} data-band={i} className="absolute inset-x-0 top-[2cqw]" style={{ color: PAPER, clipPath: `inset(${top}% 0 ${bottom}% 0)` }}>SHIFT UP</p>
          ))}
        </div>
      )}

      {look === "g" && (
        <div className="relative whitespace-nowrap pb-[2cqw] pt-[17cqw] text-center text-[19cqw]" style={FONT}>
          {[ORANGE, PURPLE, YELLOW].map((c, i) => (
            <p key={i} data-echo="" className="absolute inset-x-0 bottom-[2cqw]" style={{ color: "transparent", WebkitTextStroke: `1.5px ${c}` }}>SHIFT UP</p>
          ))}
          <p data-solid="" className="relative" style={{ color: PAPER }}>SHIFT UP</p>
        </div>
      )}

      {look === "h" && (
        <div className="flex items-end justify-center gap-[1.6cqw] pb-[2cqw] pt-[10cqw]">
          {TILES.map((t, i) => t === null ? <span key={i} className="w-[2.5cqw]" /> : (
            <span key={i} className={i >= 6 ? "-translate-y-[4cqw]" : ""}>
              <span data-tile="" className="flex h-[11.4cqw] w-[11.4cqw] cursor-default items-center justify-center rounded-[2.4cqw] text-[8.6cqw] shadow-[0_2cqw_3cqw_-1.6cqw_rgba(0,0,0,.8)] [rotate:var(--r)]" style={{ ...FONT, letterSpacing: 0, background: t.bg, color: t.fg, "--r": `${t.rot}deg` } as CSSProperties}>{t.ch}</span>
            </span>
          ))}
        </div>
      )}

      {look === "i" && (
        <p data-flow="" className="whitespace-nowrap py-[2cqw] text-center text-[22.5cqw]" style={{ ...FONT, color: "transparent", backgroundImage: `linear-gradient(0deg, ${PURPLE} 0%, ${ORANGE} 30%, ${YELLOW} 50%, ${ORANGE} 70%, ${PURPLE} 100%)`, backgroundSize: "100% 300%", backgroundPosition: "50% 100%", WebkitBackgroundClip: "text", backgroundClip: "text" }}>SHIFT UP</p>
      )}
    </div>
  );
}
