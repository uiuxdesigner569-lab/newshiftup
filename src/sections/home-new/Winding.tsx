import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { ORANGE, PURPLE, SectionTag, Split, gsap, pad2, prefersReduced, useGSAP } from "./shared";

/**
 * How we work, on the idea of the old About page's winding road, drawn in the new style: one orange line
 * leaves the title, swings from side to side over the paper and switches each step's card on as it reaches it.
 * A small dart rides its tip.
 */

const TONES = [ORANGE, PURPLE, ORANGE, PURPLE];
// The road is drawn in a 1000 × 900 box and stretched to the stage, so the stops stay beside their cards at any width.
const BOX = { w: 1000, h: 900 };
const STOPS = [[655, 215], [345, 440], [333, 685], [655, 850]] as const;
const ROAD: [number, number][] = [
  [70, 8],
  [70, 150], [655, 60], [655, 215],
  [655, 350], [345, 310], [345, 440],
  [345, 560], [333, 615], [333, 685],
  [333, 800], [655, 780], [655, 850],
];
const SIDE = ["end", "start", "start", "end"] as const;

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
      if (rider) gsap.set(rider, { x: a.x, y: a.y, rotation: (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI, autoAlpha: k > 0.004 && k < 0.992 ? 1 : 0 });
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
    <section ref={root} className="relative z-10 px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div data-reveal="side"><SectionTag n={n}>{p.eyebrow}</SectionTag></div>
        <Split className="nc-tight mt-6 text-[clamp(3.2rem,9vw,8.4rem)] font-normal uppercase leading-[0.95]">{p.label}</Split>

        {/* Desktop: the winding road, straight on the page */}
        <div ref={stage} className="relative mb-24 mt-4 hidden md:block" style={{ height: "clamp(720px, 57vw, 850px)" }}>
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
            {d && (
              <>
                <path d={d} stroke="var(--nc-ring)" strokeWidth="2" strokeDasharray="1 10" strokeLinecap="round" />
                <path data-road="" d={d} stroke={ORANGE} strokeWidth="3" strokeLinecap="round" />
                <circle cx={X(ROAD[0][0])} cy={Y(ROAD[0][1])} r="5" fill="var(--nc-ink)" />
              </>
            )}
          </svg>
          {/* The stops: a numbered ring that fills when the line gets there */}
          {size.w > 0 && STOPS.map(([x, y], i) => (
            <span key={i} data-dot="" data-on="1" aria-hidden="true" className="group absolute" style={{ left: X(x) - 19, top: Y(y) - 19 }}>
              <span className="absolute inset-0 rounded-full opacity-25 transition-[scale,opacity] duration-700 group-data-[on=0]:scale-0 group-data-[on=1]:scale-[1.9]" style={{ background: TONES[i] }} />
              <span dir="ltr" className="nc-keep nc-mono relative flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 text-[11px] font-medium transition-colors duration-300 group-data-[on=0]:border-[var(--nc-ring)] group-data-[on=0]:bg-[var(--nc-paper)] group-data-[on=0]:text-[var(--nc-ink)] group-data-[on=1]:border-transparent group-data-[on=1]:bg-[var(--tone)] group-data-[on=1]:text-white" style={{ ["--tone" as string]: TONES[i] }}>{pad2(i + 1)}</span>
            </span>
          ))}
          {/* The dart at the tip of the line */}
          <div data-rider="" aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 z-10 h-0 w-0">
            <svg viewBox="0 0 30 22" className="absolute -left-[22px] -top-[11px] h-[22px] w-[30px] drop-shadow-[0_7px_6px_rgba(0,0,0,.3)]">
              <path d="M30 11 0 0l7 11Z" fill="#8f5cc9" />
              <path d="M30 11 0 22l7-11Z" fill={PURPLE} />
              <path d="M30 11 7 11 0 22Z" fill="#4a2478" opacity=".55" />
            </svg>
          </div>

          {p.steps.map((step, i) => (
            <article key={i} data-stop="" data-on="1" className="group absolute w-[30%] -translate-y-1/2" style={{ top: `${(STOPS[i][1] / BOX.h) * 100}%`, [SIDE[i] === "start" ? "insetInlineStart" : "insetInlineEnd"]: 0 }}>
              <div className={`rounded-[26px] bg-white p-6 shadow-[0_24px_40px_-28px_rgba(0,0,0,.4)] transition-[opacity,translate,scale] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-data-[on=0]:scale-95 group-data-[on=0]:opacity-0 lg:p-8 ${SIDE[i] === "end" ? "group-data-[on=0]:translate-x-10 rtl:group-data-[on=0]:-translate-x-10" : "group-data-[on=0]:-translate-x-10 rtl:group-data-[on=0]:translate-x-10"}`}>
                <h3 className="nc-tight text-[clamp(1.5rem,2.3vw,2.3rem)] font-medium uppercase leading-[1.05]">{step.label}</h3>
                <p className="mt-3 text-[15px] leading-snug text-black/70">{step.desc}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Phones: the same four stops down one spine */}
        <div className="relative mt-10 md:hidden">
          <span aria-hidden="true" className="absolute bottom-0 start-[17px] top-0 w-[3px] rounded-full" style={{ background: "var(--nc-faint)" }} />
          <span data-spine="" aria-hidden="true" className="absolute bottom-0 start-[17px] top-0 w-[3px] origin-top rounded-full" style={{ background: ORANGE }} />
          <ol className="relative grid gap-9">
            {p.steps.map((step, i) => (
              <li key={i} data-row="" data-on="1" className="group flex gap-5">
                <span dir="ltr" className="nc-keep nc-mono flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-medium transition-colors duration-300 group-data-[on=0]:border-[var(--nc-ring)] group-data-[on=0]:bg-[var(--nc-paper)] group-data-[on=0]:text-[var(--nc-ink)] group-data-[on=1]:border-transparent group-data-[on=1]:bg-[var(--tone)] group-data-[on=1]:text-white" style={{ ["--tone" as string]: TONES[i] }}>{pad2(i + 1)}</span>
                <div className="transition-opacity duration-500 group-data-[on=0]:opacity-45">
                  <h3 className="nc-tight text-[1.7rem] font-medium uppercase leading-[1.05]">{step.label}</h3>
                  <p className="mt-3 max-w-[20rem] text-[15px] leading-snug text-black/70">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
