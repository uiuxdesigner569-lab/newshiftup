import { useRef, type CSSProperties } from "react";
import { useI18n } from "@/i18n";
import { CountUp } from "@/sections/home-new/Shell";
import { INK, ORANGE, PURPLE, YELLOW, gsap, prefersReduced, useEntrance } from "@/sections/home-new/shared";

/**
 * PREVIEW: a second set of ways to show the three numbers in the About hero.
 *   i Graph       one line climbing across the space, the three numbers as the points it passes on the way up
 *   j Gauges      three dials; each needle swings up to its number and keeps trembling there
 *   k Flip board  the numbers on a split-flap board, like departures: the flaps rattle through digits and land
 *   l Bubbles     three circles sized by the number itself, drifting; they slide away from the pointer
 */

const STATS = [[100, "+"], [15, "+"], [10, "+"]] as const;
const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.05em" } as const;
const useLabels = () => useI18n().t.about.manifesto.stats as string[];
const STAGE = "relative mb-10 h-[clamp(240px,68vw,320px)] [container-type:inline-size] md:mb-14 md:h-[clamp(320px,33vw,460px)]";

/* ───────── i · Graph ───────── */
// In reading order, lowest to highest: years, industries, products. x and y are percentages of the stage.
const POINT = [
  { stat: 2, x: 22, y: 80, size: "9cqw", c: "var(--nc-ink)" },
  { stat: 1, x: 52, y: 58, size: "11cqw", c: PURPLE },
  { stat: 0, x: 92, y: 30, size: "17cqw", c: ORANGE },
];
const LINE = "M0 95 C8 92 15 85 22 80 S42 68 52 58 S80 42 92 30";
function Graph() {
  const labels = useLabels();
  const { isRTL } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    tl.fromTo("[data-grid]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.5)
      .set("[data-line]", { autoAlpha: 1 }, 0.7)
      .fromTo("[data-draw]", { clipPath: "inset(-10% 100% -10% 0%)" }, { clipPath: "inset(-10% -5% -10% 0%)", duration: 1.7, ease: "power2.inOut" }, 0.7)
      .fromTo("[data-area]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 1.2)
      .fromTo("[data-dot]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(3)", stagger: 0.45 }, 1.05)
      .fromTo("[data-val]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "ncOut", stagger: 0.45 }, 1.1)
      .fromTo("[data-tip]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(3)" }, 2.3)
      // The top point keeps sending out a ring, and the arrow nods upward.
      .add(() => {
        gsap.fromTo("[data-pulse]", { scale: 1, opacity: 0.6 }, { scale: 3.2, opacity: 0, duration: 1.6, ease: "power2.out", repeat: -1, repeatDelay: 0.5 });
        gsap.to("[data-tip]", { x: isRTL ? -5 : 5, y: -5, duration: 0.7, ease: "sine.inOut", repeat: -1, yoyo: true });
      });
  });
  return (
    <div ref={root} className={STAGE}>
      <div data-in="" data-grid="" aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(var(--nc-hair) 1px, transparent 1px)", backgroundSize: "100% 25%", borderBottom: "1px solid var(--nc-hair)" }} />
      <svg data-draw="" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" style={{ transform: isRTL ? "scaleX(-1)" : undefined }}>
        <defs><linearGradient id="st-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ORANGE} stopOpacity="0.28" /><stop offset="1" stopColor={ORANGE} stopOpacity="0" /></linearGradient></defs>
        <path data-in="" data-area="" d={`${LINE} L92 100 L0 100Z`} fill="url(#st-area)" />
        <path data-in="" data-line="" d={LINE} fill="none" stroke={ORANGE} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {POINT.map((p, i) => (
        <div key={i} className="absolute" style={{ insetInlineStart: `${p.x}%`, top: `${p.y}%` }}>
          {i === 2 && <span data-pulse="" aria-hidden="true" className="nc-keep absolute -left-[7px] -top-[7px] h-[14px] w-[14px] rounded-full" style={{ background: ORANGE }} />}
          <span data-in="" data-dot="" aria-hidden="true" className="absolute -left-[7px] -top-[7px] h-[14px] w-[14px] rounded-full border-[3px] bg-white" style={{ borderColor: p.c }} />
          {i === 2 && (
            <span data-in="" data-tip="" aria-hidden="true" className="absolute -top-[34px] block h-[26px] w-[26px]" style={{ insetInlineStart: 8, color: ORANGE }}>
              <svg viewBox="0 0 24 24" className="h-full w-full rtl:-scale-x-100"><path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          )}
          <div data-in="" data-val="" className="absolute bottom-[16px] end-[10px] whitespace-nowrap text-end">
            <p className="font-medium" style={{ ...NUM, fontSize: p.size, lineHeight: 0.9 }}><CountUp value={STATS[p.stat][0]} suffix={STATS[p.stat][1]} /></p>
            <p className="mt-[0.6cqw] text-[max(11px,2.8cqw)] font-medium leading-tight text-black/60">{labels[p.stat]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── j · Gauges ───────── */
const DIAL = [{ c: ORANGE, to: 74 }, { c: PURPLE, to: 62 }, { c: YELLOW, to: 52 }];
const ARC = "M8 54A42 42 0 0 1 92 54";
function Gauges() {
  const labels = useLabels();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    tl.fromTo("[data-dial]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut", stagger: 0.14 }, 0.6)
      .fromTo("[data-needle]", { rotation: -90, svgOrigin: "50 54" }, { rotation: (i: number) => DIAL[i].to, svgOrigin: "50 54", duration: 1.6, ease: "elastic.out(1,0.45)", stagger: 0.14 }, 1)
      .fromTo("[data-sweep]", { strokeDashoffset: 1 }, { strokeDashoffset: (i: number) => 1 - (DIAL[i].to + 90) / 180, duration: 1.1, ease: "power3.out", stagger: 0.14 }, 1)
      // At rest every needle trembles a little, like an engine idling high.
      .add(() => {
        gsap.utils.toArray<SVGElement>("[data-needle]", root.current).forEach((needle, i) => {
          gsap.to(needle, { rotation: `+=${3 + i}`, svgOrigin: "50 54", duration: 0.12 + i * 0.03, ease: "sine.inOut", repeat: -1, yoyo: true });
        });
      });
  });
  const kick = (e: { currentTarget: HTMLElement }, i: number) => {
    if (prefersReduced()) return;
    const sweep = e.currentTarget.querySelector("[data-sweep]");
    gsap.fromTo(sweep, { strokeDashoffset: 1 }, { strokeDashoffset: 1 - (DIAL[i].to + 90) / 180, duration: 0.9, ease: "power3.out", overwrite: true });
  };
  return (
    <div ref={root} className="mb-8 grid grid-cols-3 items-end gap-[4%] [container-type:inline-size] md:mb-12">
      {STATS.map(([value, suffix], i) => (
        <div key={i} data-in="" data-dial="" onMouseEnter={(e) => kick(e, i)} className="text-center">
          <svg aria-hidden="true" viewBox="0 0 100 62" className="w-full overflow-visible">
            <path d={ARC} fill="none" stroke="var(--nc-hair)" strokeWidth="7" strokeLinecap="round" />
            <path data-sweep="" d={ARC} pathLength="1" fill="none" stroke={DIAL[i].c} strokeWidth="7" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="1" />
            {Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (1 - k / 8); return <line key={k} x1={50 + 31 * Math.cos(a)} y1={54 - 31 * Math.sin(a)} x2={50 + 34 * Math.cos(a)} y2={54 - 34 * Math.sin(a)} stroke="currentColor" strokeWidth="0.8" opacity="0.4" />; })}
            <g data-needle=""><path d="M48.4 54 50 18 51.6 54Z" fill="currentColor" /></g>
            <circle cx="50" cy="54" r="4" fill="currentColor" />
          </svg>
          <p className="mt-[2.4cqw] text-[11cqw] font-medium" style={{ ...NUM, lineHeight: 1 }}><CountUp value={value} suffix={suffix} /></p>
          <p className="mt-[0.8cqw] text-[max(11px,2.9cqw)] font-medium text-black/60">{labels[i]}</p>
        </div>
      ))}
    </div>
  );
}

/* ───────── k · Flip board ───────── */
const ROWS = ["100+", "15+", "10+"];
const FLAP_C = [ORANGE, "#b79cf2", YELLOW];
function Board() {
  const labels = useLabels();
  const root = useRef<HTMLDivElement>(null);
  const rattle = (flap: HTMLElement, at: number, tl: gsap.core.Timeline) => {
    const final = flap.dataset.ch ?? "";
    const face = flap.querySelector<HTMLElement>("[data-face]")!;
    const flips = 7 + Math.floor(Math.random() * 5);
    for (let k = 0; k <= flips; k++) {
      const ch = k === flips ? final : final === "+" ? "+-×÷"[k % 4] : String((Number(final) + flips - k) % 10);
      tl.to(face, { scaleY: 0, duration: 0.045, ease: "power1.in", onComplete: () => { face.textContent = ch; } }, at + k * 0.09)
        .to(face, { scaleY: 1, duration: 0.045, ease: "power1.out" }, at + k * 0.09 + 0.045);
    }
  };
  useEntrance(root, (tl) => {
    tl.fromTo("[data-row]", { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: "ncOut", stagger: 0.12 }, 0.6);
    gsap.utils.toArray<HTMLElement>("[data-flap]", root.current).forEach((flap, i) => rattle(flap, 0.9 + i * 0.07, tl));
    // Every so often a row rattles through again.
    tl.add(() => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", root.current);
      let n = 0;
      const again = () => {
        const t = gsap.timeline({ onComplete: () => { gsap.delayedCall(3.2, again); } });
        gsap.utils.toArray<HTMLElement>("[data-flap]", rows[n % rows.length]).forEach((flap, i) => rattle(flap, i * 0.07, t));
        n++;
      };
      gsap.delayedCall(3, again);
    });
  });
  return (
    <div ref={root} className="mb-8 flex flex-col gap-[2.4cqw] [container-type:inline-size] md:mb-12">
      {ROWS.map((row, i) => (
        <div key={i} data-in="" data-row="" className="flex items-center gap-[3cqw]">
          <span dir="ltr" className="nc-mono w-[3.2ch] text-[max(9px,2.2cqw)] font-medium text-black/45">{`0${i + 1}`}</span>
          <span dir="ltr" className="flex gap-[1.2cqw]" aria-label={row} role="img">
            {row.padStart(4, " ").split("").map((ch, k) => (
              <span key={k} data-flap={ch === " " ? undefined : ""} data-ch={ch} aria-hidden="true" className="nc-keep relative flex h-[17cqw] w-[12.5cqw] items-center justify-center overflow-hidden rounded-[1.8cqw] text-[13cqw] font-medium" style={{ ...NUM, background: ch === " " ? "rgba(10,10,10,.18)" : "#0d0d0f", color: ch === "+" ? FLAP_C[i] : "#fff" }}>
                <span data-face="" className="block" style={{ lineHeight: 1 }}>{ch}</span>
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-black/70" />
              </span>
            ))}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-[2cqw] text-[max(11px,3.4cqw)] font-medium leading-tight">
            <span aria-hidden="true" className="nc-keep h-[1.6cqw] w-[1.6cqw] shrink-0 rounded-full" style={{ background: FLAP_C[i] === "#b79cf2" ? PURPLE : FLAP_C[i] }} />
            <span>{labels[i]}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ───────── l · Bubbles ───────── */
// Areas in proportion to the numbers: diameter goes with the square root (100 : 15 : 10).
const BIG = 58;
const BUB = [
  { d: BIG, at: "0%", top: "2%", bg: ORANGE, fg: INK },
  { d: BIG * Math.sqrt(0.15), at: "66%", top: "6%", bg: PURPLE, fg: "#fff" },
  { d: BIG * Math.sqrt(0.1), at: "74%", top: "58%", bg: YELLOW, fg: INK },
];
function Bubbles() {
  const labels = useLabels();
  const root = useRef<HTMLDivElement>(null);
  useEntrance(root, (tl) => {
    tl.fromTo("[data-bub]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 1, ease: "elastic.out(1,0.6)", stagger: 0.16 }, 0.6)
      .fromTo("[data-tag]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.16 }, 1.2)
      .add(() => {
        const el = root.current;
        if (!el) return;
        const drifts = gsap.utils.toArray<HTMLElement>("[data-drift]", el);
        drifts.forEach((d, i) => gsap.to(d, { x: i % 2 ? 10 : -8, y: i % 2 ? -12 : 10, duration: 2.6 + i * 0.5, ease: "sine.inOut", repeat: -1, yoyo: true }));
        // They slide away from the pointer, the small ones further.
        const push = gsap.utils.toArray<HTMLElement>("[data-bub]", el).map((b, i) => ({ b, k: [0.5, 1.2, 1.5][i], x: gsap.quickTo(b, "x", { duration: 0.7, ease: "power3.out" }), y: gsap.quickTo(b, "y", { duration: 0.7, ease: "power3.out" }) }));
        const onMove = (e: PointerEvent) => push.forEach(({ b, k, x, y }) => {
          const r = b.getBoundingClientRect();
          const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY;
          const far = Math.hypot(dx, dy), reach = r.width / 2 + 90;
          const f = far < reach ? ((reach - far) / reach) * 34 * k : 0;
          x(far ? (dx / far) * f : 0); y(far ? (dy / far) * f : 0);
        });
        const onLeave = () => push.forEach(({ x, y }) => { x(0); y(0); });
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
      });
  });
  return (
    <div ref={root} className={STAGE}>
      {STATS.map(([value, suffix], i) => {
        const b = BUB[i];
        const small = i > 0;
        return (
          <div key={i} data-drift="" className="absolute" style={{ insetInlineStart: b.at, top: b.top, width: `${b.d}cqw` }}>
            <div data-in="" data-bub="" className="nc-keep relative flex aspect-square w-full flex-col items-center justify-center rounded-full text-center" style={{ background: b.bg, color: b.fg } as CSSProperties}>
              <CountUp value={value} suffix={suffix} className="block font-medium" style={{ ...NUM, fontSize: small ? `${b.d * 0.42}cqw` : `${b.d * 0.36}cqw`, lineHeight: 1 }} />
              {!small && <span className="mt-[0.6cqw] text-[max(12px,3.4cqw)] font-medium opacity-80">{labels[i]}</span>}
            </div>
            {small && <p data-in="" data-tag="" className="mt-[1.4cqw] whitespace-nowrap text-center text-[max(11px,2.8cqw)] font-medium text-black/65">{labels[i]}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function StatLooks2({ look }: { look: "i" | "j" | "k" | "l" }) {
  return look === "i" ? <Graph /> : look === "j" ? <Gauges /> : look === "k" ? <Board /> : <Bubbles />;
}
