import { useRef } from "react";
import { ORANGE, PAPER, PURPLE, ScrollTrigger, gsap, prefersReduced, useGSAP } from "./shared";

/**
 * PREVIEW: other ways to set the SHIFT UP wordmark at the foot of the footer card. "a" is the one on the site
 * (the word on a curve, drawn in FooterNew itself); the rest are here.
 *   b Stairs  the letters come up out of the card's edge one step after another; UP ends a step higher than SHIFT
 *   c Fill    the word is an outline, and an orange fill rises inside it as you scroll to the end
 *   d Lift    solid letters that lift under the pointer, with a wave running through them now and then
 *   e Badge   SHIFT, then UP on the purple brand shape with its arrow, which climbs up from under the edge
 */
export const MARK_LOOKS = ["a", "b", "c", "d", "e"] as const;
export type MarkLook = (typeof MARK_LOOKS)[number];
export function readMark(): MarkLook {
  const v = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.mark;
  return v && (MARK_LOOKS as readonly string[]).includes(v) ? (v as MarkLook) : "a";
}

const LETTERS = ["S", "H", "I", "F", "T", " ", "U", "P"];
const FONT = { fontFamily: '"Inter Tight","Space Grotesk",sans-serif', fontWeight: 700, letterSpacing: "-0.055em", lineHeight: 0.8 } as const;

export function Wordmark({ look }: { look: Exclude<MarkLook, "a"> }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return undefined;
    const foot = el.closest("footer") ?? el;
    const scrub = { trigger: foot, start: "top bottom", end: "bottom bottom", scrub: 0.6 };
    const q = gsap.utils.selector(el);
    if (prefersReduced()) {
      if (look === "c") gsap.set(q("[data-rise]"), { clipPath: "inset(0% 0 0 0)" });
      return undefined;
    }

    if (look === "b") {
      const letters = q("[data-l]");
      gsap.timeline({ scrollTrigger: scrub })
        .fromTo(letters, { yPercent: (i: number) => 105 + i * 14 }, { yPercent: (i: number) => (i >= 6 ? -16 - (i - 6) * 12 : 0), ease: "power2.out", stagger: 0.06 }, 0)
        .fromTo(q("[data-up]"), { color: PAPER }, { color: ORANGE, ease: "none" }, 0.55);
    }

    if (look === "c") {
      gsap.fromTo(q("[data-rise]"), { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", ease: "none", scrollTrigger: { ...scrub, start: "top 70%" } });
    }

    if (look === "d") {
      const letters = q("[data-l]") as HTMLElement[];
      const intro = gsap.fromTo(letters, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.05, paused: true, onComplete: () => letters.forEach((l) => { l.parentElement!.style.overflow = "visible"; }) });
      ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: () => intro.play() });
      const lifts = letters.map((l) => ({ l, y: gsap.quickTo(l, "y", { duration: 0.5, ease: "power3.out" }) }));
      const wave = () => gsap.timeline().to(letters, { yPercent: -16, color: ORANGE, duration: 0.28, ease: "power2.out", stagger: { each: 0.06, yoyo: true, repeat: 1 } }).set(letters, { clearProps: "color" });
      const timer = window.setInterval(() => { if (!el.matches(":hover")) wave(); }, 5200);
      const onMove = (e: PointerEvent) => {
        lifts.forEach(({ l, y }) => {
          const r = l.getBoundingClientRect();
          const d = Math.abs(e.clientX - (r.left + r.width / 2)) / r.width;
          const k = Math.max(0, 1 - d / 1.6);
          y(-k * r.height * 0.22);
          l.style.color = k > 0.6 ? ORANGE : "";
        });
      };
      const onLeave = () => lifts.forEach(({ l, y }) => { y(0); l.style.color = ""; });
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => { window.clearInterval(timer); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); };
    }

    if (look === "e") {
      gsap.timeline({ scrollTrigger: scrub })
        .fromTo(q("[data-word]"), { xPercent: -30, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, ease: "power2.out" }, 0)
        .fromTo(q("[data-badge]"), { yPercent: 120, rotation: -24 }, { yPercent: 0, rotation: -6, ease: "back.out(1.4)" }, 0.15)
        .fromTo(q("[data-arrow]"), { y: 140 }, { y: 0, ease: "power3.out" }, 0.5);
    }
    return undefined;
  }, { scope: root, dependencies: [look], revertOnUpdate: true });

  const letters = (cls = "") => LETTERS.map((ch, i) => ch === " "
    ? <span key={i} className="inline-block w-[0.18em]" />
    : <span key={i} data-l="" {...(i >= 6 ? { "data-up": "" } : null)} className={`inline-block ${cls}`}>{ch}</span>);

  return (
    <div ref={root} dir="ltr" aria-hidden="true" className="relative mb-16 mt-8 overflow-hidden px-3 [container-type:inline-size] md:mb-4">
      {look === "b" && (
        <p className="whitespace-nowrap pb-[2.5cqw] pt-[8cqw] text-center text-[22cqw]" style={{ ...FONT, color: PAPER }}>{letters()}</p>
      )}

      {look === "c" && (
        <div className="relative whitespace-nowrap py-[1cqw] text-center text-[22.5cqw]" style={FONT}>
          <p style={{ color: "transparent", WebkitTextStroke: `2px ${PAPER}` }}>SHIFT UP</p>
          <p data-rise="" className="absolute inset-0 py-[1cqw]" style={{ clipPath: "inset(100% 0 0 0)" }}>
            <span className="relative block" style={{ color: ORANGE }}>SHIFT UP</span>
          </p>
        </div>
      )}

      {look === "d" && (
        <p className="cursor-default whitespace-nowrap pb-[1cqw] pt-[6cqw] text-center text-[22cqw]" style={{ ...FONT, color: PAPER }}>
          {LETTERS.map((ch, i) => ch === " " ? <span key={i} className="inline-block w-[0.18em]" /> : (
            <span key={i} className="inline-block overflow-hidden pb-[0.04em] align-bottom"><span data-l="" className="inline-block transition-colors duration-200">{ch}</span></span>
          ))}
        </p>
      )}

      {look === "e" && (
        <div className="flex items-end justify-center gap-[2.5cqw] pb-[3cqw] pt-[4cqw]">
          <p data-word="" className="whitespace-nowrap text-[21cqw]" style={{ ...FONT, color: PAPER }}>SHIFT</p>
          <div data-badge="" className="relative w-[28cqw] shrink-0 origin-bottom">
            <svg viewBox="0 0 400 400" className="block w-full overflow-hidden">
              <path d="M40 0H290a40 40 0 0 1 40 40v12a26 26 0 0 0 26 26h4a40 40 0 0 1 40 40V360a40 40 0 0 1-40 40H40A40 40 0 0 1 0 360V40A40 40 0 0 1 40 0Z" fill={PURPLE} />
              <text x="200" y="232" textAnchor="middle" fill={PAPER} fontSize="200" fontWeight="700" letterSpacing="-10" style={{ fontFamily: FONT.fontFamily }}>UP</text>
              <g data-arrow="" fill="none" stroke={ORANGE} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"><path d="M200 360V286" /><path d="M164 318l36-36 36 36" /></g>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
