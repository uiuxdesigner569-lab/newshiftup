import { useLayoutEffect, useRef, type ComponentType, type MutableRefObject } from "react";
import { INK, ORANGE, PURPLE, YELLOW, clamp01, easeIO, gsap, lerp, pad2 } from "./shared";

/**
 * PREVIEW: four instruments that can stand in for the home page's dial. Each keeps the dial's idea (it waits
 * under the hero, travels to the side as you scroll, and the seven stages pass through it one by one) but is a
 * different object:
 *   b Drum     a seven-sided roller of big type that rolls one face down per stage
 *   c Stairs   a staircase that builds itself: each stage lifts the next step and the arrow hops up onto it
 *   d Shape    one giant sticker that changes shape and colour for every stage
 *   e Deck     a hand of cards fanned under the hero, gathered into a stack that deals one card per stage
 * The journey hands every frame of its scroll to `paint`; an instrument only turns those numbers into positions.
 */

export const JOURNEY_LOOKS = ["a", "b", "c", "d", "e"] as const;
export type JourneyLook = (typeof JOURNEY_LOOKS)[number];
export const readJourney = (): JourneyLook => {
  const v = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.journey;
  return v && (JOURNEY_LOOKS as readonly string[]).includes(v) ? (v as JourneyLook) : "a";
};

/** One frame of the journey: `m` is the trip from under the hero to the side (0…1), `cur` the stage in view (0…N-1, easing between two), `e` the way out. */
export type Frame = { v: number; m: number; e: number; cur: number; vw: number; vh: number; mobile: boolean; dir: number };
type Stage = { name: string; tag: string };
export type RigProps = { paint: MutableRefObject<((f: Frame) => void) | null>; stages: Stage[]; go: (i: number) => void; stageLabel: string };

const TONES = [{ bg: INK, fg: "#fff" }, { bg: PURPLE, fg: "#fff" }, { bg: ORANGE, fg: INK }, { bg: YELLOW, fg: INK }];
const tone = (i: number) => TONES[i % TONES.length];
const ARROW = "M50 16 86 56H64v30H36V56H14z"; // the brand's up arrow, in a 100 box

/* ───────── b · Drum ───────── */
function Drum({ paint, stages, go, stageLabel }: RigProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const faces = useRef<(HTMLButtonElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const marks = useRef<HTMLSpanElement>(null);
  const N = stages.length, step = 360 / N;

  useLayoutEffect(() => {
    let size = "";
    paint.current = ({ m, e, cur, vw, vh, mobile, dir }) => {
      const w = wrap.current, d = drum.current;
      if (!w || !d) return;
      const W = Math.round(mobile ? vw * 0.86 : Math.min(vw * 0.37, 600)), H = Math.round(mobile ? Math.min(vh * 0.16, 132) : Math.min(vh * 0.25, 240));
      const r = H / (2 * Math.tan(Math.PI / N));
      if (size !== `${W}|${H}`) {
        size = `${W}|${H}`;
        w.style.width = `${W}px`; w.style.height = `${H}px`;
        // Later stages sit further up the roller, so it rolls downwards as you scroll.
        faces.current.forEach((f, i) => { if (f) f.style.transform = `rotateX(${i * step}deg) translateZ(${r}px)`; });
      }
      const cx = lerp(vw / 2, mobile ? vw / 2 : vw * (dir > 0 ? 0.26 : 0.74), m) - (mobile ? 0 : dir * e * vw * 0.16);
      const cy = lerp(vh * (mobile ? 1.02 : 1.06), vh * (mobile ? 0.77 : 0.5), m) + (mobile ? e * vh * 0.3 : 0);
      w.style.transform = `translate3d(${cx - W / 2}px,${cy - H / 2}px,0) scale(${lerp(mobile ? 1.1 : 1.4, 1, m)})`;
      w.style.opacity = String(1 - e);
      // Under the hero the first face is still one turn away, lying back on top of the roller.
      const at = cur - (1 - m);
      d.style.transform = `translateZ(${-r}px) rotateX(${-at * step}deg)`;
      shades.current.forEach((s, i) => {
        if (!s) return;
        let rel = (i - at) % N;
        if (rel > N / 2) rel -= N; else if (rel < -N / 2) rel += N;
        s.style.opacity = String(Math.min(0.82, (1 - Math.cos((rel * step * Math.PI) / 180)) * 1.5));
      });
      if (marks.current) marks.current.style.opacity = String(clamp01(m * 2 - 1));
    };
    return () => { paint.current = null; };
  }, [paint, N, step]);

  return (
    <div ref={wrap} className="absolute left-0 top-0" style={{ perspective: "1500px", willChange: "transform" }}>
      <div ref={drum} className="absolute inset-0" style={{ transformStyle: "preserve-3d", willChange: "transform" }}>
        {stages.map((s, i) => (
          <button
            key={i}
            ref={(el) => { faces.current[i] = el; }}
            type="button"
            onClick={() => go(i)}
            aria-label={`${stageLabel} ${i + 1}: ${s.name}`}
            className="absolute inset-0 block cursor-pointer overflow-hidden !rounded-[16px] text-start [backface-visibility:hidden]"
            style={i % TONES.length ? { background: tone(i).bg, color: tone(i).fg } : { background: "var(--nc-ink)", color: "var(--nc-paper)" }}
          >
            <span className="absolute inset-0 [container-type:size]"><span className="flex h-full items-center gap-[4cqw] px-[6cqw]">
            <span dir="ltr" className="font-medium" style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.06em", fontSize: "66cqh", lineHeight: 1 }}>{pad2(i + 1)}</span>
            <span className="flex min-w-0 flex-col gap-[5cqh]">
              <span className="nc-mono whitespace-nowrap text-[max(9px,7cqh)] uppercase opacity-70" style={{ lineHeight: 1.2 }}>{stageLabel} · {s.tag}</span>
              <span className="nc-tight whitespace-nowrap font-medium uppercase" style={{ fontSize: "8.6cqw", lineHeight: 1.1 }}>{s.name}</span>
            </span>
            </span></span>
            <span ref={(el) => { shades.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: 0 }} />
          </button>
        ))}
      </div>
      {/* The reading line: a notch on each side of the face in front. */}
      <span ref={marks} aria-hidden="true" className="pointer-events-none absolute inset-y-0 -inset-x-7" style={{ opacity: 0 }}>
        <span className="absolute left-0 top-1/2 h-[3px] w-4 -translate-y-1/2 rounded-full" style={{ background: ORANGE }} />
        <span className="absolute right-0 top-1/2 h-[3px] w-4 -translate-y-1/2 rounded-full" style={{ background: ORANGE }} />
      </span>
    </div>
  );
}

/* ───────── c · Stairs ───────── */
function Stairs({ paint, stages, go, stageLabel }: RigProps) {
  const steps = useRef<(HTMLButtonElement | null)[]>([]);
  const inks = useRef<(HTMLSpanElement | null)[]>([]);
  const hots = useRef<(HTMLSpanElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const token = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLSpanElement>(null);
  const N = stages.length;

  useLayoutEffect(() => {
    paint.current = ({ m, e, cur, vw, vh, mobile, dir }) => {
      const gap = mobile ? 4 : 8;
      const ax = lerp(vw * (mobile ? 0.05 : 0.12), vw * (mobile ? 0.05 : 0.055), m), aw = lerp(vw * (mobile ? 0.9 : 0.76), vw * (mobile ? 0.9 : 0.4), m);
      const base = lerp(vh, mobile ? vh : vh * 0.9, m) + (mobile ? e * vh * 0.45 : 0);
      const lo = lerp(vh * 0.05, vh * (mobile ? 0.07 : 0.14), m), hi = lerp(vh * (mobile ? 0.15 : 0.25), vh * (mobile ? 0.3 : 0.66), m);
      const sw = (aw - gap * (N - 1)) / N, slide = mobile ? 0 : -dir * e * vw * 0.22;
      const xOf = (i: number) => (dir > 0 ? ax + i * (sw + gap) : vw - ax - sw - i * (sw + gap)) + slide;
      // Under the hero the whole staircase stands. At the side, the steps not reached yet sink to stubs and rise as their stage arrives.
      const reach = (i: number) => lerp(1, easeIO(clamp01(cur - i + 1)), m);
      const hOf = (i: number) => lerp(lo, hi, i / (N - 1)) * (0.26 + 0.74 * reach(i));
      steps.current.forEach((el, i) => {
        if (!el) return;
        const h = hOf(i), k = reach(i), near = clamp01(1 - Math.abs(i - cur));
        el.style.width = `${sw}px`; el.style.height = `${h}px`;
        el.style.transform = `translate3d(${xOf(i)}px,${base - h}px,0)`;
        el.style.opacity = String(1 - e);
        el.dataset.state = near > 0.5 ? "now" : k > 0.5 ? "done" : "todo";
        if (inks.current[i]) inks.current[i]!.style.opacity = String(k);
        if (hots.current[i]) hots.current[i]!.style.opacity = String(near);
        if (names.current[i]) names.current[i]!.style.opacity = String(mobile ? 0 : clamp01(m * 2 - 1) * clamp01((h - 150) / 60));
      });
      // The arrow rides on the current step and hops to the next as it rises.
      const i0 = Math.min(N - 1, Math.floor(cur)), f = cur - i0, i1 = Math.min(N - 1, i0 + 1);
      const T = Math.max(22, Math.min(sw * 0.58, 56));
      if (token.current) {
        const x = lerp(xOf(i0), xOf(i1), f) + sw / 2 - T / 2;
        const y = lerp(base - hOf(i0), base - hOf(i1), f) - T - 7 - Math.sin(Math.PI * f) * T * 1.2;
        token.current.style.width = token.current.style.height = `${T}px`;
        token.current.style.transform = `translate3d(${x}px,${y}px,0) rotate(${dir * f * 360}deg)`;
        token.current.style.opacity = String(1 - e);
      }
      if (ground.current) {
        ground.current.style.width = `${aw + 48}px`;
        ground.current.style.transform = `translate3d(${(dir > 0 ? ax : vw - ax - aw) - 24 + slide}px,${base}px,0)`;
        ground.current.style.opacity = String(clamp01(m * 2 - 1) * (1 - e));
      }
    };
    return () => { paint.current = null; };
  }, [paint, N]);

  return (
    <>
      <span ref={ground} aria-hidden="true" className="absolute left-0 top-0 h-px" style={{ background: "var(--nc-hair)", opacity: 0 }} />
      {stages.map((s, i) => (
        <button
          key={i}
          ref={(el) => { steps.current[i] = el; }}
          type="button"
          onClick={() => go(i)}
          aria-label={`${stageLabel} ${i + 1}: ${s.name}`}
          data-state="todo"
          className="group absolute left-0 top-0 cursor-pointer overflow-hidden !rounded-b-none !rounded-t-[12px] border border-b-0 text-black/45 transition-colors duration-300 data-[state=done]:text-[var(--nc-paper)] data-[state=now]:text-[#0a0a0a] md:!rounded-t-[16px]"
          style={{ borderColor: "var(--nc-hair)", willChange: "transform,height" }}
        >
          <span ref={(el) => { inks.current[i] = el; }} aria-hidden="true" className="absolute inset-0" style={{ background: "var(--nc-ink)" }} />
          <span ref={(el) => { hots.current[i] = el; }} aria-hidden="true" className="absolute inset-0" style={{ background: ORANGE, opacity: 0 }} />
          <span dir="ltr" className="nc-mono absolute inset-x-0 top-2 text-center text-[10px] font-semibold md:top-3 md:text-[13px]">{pad2(i + 1)}</span>
          <span ref={(el) => { names.current[i] = el; }} className="nc-mono absolute bottom-4 left-1/2 -translate-x-1/2 rotate-180 whitespace-nowrap text-[11px] font-medium uppercase [writing-mode:vertical-rl]" style={{ opacity: 0 }}>{s.name}</span>
        </button>
      ))}
      <div ref={token} aria-hidden="true" className="nc-keep pointer-events-none absolute left-0 top-0 z-10 rounded-[28%] shadow-[0_10px_18px_-8px_rgba(255,107,53,.8)]" style={{ background: ORANGE, willChange: "transform" }}>
        <svg viewBox="0 0 100 100" className="h-full w-full"><path d={ARROW} fill="#fff" /></svg>
      </div>
    </>
  );
}

/* ───────── d · Shape ───────── */
const poly = (pts: [number, number][]) => `${pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}Z`;
const ring = (n: number, r: (k: number) => number, turn = -90) => poly(Array.from({ length: n }, (_, k) => { const a = ((turn + (k * 360) / n) * Math.PI) / 180; return [r(k) * Math.cos(a), r(k) * Math.sin(a)] as [number, number]; }));
// One outline per stage, all drawn around 0,0 inside a radius of 100.
const SHAPES = [
  "M0-98A98 98 0 0 1 98 0A98 98 0 0 1 0 98A98 98 0 0 1-98 0A98 98 0 0 1 0-98Z", // understand: a lens
  "M-58-90H58A32 32 0 0 1 90-58V58A32 32 0 0 1 58 90H-58A32 32 0 0 1-90 58V-58A32 32 0 0 1-58-90Z", // design: a screen
  ring(6, () => 100, 0), // build: a nut
  ring(240, (k) => 88 + 8 * Math.cos((10 * k * 2 * Math.PI) / 240)), // test: a seal of approval
  "M0-100 94-4H52V100H-52V-4H-94Z", // launch: up
  "M-36-98H36V-36H98V36H36V98H-36V36H-98V-36H-36Z", // support: a plus
  ring(24, (k) => (k % 2 ? 64 : 102)), // scale: a burst
];
const FILL = [PURPLE, ORANGE, YELLOW, ORANGE, PURPLE, ORANGE, YELLOW]; // neighbours that blend cleanly on the way
const ON = ["#fff", INK, INK, INK, "#fff", INK, INK];

function Shape({ paint, stages }: RigProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const body = useRef<SVGGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const turn = useRef<SVGGElement>(null);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  const N = stages.length;

  useLayoutEffect(() => {
    // The morphs are laid end to end on a paused timeline, one second per stage; the scroll sets where it stands.
    const ctx = gsap.context(() => {});
    let tl: gsap.core.Timeline | null = null;
    ctx.add(() => {
      tl = gsap.timeline({ paused: true });
      for (let k = 1; k < N; k++) tl.to(path.current, { morphSVG: SHAPES[k % SHAPES.length], duration: 1, ease: "none" }, k - 1).to(body.current, { attr: { fill: FILL[k % FILL.length] }, duration: 1, ease: "none" }, k - 1);
    });
    paint.current = ({ m, e, cur, vw, vh, mobile, dir }) => {
      const w = wrap.current;
      if (!w) return;
      const R0 = mobile ? Math.min(vw * 0.92, vh * 0.52) : Math.min(vh * 0.63, vw * 0.42), R1 = mobile ? Math.min(vw * 0.3, vh * 0.15) : Math.min(vh * 0.31, vw * 0.17);
      const R = lerp(R0, R1, m);
      const cx = lerp(vw / 2, mobile ? vw / 2 : vw * (dir > 0 ? 0.25 : 0.75), m) - (mobile ? 0 : dir * e * vw * 0.16);
      const cy = lerp((mobile ? 0.8 : 0.7) * vh + R0, mobile ? vh * 0.8 : vh / 2, m) + (mobile ? e * vh * 0.35 : 0);
      w.style.width = w.style.height = `${R * 2.6}px`;
      w.style.transform = `translate3d(${cx - R * 1.3}px,${cy - R * 1.3}px,0)`;
      w.style.opacity = String(1 - e);
      tl?.time(cur);
      // Each change comes with a swing, which settles upright again.
      const f = cur - Math.floor(cur);
      turn.current?.setAttribute("transform", `rotate(${dir * (Math.sin(Math.PI * f) * 28 + (1 - m) * -14)})`);
      nums.current.forEach((el, i) => {
        if (!el) return;
        const d = i - cur, o = clamp01(1 - Math.abs(d) * 2.2) * clamp01(m * 2 - 1);
        el.style.opacity = String(o);
        el.style.transform = `translate(-50%,-50%) translateY(${d * 60}%) scale(${1 - Math.abs(d) * 0.3})`;
        el.style.fontSize = `${R * 0.92}px`;
      });
    };
    return () => { paint.current = null; ctx.revert(); };
  }, [paint, N]);

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ willChange: "transform" }}>
      <svg viewBox="-130 -130 260 260" className="h-full w-full overflow-visible" style={{ filter: "drop-shadow(0 22px 26px rgba(0,0,0,.28))" }}>
        <g ref={turn}>
          {/* Two echoes of the outline, then the sticker itself with its white cut edge. */}
          <use href="#nc-shape" fill="none" transform="scale(1.26)" style={{ stroke: "var(--nc-faint)" }} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <use href="#nc-shape" fill="none" transform="scale(1.13)" style={{ stroke: "var(--nc-hair)" }} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <g ref={body} fill={FILL[0]} stroke="#fff" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke">
            <use href="#nc-shape" />
          </g>
        </g>
        <defs><path ref={path} id="nc-shape" d={SHAPES[0]} /></defs>
      </svg>
      {stages.map((_, i) => (
        <span key={i} ref={(el) => { nums.current[i] = el; }} dir="ltr" className="absolute left-1/2 top-1/2 font-medium" style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.06em", lineHeight: 1, color: ON[i % ON.length], opacity: 0 }}>{pad2(i + 1)}</span>
      ))}
    </div>
  );
}

/* ───────── e · Deck ───────── */
function Deck({ paint, stages, go, stageLabel }: RigProps) {
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const N = stages.length;

  useLayoutEffect(() => {
    paint.current = ({ m, e, cur, vw, vh, mobile, dir }) => {
      const W = Math.round(mobile ? Math.min(vw * 0.46, vh * 0.24) : Math.min(vw * 0.23, vh * 0.4)), H = Math.round(W * 1.32);
      const cx = (mobile ? vw / 2 : vw * (dir > 0 ? 0.25 : 0.75)) - (mobile ? 0 : dir * e * vw * 0.16);
      const cy = (mobile ? vh * 0.79 : vh * 0.52) + (mobile ? e * vh * 0.4 : 0);
      // Under the hero: a hand of cards fanned around a point far below the screen.
      const fanR = W * (mobile ? 2.6 : 4.6), px = vw / 2, py = vh * (mobile ? 0.86 : 0.76) + H / 2 + fanR;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const th = dir * (i - (N - 1) / 2) * (mobile ? 11 : 9.5), ta = (th * Math.PI) / 180;
        const fx = px + fanR * Math.sin(ta), fy = py - fanR * Math.cos(ta);
        // At the side: a stack. Cards still to come wait behind, stepped up and back; a card whose stage has passed is dealt off downwards.
        const d = i - cur, back = Math.max(0, d), gone = clamp01(-d);
        const sx = cx + dir * (back * W * 0.075 - gone * W * 0.75), sy = cy - back * W * 0.07 + gone * vh * 0.62;
        const rot = lerp(th, dir * (back * 3.2 - gone * 34), m), sc = lerp(1, 1 - back * 0.045, m);
        el.style.width = `${W}px`; el.style.height = `${H}px`;
        el.style.transform = `translate3d(${lerp(fx, sx, m) - W / 2}px,${lerp(fy, sy, m) - H / 2}px,0) rotate(${rot}deg) scale(${sc})`;
        const o = (1 - e) * lerp(1, 1 - clamp01((gone - 0.55) / 0.45), m);
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        el.tabIndex = Math.round(cur) === i ? 0 : -1;
        if (shades.current[i]) shades.current[i]!.style.opacity = String(m * Math.min(0.5, back * 0.11));
      });
    };
    return () => { paint.current = null; };
  }, [paint, N]);

  return (
    <>
      {stages.map((s, i) => (
        <button
          key={i}
          ref={(el) => { cards.current[i] = el; }}
          type="button"
          onClick={() => go(i)}
          aria-label={`${stageLabel} ${i + 1}: ${s.name}`}
          className="nc-keep absolute left-0 top-0 block cursor-pointer overflow-hidden !rounded-[22px] border-[4px] border-white text-start shadow-[0_22px_30px_-18px_rgba(0,0,0,.55)] md:!rounded-[30px] md:border-[5px]"
          style={{ background: tone(i).bg, color: tone(i).fg, zIndex: N - i, willChange: "transform,opacity" }}
        >
          <span className="absolute inset-0 [container-type:inline-size]">
            <span dir="ltr" aria-hidden="true" className="pointer-events-none absolute -bottom-[12cqw] end-[-5cqw] font-medium opacity-[0.16]" style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.07em", fontSize: "92cqw", lineHeight: 1 }}>{pad2(i + 1)}</span>
            <span className="relative flex h-full flex-col justify-between p-[9cqw]">
              <span className="nc-mono flex items-center justify-between gap-2 text-[max(8px,5.4cqw)] uppercase" style={{ lineHeight: 1.2 }}>
                <span className="whitespace-nowrap">{stageLabel} {pad2(i + 1)}</span>
                <span className="h-[6cqw] w-[6cqw] shrink-0 rounded-full" style={{ background: tone(i).fg }} />
              </span>
              <span className="flex flex-col gap-[3cqw]">
                <span className="nc-tight whitespace-nowrap font-medium uppercase" style={{ fontSize: "14cqw", lineHeight: 1.1 }}>{s.name}</span>
                <span className="nc-mono whitespace-nowrap text-[max(8px,5.4cqw)] uppercase opacity-70" style={{ lineHeight: 1.2 }}>{s.tag}</span>
              </span>
            </span>
          </span>
          <span ref={(el) => { shades.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: 0 }} />
        </button>
      ))}
    </>
  );
}

export const RIGS: Record<Exclude<JourneyLook, "a">, ComponentType<RigProps>> = { b: Drum, c: Stairs, d: Shape, e: Deck };
