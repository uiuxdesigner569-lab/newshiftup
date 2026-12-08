import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PiCursorFill } from "react-icons/pi";
import { useI18n } from "@/i18n";
import { CountUp } from "@/sections/home-new/Shell";
import { INK, ORANGE, PURPLE, YELLOW, gsap, prefersReduced, useEntrance } from "@/sections/home-new/shared";

/**
 * PREVIEW: four more takes on the design-canvas idea for the three numbers in the About hero.
 *   m Draw      a cursor drags out a box for each number, and the number is typed into it
 *   n Diagram   the numbers hang off a small Shift Up node by connector lines, dashes flowing out along them
 *   o Arrange   a small toolbar lays the numbers out three ways (scattered, in a row, stacked); a cursor works it, and so can you
 *   p Zoom      the view flies across the canvas and zooms in on each number in turn, the zoom level counting in the corner
 */

const STATS = [[100, "+"], [15, "+"], [10, "+"]] as const;
const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.05em" } as const;
const useLabels = () => useI18n().t.about.manifesto.stats as string[];
const STAGE = "relative mb-10 h-[clamp(240px,68vw,320px)] [container-type:inline-size] md:mb-14 md:h-[clamp(320px,33vw,460px)]";
const DOTS: CSSProperties = { backgroundImage: "radial-gradient(var(--nc-hair) 1.2px, transparent 1.3px)", backgroundSize: "22px 22px" };
const TONE = [{ c: ORANGE, fg: INK }, { c: PURPLE, fg: "#fff" }, { c: YELLOW, fg: INK }];
// Where each number sits on the canvas: font size, and its corner from the reading side and from the top.
const OBJ = [
  { size: "25cqw", at: "0%", top: "9%" },
  { size: "16cqw", at: "68%", top: "0%" },
  { size: "19cqw", at: "34%", top: "57%" },
];
// The cursor sits in a layer that is clipped just outside the stage on phones, so its name tag can never widen the page.
const Cursor = ({ name, color = "var(--color-black)", ink = "var(--color-white)", flip }: { name: string; color?: string; ink?: string; flip?: boolean }) => (
  <span aria-hidden="true" className="pointer-events-none absolute -inset-x-4 -inset-y-12 z-30 overflow-hidden md:overflow-visible">
    <span className="absolute left-4 top-12 block h-0 w-0">
      <span data-in="" data-cur="" dir="ltr" className="absolute left-0 top-0 block h-0 w-0">
        <PiCursorFill className="absolute left-0 top-0 h-[20px] w-[20px]" style={{ color }} />
        <span className={`nc-mono absolute top-[19px] whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${flip ? "right-[-6px]" : "left-[14px]"}`} style={{ background: color, color: ink }}>{name}</span>
      </span>
    </span>
  </span>
);

/* ───────── m · Draw ───────── */
function Draw() {
  const labels = useLabels();
  const { isRTL } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const cur = el.querySelector<HTMLElement>("[data-cur]")!;
    const corner = isRTL ? "100% 0%" : "0% 0%";
    tl.fromTo("[data-canvas]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.4)
      .set(cur, { x: box.width * (isRTL ? 0.9 : 0.1), y: box.height * 1.05 }, 0)
      .fromTo(cur, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.6);
    gsap.utils.toArray<HTMLElement>("[data-obj]", el).forEach((obj) => {
      const r = obj.getBoundingClientRect();
      const a = { x: (isRTL ? r.right : r.left) - box.left, y: r.top - box.top };
      const b = { x: (isRTL ? r.left : r.right) - box.left, y: r.bottom - box.top };
      const q = gsap.utils.selector(obj);
      tl.set(obj, { autoAlpha: 1 })
        .to(cur, { ...a, duration: 0.45, ease: "power3.inOut" })
        .to(cur, { scale: 0.8, duration: 0.08 })
        .fromTo(q("[data-drag]"), { autoAlpha: 1, scaleX: 0, scaleY: 0, transformOrigin: corner }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "power2.inOut" })
        .to(cur, { ...b, duration: 0.45, ease: "power2.inOut" }, "<")
        .to(cur, { scale: 1, duration: 0.1 })
        .fromTo(q("[data-typed]"), { clipPath: "inset(-10% 100% -10% 0%)" }, { clipPath: "inset(-10% 0% -10% 0%)", duration: 0.35, ease: "steps(4)" }, "<")
        .fromTo(q("[data-handle]"), { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.03 }, "<0.2")
        .fromTo(q("[data-tag]"), { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, "<");
    });
    // Done drawing: the cursor steps aside and idles.
    tl.to(cur, { x: box.width * (isRTL ? 0.14 : 0.8), y: box.height * 0.5, duration: 0.8, ease: "power3.inOut" })
      .add(() => { gsap.to(cur, { x: "+=10", y: "-=8", duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true }); });
  });
  const corners = ["-left-[5px] -top-[5px]", "-right-[5px] -top-[5px]", "-bottom-[5px] -left-[5px]", "-bottom-[5px] -right-[5px]"];
  return (
    <div ref={root} className={STAGE}>
      <span data-in="" data-canvas="" aria-hidden="true" className="absolute -inset-3 rounded-[18px]" style={{ ...DOTS, maskImage: "radial-gradient(ellipse at center, #000 55%, transparent 100%)" }} />
      {STATS.map(([value, suffix], i) => (
        <div key={i} data-in="" data-obj="" className="absolute px-[1.4cqw] py-[0.5cqw]" style={{ insetInlineStart: OBJ[i].at, top: OBJ[i].top }}>
          <p dir="ltr" data-typed="" className="font-medium" style={{ ...NUM, fontSize: OBJ[i].size, lineHeight: 0.92 }}>{value}{suffix}</p>
          <span data-drag="" aria-hidden="true" className="pointer-events-none invisible absolute inset-0 border-[1.5px] border-dashed" style={{ borderColor: TONE[i].c, background: `color-mix(in srgb, ${TONE[i].c} 9%, transparent)` }}>
            {corners.map((at) => <span key={at} data-handle="" className={`absolute h-[9px] w-[9px] border-[1.5px] bg-white ${at}`} style={{ borderColor: TONE[i].c }} />)}
          </span>
          <span data-tag="" className="nc-keep nc-mono invisible absolute start-0 top-full mt-1.5 whitespace-nowrap rounded-[5px] px-2 py-1 text-[max(10px,2.4cqw)] font-medium uppercase" style={{ background: TONE[i].c, color: TONE[i].fg }}>{labels[i]}</span>
        </div>
      ))}
      <Cursor name="design" />
    </div>
  );
}

/* ───────── n · Diagram ───────── */
// A small tree: the node on the reading side, and a branch out to each number.
// Percentages of the stage, from the reading side; `y` is the number's vertical centre, `x` where its branch ends.
const NODE = { x: 10, y: 50 };
const LINK = [{ x: 28, y: 19, size: "21cqw" }, { x: 44, y: 52, size: "15cqw" }, { x: 30, y: 84, size: "15cqw" }];
function Diagram() {
  const labels = useLabels();
  const { isRTL } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    const from = `${NODE.x}% ${NODE.y}%`; // in the drawing's own space, so the same either way round
    tl.fromTo("[data-canvas]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.4)
      .fromTo("[data-node]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.6)
      .fromTo("[data-wires]", { autoAlpha: 1, clipPath: `circle(0% at ${from})` }, { clipPath: `circle(60% at ${from})`, duration: 1, ease: "power2.out" }, 0.9)
      .fromTo("[data-end]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(3)", stagger: 0.12 }, 1.3)
      .fromTo("[data-obj]", { autoAlpha: 0, x: isRTL ? 26 : -26 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut", stagger: 0.12 }, 1.35)
      // Then the dashes keep flowing out from the node, and the node breathes.
      .add(() => {
        gsap.to("[data-wire]", { strokeDashoffset: -22, duration: 0.9, ease: "none", repeat: -1 });
        gsap.fromTo("[data-halo]", { scale: 1, opacity: 0.5 }, { scale: 2.2, opacity: 0, duration: 1.8, ease: "power2.out", repeat: -1, repeatDelay: 0.4 });
      });
  });
  const glow = (i: number, on: boolean) => {
    if (prefersReduced() || !root.current) return;
    gsap.to(root.current.querySelectorAll("[data-wire]")[i], { strokeWidth: on ? 3.5 : 1.8, duration: 0.25 });
    gsap.to(root.current.querySelectorAll("[data-end]")[i], { scale: on ? 1.7 : 1, duration: 0.3, ease: "back.out(3)" });
  };
  return (
    <div ref={root} className={STAGE}>
      <span data-in="" data-canvas="" aria-hidden="true" className="absolute -inset-3 rounded-[18px]" style={{ ...DOTS, maskImage: "radial-gradient(ellipse at center, #000 55%, transparent 100%)" }} />
      <svg data-in="" data-wires="" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" style={{ transform: isRTL ? "scaleX(-1)" : undefined }}>
        {LINK.map((l, i) => {
          const mx = (NODE.x + l.x) / 2;
          return <path key={i} data-wire="" d={`M${NODE.x} ${NODE.y} C${mx} ${NODE.y} ${mx} ${l.y} ${l.x} ${l.y}`} fill="none" stroke={TONE[i].c} strokeWidth="1.8" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      {LINK.map((l, i) => <span key={i} data-in="" data-end="" aria-hidden="true" className="nc-keep absolute -ml-[5px] -mt-[5px] h-[10px] w-[10px] rounded-full" style={{ left: `${isRTL ? 100 - l.x : l.x}%`, top: `${l.y}%`, background: TONE[i].c }} />)}
      <div className="absolute z-10" style={{ left: `${isRTL ? 100 - NODE.x : NODE.x}%`, top: `${NODE.y}%` }}>
        <span data-halo="" aria-hidden="true" className="absolute -left-[26px] -top-[26px] h-[52px] w-[52px] rounded-full border border-black/40" />
        <span data-in="" data-node="" className="nc-mono absolute left-0 top-0 flex h-[36px] -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap rounded-full bg-black px-3.5 text-[10px] font-medium uppercase text-white md:text-[11px]" dir="ltr">Shift Up</span>
      </div>
      {LINK.map((l, i) => (
        <div key={i} className="absolute -translate-y-1/2" style={{ insetInlineStart: `${l.x + 3}%`, top: `${l.y}%` }}>
          <div data-in="" data-obj="" onMouseEnter={() => glow(i, true)} onMouseLeave={() => glow(i, false)} className="flex items-end gap-[2cqw]">
            <p className="font-medium" style={{ ...NUM, fontSize: l.size, lineHeight: 0.92 }}><CountUp value={STATS[i][0]} suffix={STATS[i][1]} /></p>
            <p className="mb-[1.4cqw] whitespace-nowrap text-[max(11px,2.7cqw)] font-medium text-black/60" style={{ lineHeight: 1.2 }}>{labels[i]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── o · Arrange ───────── */
const MODES = { en: ["Scatter", "Row", "Stack"], ar: ["حرّ", "صفّ", "عمود"] };
// For each layout: every number's place (fractions of the stage, from the reading side) and its scale.
const LAYOUT = [
  [{ x: 0, y: 0.2, s: 1.55 }, { x: 0.66, y: 0.2, s: 1 }, { x: 0.36, y: 0.66, s: 1.2 }],
  [{ x: 0, y: 0.44, s: 1.15 }, { x: 0.43, y: 0.44, s: 1.15 }, { x: 0.72, y: 0.44, s: 1.15 }],
  [{ x: 0.04, y: 0.16, s: 0.95 }, { x: 0.04, y: 0.44, s: 0.95 }, { x: 0.04, y: 0.72, s: 0.95 }],
];
function Arrange() {
  const labels = useLabels();
  const { isRTL, lang } = useI18n();
  const modes = MODES[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState(0);
  const live = useRef({ mode: 0, hold: 0, ready: false });

  const place = (m: number, instant = false) => {
    const el = root.current;
    if (!el) return;
    const W = el.offsetWidth, H = el.offsetHeight;
    gsap.utils.toArray<HTMLElement>("[data-obj]", el).forEach((obj, i) => {
      const p = LAYOUT[m][i];
      const x = isRTL ? W - p.x * W - obj.offsetWidth * p.s : p.x * W;
      gsap.to(obj, { x, y: p.y * H, scale: p.s, duration: instant ? 0 : 0.9, ease: "power4.inOut", delay: instant ? 0 : i * 0.06, overwrite: true });
      gsap.to(obj.querySelector("[data-side]"), { autoAlpha: m === 2 ? 1 : 0, duration: 0.3, delay: m === 2 && !instant ? 0.5 : 0, overwrite: true });
      gsap.to(obj.querySelector("[data-under]"), { autoAlpha: m === 2 ? 0 : 1, duration: 0.3, overwrite: true });
    });
  };
  const go = (m: number, byUser = false) => {
    live.current.mode = m;
    if (byUser) live.current.hold = Date.now() + 9000;
    setMode(m);
    place(m, prefersReduced());
  };

  useEntrance(root, (tl) => {
    place(0, true);
    if (root.current) gsap.set(root.current.querySelector("[data-cur]"), { x: root.current.offsetWidth * (isRTL ? 0.14 : 0.86), y: root.current.offsetHeight * 0.6 });
    tl.fromTo("[data-canvas]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.4)
      .fromTo("[data-bar]", { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "back.out(2)" }, 0.6)
      .fromTo("[data-inner]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut", stagger: 0.12 }, 0.8)
      .fromTo("[data-cur]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.4)
      .add(() => { live.current.ready = true; });
  });
  // The cursor goes to the next button, presses it, and the numbers take the new layout. It waits while you use the toolbar yourself.
  useEffect(() => {
    if (prefersReduced()) return undefined;
    const timer = window.setInterval(() => {
      const el = root.current;
      if (!el || !live.current.ready || Date.now() < live.current.hold) return;
      const next = (live.current.mode + 1) % LAYOUT.length;
      const btn = el.querySelectorAll<HTMLElement>("[data-mode]")[next], cur = el.querySelector<HTMLElement>("[data-cur]");
      if (!btn || !cur) return;
      const box = el.getBoundingClientRect(), r = btn.getBoundingClientRect();
      gsap.timeline()
        .to(cur, { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, duration: 0.7, ease: "power3.inOut" })
        .to(cur, { scale: 0.78, duration: 0.09 })
        .add(() => go(next))
        .to(cur, { scale: 1, duration: 0.3, ease: "back.out(3)" });
    }, 3600);
    const onResize = () => place(live.current.mode, true);
    window.addEventListener("resize", onResize);
    return () => { window.clearInterval(timer); window.removeEventListener("resize", onResize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRTL]);

  return (
    <div ref={root} className={STAGE}>
      <span data-in="" data-canvas="" aria-hidden="true" className="absolute -inset-3 rounded-[18px]" style={{ ...DOTS, maskImage: "radial-gradient(ellipse at center, #000 55%, transparent 100%)" }} />
      <div data-in="" data-bar="" className="nc-keep absolute end-0 top-0 z-20 flex gap-1 rounded-full bg-[#111] p-1 shadow-[0_14px_26px_-14px_rgba(0,0,0,.6)]">
        {modes.map((m, k) => (
          <button key={m} type="button" data-mode="" aria-pressed={mode === k} onClick={() => go(k, true)} className="nc-mono cursor-pointer !rounded-full px-3 py-1.5 text-[10px] font-medium uppercase transition-colors duration-200 md:text-[11px]" style={{ background: mode === k ? ORANGE : "transparent", color: mode === k ? INK : "#fff" }}>{m}</button>
        ))}
      </div>
      {STATS.map(([value, suffix], i) => (
        <div key={i} data-obj="" className="absolute left-0 top-0 w-max" style={{ transformOrigin: isRTL ? "100% 0%" : "0% 0%", willChange: "transform" }}>
          <div data-in="" data-inner="" className="relative">
            <p className="font-medium" style={{ ...NUM, fontSize: "16cqw", lineHeight: 0.92 }}><CountUp value={value} suffix={suffix} /></p>
            <p data-under="" className="absolute start-[0.6cqw] top-full mt-[0.6cqw] flex items-center gap-1.5 whitespace-nowrap text-[max(10px,2.4cqw)] font-medium text-black/60"><span aria-hidden="true" className="nc-keep h-2 w-2 rounded-full" style={{ background: TONE[i].c }} />{labels[i]}</p>
            <p data-side="" className="invisible absolute start-full top-1/2 ms-[3cqw] flex -translate-y-1/2 items-center gap-2 whitespace-nowrap text-[max(12px,3.6cqw)] font-medium"><span aria-hidden="true" className="nc-keep h-2.5 w-2.5 rounded-full" style={{ background: TONE[i].c }} />{labels[i]}</p>
          </div>
        </div>
      ))}
      <Cursor name="design" color={PURPLE} ink="#fff" flip={!isRTL} />
    </div>
  );
}

/* ───────── p · Zoom ───────── */
// Where the view goes: the centre it looks at (fractions of the stage, from the reading side) and how far it zooms in.
const SHOTS = [{ x: 0.5, y: 0.5, s: 1 }, { x: 0.27, y: 0.3, s: 1.7 }, { x: 0.82, y: 0.16, s: 2.5 }, { x: 0.5, y: 0.74, s: 2.2 }];
function Zoom() {
  const labels = useLabels();
  const { isRTL } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);
  const fly = () => {
    const el = root.current;
    if (!el) return;
    loop.current?.kill();
    const world = el.querySelector<HTMLElement>("[data-world]")!, badge = el.querySelector<HTMLElement>("[data-zoom]")!;
    const W = el.offsetWidth, H = el.offsetHeight;
    const cam = { x: 0.5, y: 0.5, s: 1 };
    const render = () => {
      const fx = isRTL ? 1 - cam.x : cam.x;
      gsap.set(world, { x: W / 2 - fx * W * cam.s, y: H / 2 - cam.y * H * cam.s, scale: cam.s });
      badge.textContent = `${Math.round(cam.s * 100)}%`;
    };
    render();
    const tl = gsap.timeline({ repeat: -1, delay: 0.8, onUpdate: render });
    SHOTS.forEach((_, k) => { const to = SHOTS[(k + 1) % SHOTS.length]; tl.to(cam, { ...to, duration: 1.5, ease: "power3.inOut" }, k === 0 ? 0 : ">1.5"); });
    tl.to({}, { duration: 1.2 });
    loop.current = tl;
  };
  useEntrance(root, (tl) => {
    tl.fromTo("[data-view]", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "ncOut" }, 0.5)
      .fromTo("[data-obj]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "ncOut", stagger: 0.12 }, 0.8)
      .add(fly, 1.8);
  });
  useEffect(() => {
    const onResize = () => { if (loop.current) fly(); };
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); loop.current?.kill(); loop.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRTL]);
  return (
    <div ref={root} className={STAGE}>
      <div data-in="" data-view="" className="absolute inset-0 overflow-hidden rounded-[20px] border" style={{ borderColor: "var(--nc-hair)" }}>
        <div data-world="" className="absolute inset-0" style={{ transformOrigin: "0 0", willChange: "transform" }}>
          <span aria-hidden="true" className="absolute -inset-[150%]" style={DOTS} />
          {STATS.map(([value, suffix], i) => (
            <div key={i} data-in="" data-obj="" className="absolute" style={{ insetInlineStart: `calc(${OBJ[i].at} + 3%)`, top: `calc(${OBJ[i].top} + 5%)` }}>
              <p className="font-medium" style={{ ...NUM, fontSize: `calc(${OBJ[i].size} * 0.88)`, lineHeight: 0.92 }}><CountUp value={value} suffix={suffix} /></p>
              <p className="mt-[0.6cqw] flex items-center gap-[1cqw] whitespace-nowrap text-[max(10px,2.5cqw)] font-medium text-black/65"><span aria-hidden="true" className="nc-keep h-[1.2cqw] w-[1.2cqw] rounded-full" style={{ background: TONE[i].c }} />{labels[i]}</p>
            </div>
          ))}
        </div>
        <span aria-hidden="true" dir="ltr" className="nc-keep nc-mono absolute bottom-2.5 end-2.5 flex items-center gap-2 rounded-full bg-[#111] px-3 py-1.5 text-[10px] font-medium text-white"><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} /><span data-zoom="">100%</span></span>
      </div>
    </div>
  );
}

export function StatLooks3({ look }: { look: "m" | "n" | "o" | "p" }) {
  return look === "m" ? <Draw /> : look === "n" ? <Diagram /> : look === "o" ? <Arrange /> : <Zoom />;
}
