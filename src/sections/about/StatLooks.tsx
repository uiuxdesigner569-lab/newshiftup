import { useRef, type CSSProperties } from "react";
import { PiCursorFill } from "react-icons/pi";
import { useI18n } from "@/i18n";
import { CountUp } from "@/sections/home-new/Shell";
import { INK, ORANGE, PURPLE, YELLOW, gsap, pad2, prefersReduced, useEntrance } from "@/sections/home-new/shared";

/**
 * PREVIEW: other ways to show the three numbers in the About hero (products, industries, years). "a" is the one on
 * the site (the stickers, sections/home-new/HeroStats); the rest are here, none of them cards.
 *   b Counted   each number drawn as what it counts: a hundred dots, fifteen bars, ten rings
 *   c Sentence  one big line of text with the three numbers stamped into it
 *   d Steps     three columns that grow from the floor, each taller than the last, the number riding on top
 *   e Canvas    the numbers as objects on a design canvas, each selected and being resized by a teammate's cursor
 */
export const STAT_LOOKS = ["a", "b", "c", "d", "e"] as const;
export type StatLook = (typeof STAT_LOOKS)[number];
export function readStats(): StatLook {
  const v = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.stats;
  return v && (STAT_LOOKS as readonly string[]).includes(v) ? (v as StatLook) : "a";
}

const STATS = [[100, "+"], [15, "+"], [10, "+"]] as const;
const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.05em" } as const;
const useLabels = () => useI18n().t.about.manifesto.stats as string[];

/* ───────── b · Counted ───────── */
const BAR_H = [42, 66, 30, 82, 56, 96, 46, 72, 36, 88, 60, 100, 50, 76, 40];
function Counted() {
  const labels = useLabels();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    tl.fromTo("[data-col]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut", stagger: 0.12 }, 0.6)
      .fromTo("[data-dot]", { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(3)", stagger: 0.012 }, 0.9)
      .fromTo("[data-bar]", { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.04 }, 1)
      .fromTo("[data-ring]", { attr: { r: 0 }, autoAlpha: 0 }, { attr: { r: (i: number) => 4 + i * 5 }, autoAlpha: 1, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 1.1)
      // Then they stay alive: a shimmer through the dots, the bars breathing, the rings pulsing outward.
      .add(() => {
        gsap.to("[data-dot]", { opacity: 0.3, duration: 0.45, ease: "sine.inOut", stagger: { each: 0.018, repeat: -1, yoyo: true, repeatDelay: 2.4 } });
        gsap.to("[data-bar]", { scaleY: () => gsap.utils.random(0.55, 1), duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true, repeatRefresh: true, stagger: { each: 0.07, from: "random" } });
        gsap.to("[data-ring]", { opacity: 0.25, duration: 0.7, ease: "sine.inOut", stagger: { each: 0.11, repeat: -1, yoyo: true, repeatDelay: 1.2 } });
      });
  });
  const visuals = [
    <div key="d" className="grid h-full w-full grid-cols-10 gap-[5%]" dir="ltr">{Array.from({ length: 100 }, (_, k) => <span key={k} data-dot="" className="nc-keep aspect-square rounded-full" style={{ background: ORANGE }} />)}</div>,
    <div key="b" className="flex h-full w-full items-end gap-[2.4%]" dir="ltr">{BAR_H.map((h, k) => <span key={k} data-bar="" className="nc-keep flex-1 origin-bottom rounded-full" style={{ height: `${h}%`, background: PURPLE }} />)}</div>,
    <svg key="r" viewBox="0 0 100 100" className="h-full w-full overflow-visible text-black" fill="none" stroke="currentColor" strokeWidth="1.7">{Array.from({ length: 10 }, (_, k) => <circle key={k} data-ring="" cx="50" cy="50" r={4 + k * 5} />)}</svg>,
  ];
  return (
    <div ref={root} className="mb-8 grid grid-cols-3 items-end gap-[6%] [container-type:inline-size] md:mb-12">
      {STATS.map(([value, suffix], i) => (
        <div key={i} data-in="" data-col="">
          <div aria-hidden="true" className="aspect-square w-full">{visuals[i]}</div>
          <p className="mt-[4cqw] flex items-baseline gap-[1.2cqw] text-[12cqw] font-medium" style={{ ...NUM, lineHeight: 1 }}><CountUp value={value} suffix={suffix} /></p>
          <p className="mt-[1cqw] text-[max(11px,3cqw)] font-medium text-black/60">{labels[i]}</p>
        </div>
      ))}
    </div>
  );
}

/* ───────── c · Sentence ───────── */
const SENT: Record<"en" | "ar", (string | number)[]> = {
  en: ["We shipped", 0, "products across", 1, "industries in", 2, "years."],
  ar: ["أطلقنا", 0, "منتج في", 1, "قطاعًا خلال", 2, "سنوات."],
};
const STAMP = [
  { background: ORANGE, color: INK, rot: -3 },
  { background: PURPLE, color: "#fff", rot: 2.5 },
  { background: YELLOW, color: INK, rot: -2 },
];
function Sentence() {
  const { lang, isRTL } = useI18n();
  const root = useRef<HTMLParagraphElement>(null);
  const dir = isRTL ? -1 : 1;
  useEntrance(root, (tl) => {
    tl.fromTo("[data-w]", { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.7, ease: "ncOut", stagger: 0.07 }, 0.6)
      .fromTo("[data-n]", { autoAlpha: 0, scale: 2.4, rotation: (i: number) => dir * [-24, 20, -16][i] }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.2)", stagger: 0.32 }, 1);
  });
  const wobble = (e: { currentTarget: HTMLElement }) => {
    if (prefersReduced() || gsap.isTweening(e.currentTarget)) return;
    gsap.timeline().to(e.currentTarget, { scale: 1.12, rotation: dir * 5, duration: 0.18, ease: "power2.out" }).to(e.currentTarget, { scale: 1, rotation: 0, duration: 0.7, ease: "elastic.out(1,0.4)" });
  };
  return (
    <p ref={root} className={`nc-tight mb-8 font-medium md:mb-14 ${isRTL ? "text-[clamp(2rem,4.4vw,4.4rem)] leading-[1.5]" : "text-[clamp(2.1rem,4.9vw,5rem)] leading-[1.18]"}`}>
      {SENT[lang === "ar" ? "ar" : "en"].map((part, k) => typeof part === "string"
        ? <span key={k} data-in="" data-w="" className="inline-block">{part}&nbsp;</span>
        : (
          <span key={k} data-in="" data-n="" onMouseEnter={wobble} className="mx-[0.08em] inline-block cursor-default">
            <span className="nc-keep inline-block rounded-[0.2em] px-[0.2em] pb-[0.04em]" style={{ ...NUM, background: STAMP[part].background, color: STAMP[part].color, rotate: `${dir * STAMP[part].rot}deg`, lineHeight: 1.05 }}><CountUp value={STATS[part][0]} suffix={STATS[part][1]} /></span>{" "}
          </span>
        ))}
    </p>
  );
}

/* ───────── d · Steps ───────── */
// In reading order, smallest to largest: years, industries, products.
const STEP = [
  { stat: 2, h: 30, bg: "var(--nc-ink)", fg: "var(--nc-paper)" },
  { stat: 1, h: 50, bg: PURPLE, fg: "#fff" },
  { stat: 0, h: 74, bg: ORANGE, fg: INK },
];
function Steps() {
  const labels = useLabels();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    tl.fromTo("[data-step]", { height: "0%" }, { height: (i: number) => `${STEP[i].h}%`, duration: 1.1, ease: "elastic.out(1,0.7)", stagger: 0.16 }, 0.7)
      .fromTo("[data-top]", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "ncOut", stagger: 0.16 }, 0.85)
      .fromTo("[data-foot]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.16 }, 1.3);
  });
  const stretch = (e: { currentTarget: HTMLElement }, i: number, on: boolean) => {
    if (prefersReduced()) return;
    gsap.to(e.currentTarget.querySelector("[data-step]"), { height: `${STEP[i].h + (on ? 7 : 0)}%`, duration: on ? 0.45 : 0.7, ease: on ? "back.out(2.4)" : "elastic.out(1,0.5)", overwrite: true });
  };
  return (
    <div ref={root} className="mb-8 flex h-[clamp(240px,68vw,320px)] items-end gap-[3%] [container-type:inline-size] md:mb-12 md:h-[clamp(320px,33vw,460px)]">
      {STEP.map((s, i) => (
        <div key={i} onMouseEnter={(e) => stretch(e, i, true)} onMouseLeave={(e) => stretch(e, i, false)} className="flex h-full flex-1 flex-col justify-end">
          <p data-in="" data-top="" className="px-[1cqw] pb-[1.6cqw] text-[15cqw] font-medium" style={{ ...NUM, lineHeight: 0.9 }}><CountUp value={STATS[s.stat][0]} suffix={STATS[s.stat][1]} /></p>
          <div data-step="" className="relative overflow-hidden rounded-t-[5cqw]" style={{ height: `${s.h}%`, background: s.bg, color: s.fg }}>
            <p data-in="" data-foot="" className="absolute inset-x-[3cqw] bottom-[3cqw] flex items-end justify-between gap-2 text-[max(11px,3.4cqw)] font-medium leading-tight">
              <span>{labels[s.stat]}</span>
              <span dir="ltr" className="nc-mono text-[max(9px,2.4cqw)] opacity-60">{pad2(i + 1)}</span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── e · Canvas ───────── */
const OBJ = [
  { size: "25cqw", at: "0%", top: "9%", c: ORANGE, fg: INK },
  { size: "16cqw", at: "68%", top: "0%", c: PURPLE, fg: "#fff" },
  { size: "19cqw", at: "34%", top: "57%", c: YELLOW, fg: INK },
];
function Canvas() {
  const labels = useLabels();
  const { isRTL } = useI18n();
  const dir = isRTL ? -1 : 1;
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    tl.fromTo("[data-obj]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.14 }, 0.6)
      .fromTo("[data-frame]", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)", stagger: 0.14 }, 1.1)
      .fromTo("[data-cur]", { autoAlpha: 0, x: dir * 120, y: 90 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.14 }, 1.15)
      // Then each teammate in turn pulls their corner out and lets it spring back: the number grows with the box.
      .add(() => {
        gsap.utils.toArray<HTMLElement>("[data-obj]", root.current).forEach((obj, i) => {
          const cur = obj.querySelector("[data-cur]"), box = obj.querySelector("[data-box]");
          gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 0.6 + i * 1.5 })
            .to(cur, { x: dir * 16, y: 12, duration: 0.6, ease: "power2.inOut" }, 0)
            .to(box, { scale: 1.09, duration: 0.6, ease: "power2.inOut" }, 0)
            .to(cur, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.5)" }, 0.9)
            .to(box, { scale: 1, duration: 0.9, ease: "elastic.out(1,0.5)" }, 0.9);
        });
      });
  });
  const corners = ["-left-[5px] -top-[5px]", "-right-[5px] -top-[5px]", "-bottom-[5px] -left-[5px]", "-bottom-[5px] -right-[5px]"];
  return (
    <div ref={root} className="relative mb-10 h-[clamp(240px,68vw,320px)] [container-type:inline-size] md:mb-14 md:h-[clamp(320px,33vw,460px)]">
      {STATS.map(([value, suffix], i) => {
        const o = OBJ[i];
        return (
          <div key={i} data-in="" data-obj="" className="absolute" style={{ insetInlineStart: o.at, top: o.top }}>
            <div data-box="" className="relative px-[1.6cqw] py-[0.6cqw]" style={{ transformOrigin: isRTL ? "100% 0%" : "0% 0%" }}>
              <p className="font-medium" style={{ ...NUM, fontSize: o.size, lineHeight: 0.92 }}><CountUp value={value} suffix={suffix} /></p>
              <span data-frame="" aria-hidden="true" className="pointer-events-none absolute inset-0 border-[1.5px]" style={{ borderColor: o.c }}>
                {corners.map((at) => <span key={at} className={`absolute h-[9px] w-[9px] border-[1.5px] bg-white ${at}`} style={{ borderColor: o.c }} />)}
              </span>
              <span data-cur="" className="absolute end-0 top-full z-10 flex translate-y-[2px] items-start rtl:flex-row-reverse" style={{ marginInlineEnd: "-14px" }}>
                <PiCursorFill aria-hidden="true" className="h-[18px] w-[18px] shrink-0 rtl:-scale-x-100" style={{ color: o.c }} />
                <span className="nc-keep nc-mono mt-3 whitespace-nowrap rounded-full px-2.5 py-1 text-[max(10px,2.5cqw)] font-medium uppercase" style={{ background: o.c, color: o.fg } as CSSProperties}>{labels[i]}</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StatLooks({ look }: { look: Exclude<StatLook, "a"> }) {
  return look === "b" ? <Counted /> : look === "c" ? <Sentence /> : look === "d" ? <Steps /> : <Canvas />;
}
