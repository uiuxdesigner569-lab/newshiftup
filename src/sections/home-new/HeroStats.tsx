import { useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { CountUp } from "./Shell";
import { INK, ORANGE, PURPLE, gsap, pad2, prefersReduced, useEntrance, useGSAP } from "./shared";

/**
 * The three numbers in the About hero (products, sectors, years) as stickers: three cut-out shapes slapped
 * onto the page. They spring into place when the page arrives, the scalloped ones keep turning slowly, and
 * each one wobbles under the pointer.
 */

const STATS = [[100, "+"], [15, "+"], [10, "+"]] as const;
const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.05em" } as const;

/** A circle with a wavy edge: `lobes` bumps, each `depth` units deep, in a 100 by 100 box. */
const scallop = (lobes: number, depth: number) => {
  let d = "";
  for (let k = 0; k <= 240; k++) {
    const t = (k / 240) * Math.PI * 2;
    const r = 50 - depth + depth * Math.cos(lobes * t);
    d += `${k ? "L" : "M"}${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`;
  }
  return `${d}Z`;
};
// Width and place inside the stage (from the reading side and from the bottom), colours, lean, and outline ("" is the rounded square).
const STICKER = [
  { w: "45%", at: "0%", bottom: "3%", bg: ORANGE, fg: INK, tilt: -8, shape: scallop(16, 2.6), z: 1 },
  { w: "35%", at: "37%", bottom: "38%", bg: PURPLE, fg: "#ffffff", tilt: 9, shape: "", z: 3 },
  { w: "37%", at: "63%", bottom: "0%", bg: "var(--nc-ink)", fg: "var(--nc-paper)", tilt: -5, shape: scallop(8, 5), z: 2 },
];

/** `lead` replaces the first sticker (the products count) with another piece of the same size, which is how alternatives are tried in place. */
export function HeroStats({ lead }: { lead?: ReactNode }) {
  const { t, isRTL } = useI18n();
  const labels = t.about.manifesto.stats;
  const dir = isRTL ? -1 : 1;
  const root = useRef<HTMLDivElement>(null);

  useEntrance(root, (tl) => {
    tl.fromTo("[data-sticker]", { autoAlpha: 0, scale: 0, rotation: (i: number) => dir * [-70, 60, -50][i] }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(2)", stagger: 0.14 }, 0.7);
  });
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.utils.toArray<SVGElement>("[data-spin]", root.current).forEach((shape, i) => gsap.to(shape, { rotation: i % 2 ? -360 : 360, transformOrigin: "50% 50%", duration: 46, ease: "none", repeat: -1 }));
  }, { scope: root });

  return (
    <div ref={root} className="relative mb-8 h-[clamp(230px,66vw,310px)] md:mb-12 md:h-[clamp(300px,31vw,440px)]">
      {STATS.map(([value, suffix], i) => {
        const s = STICKER[i];
        return (
          // Sized from its own width (cqw), so the three stickers keep their proportions at any screen size.
          <div key={i} data-in="" data-sticker="" className="absolute aspect-square [container-type:inline-size]" style={{ width: s.w, insetInlineStart: s.at, bottom: s.bottom, zIndex: s.z, willChange: "transform" }}>
            {i === 0 && lead ? lead : <div className="nc-sticker relative flex h-full w-full flex-col items-center justify-center text-center" style={{ color: s.fg, filter: "drop-shadow(0 18px 18px rgba(0,0,0,.22))" }}>
              {s.shape
                ? <svg data-spin="" aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full"><path d={s.shape} fill={s.bg} /></svg>
                : <span aria-hidden="true" className="absolute inset-[4%] rounded-[30%]" style={{ background: s.bg, rotate: `${dir * s.tilt}deg` }} />}
              <span className="relative flex flex-col items-center" style={{ rotate: `${dir * s.tilt * 0.5}deg` }}>
                <span dir="ltr" className="nc-mono text-[max(9px,4.4cqw)] font-medium opacity-60">{pad2(i + 1)}</span>
                <CountUp value={value} suffix={suffix} className="block text-[31cqw] font-medium" style={{ ...NUM, lineHeight: 1 }} />
                <span className="text-[max(11px,6.2cqw)] font-medium opacity-85" style={{ lineHeight: 1.3 }}>{labels[i]}</span>
              </span>
            </div>}
          </div>
        );
      })}
    </div>
  );
}
