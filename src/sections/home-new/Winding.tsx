import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { ORANGE, PURPLE, SectionTag, YELLOW, gsap, pad2, prefersReduced, useGSAP } from "./shared";

/**
 * How we work, as the winding road of the old About page: one line leaves the word "process",
 * swings from side to side and switches each step on as it reaches it. A small dart rides its tip.
 */

const TONES = [PURPLE, "#4B9CD3", ORANGE, YELLOW];
// The road is drawn in a 1000 × 900 box and stretched to the stage, so the stops stay beside their text at any width.
const BOX = { w: 1000, h: 900 };
const STOPS = [[290, 250], [710, 470], [722, 680], [290, 850]] as const;
const ROAD: [number, number][] = [
  [500, 34],
  [480, 110], [290, 120], [290, 250],
  [290, 390], [710, 340], [710, 470],
  [710, 580], [722, 620], [722, 680],
  [722, 800], [290, 790], [290, 850],
];
const SIDE = ["start", "end", "end", "start"] as const;

export function Winding({ n = 4 }: { n?: number }) {
  const { t, isRTL } = useI18n();
  const p = t.about.process;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const read = () => setSize((old) => (Math.abs(old.w - el.clientWidth) < 2 && Math.abs(old.h - el.clientHeight) < 2 ? old : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // Mirrored for Arabic, so the first stop sits on the side the reader starts from.
  const X = (x: number) => ((isRTL ? BOX.w - x : x) / BOX.w) * size.w;
  const Y = (y: number) => (y / BOX.h) * size.h;
  const at = ([x, y]: readonly [number, number]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
  const d = size.w ? `M ${at(ROAD[0])} ${[0, 1, 2, 3].map((k) => `C ${at(ROAD[1 + k * 3])}, ${at(ROAD[2 + k * 3])}, ${at(ROAD[3 + k * 3])}`).join(" ")}` : "";

  useGSAP(() => {
    const el = root.current;
    const line = el?.querySelector<SVGPathElement>("[data-road]");
    if (!el || !line || !size.w || prefersReduced()) return;
    const rider = el.querySelector<HTMLElement>("[data-rider]");
    const steps = gsap.utils.toArray<HTMLElement>("[data-stop]", el);
    const dots = gsap.utils.toArray<SVGGElement>("[data-dot]", el);
    const length = line.getTotalLength();
    // Where along the line each stop is: the closest of a few hundred samples.
    const reach = STOPS.map(([x, y]) => {
      let best = 0, gap = Infinity;
      for (let k = 0; k <= 400; k++) {
        const pt = line.getPointAtLength((length * k) / 400), far = (pt.x - X(x)) ** 2 + (pt.y - Y(y)) ** 2;
        if (far < gap) { gap = far; best = k / 400; }
      }
      return best;
    });
    const paint = (k: number) => {
      const here = length * k;
      line.style.strokeDashoffset = String(length - here);
      const a = line.getPointAtLength(here), ahead = line.getPointAtLength(Math.min(length, here + 3)), behind = line.getPointAtLength(Math.max(0, here - 3));
      if (rider) gsap.set(rider, { x: a.x, y: a.y, rotation: (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI, autoAlpha: k > 0.004 ? 1 : 0 });
      reach.forEach((mark, i) => {
        const on = k >= mark - 0.004 ? "1" : "0";
        if (steps[i]) steps[i].dataset.on = on;
        if (dots[i]) dots[i].dataset.on = on;
      });
    };
    line.style.strokeDasharray = String(length);
    const state = { k: 0 };
    paint(0);
    gsap.to(state, { k: 1, ease: "none", onUpdate: () => paint(state.k), scrollTrigger: { trigger: stage.current, start: "top 72%", end: "bottom 68%", scrub: 0.8 } });
    return () => {
      line.style.strokeDasharray = ""; line.style.strokeDashoffset = "";
      [...steps, ...dots].forEach((node) => { node.dataset.on = "1"; });
    };
  }, { scope: root, dependencies: [size.w, size.h, isRTL], revertOnUpdate: true });

  // Phones: the road is a straight spine that fills as you go down.
  useGSAP(() => {
    const el = root.current;
    const spine = el?.querySelector<HTMLElement>("[data-spine]");
    if (!el || !spine || prefersReduced() || window.innerWidth >= 768) return;
    const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el);
    rows.forEach((row) => { row.dataset.on = "0"; });
    gsap.fromTo(spine, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: spine.parentElement, start: "top 75%", end: "bottom 60%", scrub: 0.5, onUpdate: (self) => rows.forEach((row, i) => { row.dataset.on = self.progress >= i / rows.length - 0.01 ? "1" : "0"; }) } });
    return () => rows.forEach((row) => { row.dataset.on = "1"; });
  }, { scope: root, dependencies: [isRTL], revertOnUpdate: true });

  return (
    <section ref={root} className="relative z-10 px-3 py-14 md:px-6 md:py-20">
      <div className="nc-keep relative mx-auto max-w-[1500px] overflow-hidden rounded-[30px] bg-[#070707] px-6 pb-14 pt-10 text-white md:rounded-[40px] md:px-14 md:pb-24 md:pt-14">
        <span aria-hidden="true" className="pointer-events-none absolute -top-[30%] start-[20%] aspect-square w-[70%] rounded-full opacity-60" style={{ background: `radial-gradient(closest-side, ${PURPLE}33, transparent)` }} />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-[35%] end-[5%] aspect-square w-[60%] rounded-full opacity-60" style={{ background: `radial-gradient(closest-side, ${ORANGE}22, transparent)` }} />
        <div data-reveal="" className="relative"><SectionTag n={n} dark>{p.eyebrow}</SectionTag></div>

        {/* Desktop: the winding road */}
        <div ref={stage} className="relative mt-6 hidden md:block" style={{ height: "clamp(800px, 66vw, 960px)" }}>
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="nc-road" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={size.h || 1}>
                <stop offset="0" stopColor={TONES[0]} />
                <stop offset="0.38" stopColor={TONES[1]} />
                <stop offset="0.7" stopColor={TONES[2]} />
                <stop offset="1" stopColor={TONES[3]} />
              </linearGradient>
            </defs>
            {d && (
              <>
                <path d={d} stroke="rgba(255,255,255,.08)" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
                <path data-road="" d={d} stroke="url(#nc-road)" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx={X(ROAD[0][0])} cy={Y(ROAD[0][1])} r="3.5" fill={TONES[0]} />
                {STOPS.map(([x, y], i) => (
                  <g key={i} data-dot="" data-on="1" className="group" style={{ color: TONES[i] }}>
                    <circle cx={X(x)} cy={Y(y)} r="16" fill="currentColor" className="origin-center opacity-0 transition-[opacity,scale] duration-700 [transform-box:fill-box] group-data-[on=1]:opacity-20 group-data-[on=0]:scale-0" />
                    <circle cx={X(x)} cy={Y(y)} r="7" fill="#070707" stroke="currentColor" strokeWidth="2" className="opacity-40 transition-opacity duration-500 group-data-[on=1]:opacity-100" />
                    <circle cx={X(x)} cy={Y(y)} r="2.6" fill="currentColor" className="origin-center transition-[scale] duration-500 [transform-box:fill-box] group-data-[on=0]:scale-0" />
                  </g>
                ))}
              </>
            )}
          </svg>
          {/* The dart at the tip of the line */}
          <div data-rider="" aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 h-0 w-0">
            <svg viewBox="0 0 30 22" className="absolute -left-[22px] -top-[11px] h-[22px] w-[30px] drop-shadow-[0_6px_8px_rgba(0,0,0,.6)]">
              <path d="M30 11 0 0l7 11Z" fill="#ff8a5c" />
              <path d="M30 11 0 22l7-11Z" fill={ORANGE} />
              <path d="M30 11 7 11 0 22Z" fill="#c9481a" opacity=".55" />
            </svg>
          </div>
          <p className="absolute inset-x-0 top-0 text-center text-sm font-medium italic" style={{ color: ORANGE }}>{p.label}</p>

          {p.steps.map((step, i) => (
            <article key={i} data-stop="" data-on="1" className={`group absolute w-[25%] -translate-y-1/2 ${SIDE[i] === "end" ? "text-end" : ""}`} style={{ top: `${(STOPS[i][1] / BOX.h) * 100}%`, [SIDE[i] === "start" ? "insetInlineStart" : "insetInlineEnd"]: 0 }}>
              <span aria-hidden="true" className={`nc-latin pointer-events-none absolute -top-[0.74em] text-[clamp(5rem,8.6vw,8.4rem)] font-semibold leading-none opacity-[0.16] transition-[opacity,translate] delay-100 duration-700 group-data-[on=0]:translate-y-5 group-data-[on=0]:opacity-0 ${SIDE[i] === "end" ? "end-0" : "start-0"}`} style={{ color: TONES[i] }}>{pad2(i + 1)}</span>
              <div className={`relative transition-[opacity,translate] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-data-[on=0]:opacity-0 ${SIDE[i] === "end" ? "group-data-[on=0]:translate-x-8 rtl:group-data-[on=0]:-translate-x-8" : "group-data-[on=0]:-translate-x-8 rtl:group-data-[on=0]:translate-x-8"}`}>
                <h3 className={`nc-tight flex items-center gap-3 text-[clamp(1.5rem,2.3vw,2.3rem)] font-medium leading-[1.1] ${SIDE[i] === "end" ? "flex-row-reverse" : ""}`}>
                  <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border-2" style={{ borderColor: TONES[i] }} />
                  {step.label}
                </h3>
                <p className={`mt-3 max-w-[20rem] text-[15px] leading-snug text-white/55 ${SIDE[i] === "end" ? "ms-auto" : ""}`}>{step.desc}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Phones: the same four stops down one spine */}
        <div className="relative mt-8 md:hidden">
          <p className="mb-7 text-sm font-medium italic" style={{ color: ORANGE }}>{p.label}</p>
          <div className="relative">
            <span aria-hidden="true" className="absolute bottom-3 start-[9px] top-3 w-[2px] rounded-full bg-white/10" />
            <span data-spine="" aria-hidden="true" className="absolute bottom-3 start-[9px] top-3 w-[2px] origin-top rounded-full" style={{ background: `linear-gradient(${TONES.join(",")})` }} />
            <ol className="relative grid gap-10">
              {p.steps.map((step, i) => (
                <li key={i} data-row="" data-on="1" className="group flex gap-5">
                  <span aria-hidden="true" className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 bg-[#070707] transition-[scale] duration-500 group-data-[on=0]:scale-50" style={{ borderColor: TONES[i] }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: TONES[i] }} />
                  </span>
                  <div className="transition-[opacity,translate] duration-700 group-data-[on=0]:translate-y-3 group-data-[on=0]:opacity-25">
                    <span dir="ltr" className="nc-mono text-[11px] font-medium" style={{ color: TONES[i] }}>{pad2(i + 1)}</span>
                    <h3 className="nc-tight mt-1 text-[1.7rem] font-medium leading-[1.1]">{step.label}</h3>
                    <p className="mt-2 text-[15px] leading-snug text-white/60">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
