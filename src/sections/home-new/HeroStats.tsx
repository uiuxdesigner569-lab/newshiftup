import { useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { CountUp } from "./Shell";
import { ORANGE, PURPLE, YELLOW, gsap, pad2, prefersReduced, useEntrance, useGSAP } from "./shared";

/**
 * The three numbers in the About hero (products, sectors, years) as stickers slapped onto the page. The
 * products count is a small code editor: its line is typed and the number is the value it assigns. The
 * other two are cut-out shapes. They spring into place when the page arrives, the scalloped one keeps
 * turning slowly, and each one wobbles under the pointer.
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
  { w: "45%", at: "0%", bottom: "3%", bg: "#101014", fg: "#ffffff", tilt: -6, shape: "", z: 1 },
  { w: "35%", at: "37%", bottom: "38%", bg: PURPLE, fg: "#ffffff", tilt: 9, shape: "", z: 3 },
  { w: "37%", at: "63%", bottom: "0%", bg: "var(--nc-ink)", fg: "var(--nc-paper)", tilt: -5, shape: scallop(8, 5), z: 2 },
];

const LILAC = "#b79cf2"; // the brand purple, lightened to read on the dark window
const TINY = "text-[max(8px,4.4cqw)]";

/** The products count as a code window. Always left to right, like code; in a right-to-left page the next sticker overlaps its other top corner, so the content moves away from it. */
function Editor({ label, dir }: { label: string; dir: number }) {
  const flip = dir < 0;
  return (
    <div dir="ltr" className="nc-keep nc-sticker flex h-full w-full items-center" style={{ filter: "drop-shadow(0 18px 18px rgba(0,0,0,.24))" }}>
      <div className="flex h-[84%] w-full flex-col overflow-hidden rounded-[7cqw] border border-white/[0.14] text-white" style={{ background: STICKER[0].bg, rotate: `${dir * STICKER[0].tilt}deg` }}>
        <div className={`flex items-center gap-[1.6cqw] border-b border-white/10 px-[5cqw] py-[3.6cqw] ${flip ? "flex-row-reverse" : ""}`}>
          {[ORANGE, YELLOW, PURPLE].map((c) => <span key={c} aria-hidden="true" className="h-[2.6cqw] w-[2.6cqw] rounded-full" style={{ background: c }} />)}
          <span aria-hidden="true" className={`nc-mono mx-[2cqw] rounded-[1.6cqw] bg-white/10 px-[2.4cqw] py-[1cqw] ${TINY}`} style={{ lineHeight: 1.2 }}>products.ts</span>
        </div>
        <div className={`nc-mono flex flex-1 flex-col justify-center gap-[1.6cqw] ${flip ? "pe-[3cqw] ps-[13cqw]" : "px-[5cqw]"}`}>
          <p aria-hidden="true" className={TINY} style={{ lineHeight: 1.3 }}><span className="me-[3cqw] text-white/30">1</span><span data-type="" className="inline-block"><span style={{ color: LILAC }}>const</span> shipped <span className="text-white/50">=</span></span></p>
          <p className="flex items-end" style={{ lineHeight: 1 }}>
            <span aria-hidden="true" className={`me-[3cqw] pb-[2.4cqw] text-white/30 ${TINY}`}>2</span>
            <span data-val="" className="flex text-[29cqw] font-medium" style={{ ...NUM, lineHeight: 0.9 }}><CountUp value={STATS[0][0]} /><span style={{ color: ORANGE }}>{STATS[0][1]}</span></span>
            <span data-caret="" aria-hidden="true" className="mb-[1cqw] ms-[1.6cqw] h-[21cqw] w-[2.2cqw]" style={{ background: ORANGE }} />
          </p>
          <p data-note="" className={`text-white/45 ${TINY}`} style={{ lineHeight: 1.3 }}><span aria-hidden="true" className="me-[3cqw] text-white/30">3</span><span aria-hidden="true">// </span><span className="text-[1.25em]">{label}</span></p>
        </div>
      </div>
    </div>
  );
}

/** `lead` replaces the first sticker (the products count) with another piece of the same size, which is how alternatives are tried in place. */
export function HeroStats({ lead }: { lead?: ReactNode }) {
  const { t, isRTL } = useI18n();
  const labels = t.about.manifesto.stats;
  const dir = isRTL ? -1 : 1;
  const root = useRef<HTMLDivElement>(null);

  useEntrance(root, (tl) => {
    tl.fromTo("[data-sticker]", { autoAlpha: 0, scale: 0, rotation: (i: number) => dir * [-70, 60, -50][i] }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(2)", stagger: 0.14 }, 0.7)
      // The editor then types its line, and the number lands as the value.
      .fromTo("[data-type]", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "steps(15)" }, 1.25)
      .fromTo("[data-val]", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "ncOut" }, 2.05)
      .fromTo("[data-note]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 2.45);
  });
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.to("[data-caret]", { autoAlpha: 0, duration: 0.55, ease: "steps(1)", repeat: -1, yoyo: true });
    gsap.utils.toArray<SVGElement>("[data-spin]", root.current).forEach((shape, i) => gsap.to(shape, { rotation: i % 2 ? -360 : 360, transformOrigin: "50% 50%", duration: 46, ease: "none", repeat: -1 }));
  }, { scope: root });

  return (
    <div ref={root} className="relative mb-8 h-[clamp(230px,66vw,310px)] md:mb-12 md:h-[clamp(300px,31vw,440px)]">
      {STATS.map(([value, suffix], i) => {
        const s = STICKER[i];
        return (
          // Sized from its own width (cqw), so the three stickers keep their proportions at any screen size.
          <div key={i} data-in="" data-sticker="" className="absolute aspect-square [container-type:inline-size]" style={{ width: s.w, insetInlineStart: s.at, bottom: s.bottom, zIndex: s.z, willChange: "transform" }}>
            {i === 0 ? lead ?? <Editor label={labels[0]} dir={dir} /> : <div className="nc-sticker relative flex h-full w-full flex-col items-center justify-center text-center" style={{ color: s.fg, filter: "drop-shadow(0 18px 18px rgba(0,0,0,.22))" }}>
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
