import { useEffect, useRef } from "react";
import { useI18n } from "@/i18n";
import { RIGS, type Frame, type JourneyLook } from "./Rigs";
import { GoMark, INK, ORANGE, PURPLE, YELLOW, clamp01, easeIO, gsap, lerp, pad2, prefersReduced, scramble, useCopy, useEntrance, useGSAP, Rise, SectionTag } from "./shared";

/**
 * The opening of the page: the hero, then a pinned walk through the seven stages of
 * "How we build". A large dial sits under the hero; as you scroll it swings to the side,
 * and each stage clicks past the needle while its text swaps in beside it.
 * One ScrollTrigger scrubs the whole thing: its progress is turned into every position on
 * screen in `render`, and GSAP writes the values (quickSetter-style, straight to styles).
 */

const STEP = 18; // degrees between two stages on the dial
const P0 = 0.15; // scroll position where stage 1 is settled
const P1 = 0.9; // scroll position where the last stage ends
const UNIT = 500; // dial radius in SVG units

const SPARK = "M50 0C54 34 66 46 100 50C66 54 54 66 50 100C46 66 34 54 0 50C34 46 46 34 50 0Z";
const DEEP = "#43226b"; // outline of the purple pieces
const RUST = "#c9471a"; // outline of the orange pieces

/** A sticker: its drawing gets a white die-cut edge (the filter) and a soft shadow, pops in on arrival and leans on hover. */
function Sticker({ fly, className, float, tilt = 0, children, viewBox }: { fly: string; className: string; float?: string; tilt?: number; children: React.ReactNode; viewBox: string }) {
  return (
    <div data-fly={fly} className={`pointer-events-auto absolute ${className}`}>
      <div data-in="" data-pop="">
        <div className="nc-sticker" style={float ? { animation: float } : undefined}>
          <svg viewBox={viewBox} className="block w-full overflow-visible" style={{ rotate: `${tilt}deg`, filter: "drop-shadow(0 10px 12px rgba(0,0,0,.2))" }} aria-hidden="true">
            <g filter="url(#nc-diecut)">{children}</g>
          </svg>
        </div>
      </div>
    </div>
  );
}

/** A drawing for one of the two big stickers: its box, lean, width classes and the SVG content. */
export type StickerArt = { viewBox: string; tilt: number; size: string; art: React.ReactNode };
// The two big stickers are sized from the window, so they fill the sides of the hero on any screen. On tablets they sit
// higher, beside the headline, because the paragraph under it is as wide as the gap between them. On phones
// all of them gather in the band between the button and the dial.
export const BIG = { start: "w-[clamp(104px,12vw,230px)]", end: "w-[clamp(98px,11vw,212px)]" };

const EDGE = { strokeWidth: 6.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Runs a drawing's own loop once it is on the page. Text inside is code, so it stays left to right in an Arabic page. */
function Art({ loop, children }: { loop: () => void; children: React.ReactNode }) {
  const ref = useRef<SVGGElement>(null);
  useGSAP(() => { if (!prefersReduced()) loop(); }, { scope: ref });
  return <g ref={ref} style={{ direction: "ltr" }}>{children}</g>;
}

/** The code tag: two brackets that breathe around a slash. */
function Tag() {
  return (
    <Art loop={() => {
      const sway = { duration: 0.9, ease: "sine.inOut", repeat: -1, yoyo: true };
      gsap.to("[data-l]", { x: -7, ...sway });
      gsap.to("[data-r]", { x: 7, ...sway });
      gsap.to("[data-s]", { rotation: 9, transformOrigin: "50% 50%", ...sway });
    }}>
      <rect x="12" y="14" width="156" height="142" rx="48" fill={PURPLE} stroke={DEEP} {...EDGE} />
      <path data-l="" d="M68 54 38 85l30 31" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path data-r="" d="M112 54l30 31-30 31" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path data-s="" d="M101 44 79 126" fill="none" stroke={ORANGE} strokeWidth="15" strokeLinecap="round" />
    </Art>
  );
}

/** A browser on localhost: the page hot-reloads while it is being built. */
function Browser() {
  const press = { scale: 1.18, transformOrigin: "50% 50%", duration: 0.16, ease: "power2.out", yoyo: true, repeat: 1 };
  return (
    <Art loop={() => {
      gsap.timeline({ repeat: -1, repeatDelay: 1.3, delay: 1.6, defaults: { duration: 0.01 } })
        .to("[data-block]", { fill: YELLOW }).to("[data-b1]", { attr: { width: 54 } }, "<").to("[data-b2]", { attr: { width: 84 } }, "<").to("[data-btn]", press, "<")
        .to("[data-block]", { fill: PURPLE }, "+=1.3").to("[data-b1]", { attr: { width: 84 } }, "<").to("[data-b2]", { attr: { width: 60 } }, "<").to("[data-btn]", press, "<");
    }}>
      <rect x="10" y="12" width="200" height="146" rx="22" fill="#fff" stroke={RUST} {...EDGE} />
      <path d="M10 52V34a22 22 0 0 1 22-22h156a22 22 0 0 1 22 22v18Z" fill={ORANGE} stroke={RUST} {...EDGE} />
      <circle cx="32" cy="32" r="5.5" fill="#fff" /><circle cx="48" cy="32" r="5.5" fill="#fff" />
      <rect x="62" y="21" width="132" height="22" rx="11" fill="#fff" />
      <text x="128" y="36.6" textAnchor="middle" fill={INK} fontSize="12.5" fontWeight="600" style={{ fontFamily: "var(--nc-mono)" }}>localhost:3000</text>
      <rect data-block="" x="26" y="68" width="70" height="74" rx="11" fill={PURPLE} />
      <rect data-b1="" x="108" y="70" width="84" height="12" rx="6" fill={INK} />
      <rect data-b2="" x="108" y="92" width="60" height="10" rx="5" fill="#d8d3ce" />
      <rect x="108" y="108" width="72" height="10" rx="5" fill="#d8d3ce" />
      <rect data-btn="" x="108" y="126" width="50" height="17" rx="8.5" fill={ORANGE} />
    </Art>
  );
}

const TAG: StickerArt = { viewBox: "0 0 180 170", tilt: -8, size: BIG.start, art: <Tag /> };
const BROWSER: StickerArt = { viewBox: "0 0 220 170", tilt: 8, size: "w-[clamp(108px,13.4vw,258px)]", art: <Browser /> };

/**
 * The hero's stickers, all from a developer's world: the code tag, a browser on localhost, two sparks and
 * the turning seal. The brackets breathe, the page in the browser hot-reloads, the sparks twinkle.
 * `start` and `end` swap the two big ones for other drawings, which is how alternatives are tried in place.
 */
function Stickers({ start, end }: { start?: StickerArt; end?: StickerArt }) {
  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id="nc-diecut" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius="4.5" result="fat" />
            <feGaussianBlur in="fat" stdDeviation="1.4" result="soft" />
            <feComponentTransfer in="soft" result="edge"><feFuncA type="linear" slope="14" intercept="-5" /></feComponentTransfer>
            <feFlood floodColor="#fff" />
            <feComposite in2="edge" operator="in" result="white" />
            <feMerge><feMergeNode in="white" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
      </svg>

      {/* The code tag, and a browser on localhost: what a developer looks at all day. */}
      <Sticker fly="-1.2,-0.8" className={`start-[7%] top-[19%] max-md:start-[4%] max-md:top-[max(51%,390px)] lg:top-[28%] ${(start ?? TAG).size}`} float="ncFloat 5.2s ease-in-out infinite alternate" tilt={(start ?? TAG).tilt} viewBox={(start ?? TAG).viewBox}>{(start ?? TAG).art}</Sticker>
      <Sticker fly="1.3,-0.7" className={`end-[7%] top-[15%] max-md:end-[4%] max-md:top-[max(48%,370px)] lg:top-[23%] ${(end ?? BROWSER).size}`} float="ncFloat 6s -2s ease-in-out infinite alternate" tilt={(end ?? BROWSER).tilt} viewBox={(end ?? BROWSER).viewBox}>{(end ?? BROWSER).art}</Sticker>

      <Sticker fly="-1.4,0.3" className="start-[3.4%] top-[59%] w-[40px] max-md:top-[10%] md:w-[clamp(54px,4.8vw,92px)]" float="ncTwinkle 3.4s -1s ease-in-out infinite" viewBox="-10 -10 120 120">
        <path d={SPARK} fill={PURPLE} stroke={DEEP} strokeWidth="6" strokeLinejoin="round" />
      </Sticker>
      <Sticker fly="-0.9,0.9" className="start-[16.8%] top-[61%] w-[clamp(96px,7.8vw,150px)] max-md:start-[calc(50%-34px)] max-md:top-[max(61%,460px)] max-md:w-[68px]" viewBox="-4 -4 108 108">
        <circle cx="50" cy="50" r="48" fill={INK} />
        <circle cx="50" cy="50" r="41" fill="none" stroke="#fff" strokeWidth="1" opacity=".6" />
        <defs><path id="nc-seal" d="M50 50m-31 0a31 31 0 1 1 62 0a31 31 0 1 1 -62 0" /></defs>
        <g style={{ transformOrigin: "50px 50px", animation: "ncSpin 16s linear infinite" }}>
          <text fill="#fff" fontSize="9.6" fontWeight="600" letterSpacing="2.2" style={{ fontFamily: "var(--nc-mono)" }}>
            <textPath href="#nc-seal">SHIFT UP · SOFTWARE · SHIFT UP · SOFTWARE ·</textPath>
          </text>
        </g>
        <path d="M50 34l15 17h-9v15H44V51h-9z" fill={ORANGE} />
      </Sticker>
      <Sticker fly="1.2,0.6" className="end-[16.8%] top-[57%] w-[44px] max-md:end-[6%] max-md:top-[8%] md:w-[clamp(58px,5.3vw,100px)]" float="ncTwinkle 4s -2.2s ease-in-out infinite" viewBox="-10 -10 120 120">
        <path d={SPARK} fill={ORANGE} stroke={RUST} strokeWidth="6" strokeLinejoin="round" />
      </Sticker>
    </>
  );
}

/** `look` swaps the dial for another instrument driven by the same scroll (see Rigs), which is how alternatives are tried in place. */
export function Journey({ stickers, look = "a" }: { stickers?: { start?: StickerArt; end?: StickerArt }; look?: JourneyLook }) {
  const { t, isRTL } = useI18n();
  const c = useCopy();
  const stages = t.engine.stages;
  const N = stages.length;

  const Rig = look === "a" ? null : RIGS[look];
  const paintRef = useRef<((f: Frame) => void) | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const morphRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const nowRef = useRef<HTMLSpanElement>(null);
  const nextRef = useRef<HTMLSpanElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const tagRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const chapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const dialNames = [stages[0], stages[1], stages[4], stages[N - 1]].map((s) => s.name);

  const scrollToStage = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const p = i < 0 ? 0 : P0 + ((i + 0.35) / N) * (P1 - P0);
    const top = el.getBoundingClientRect().top + window.scrollY + total * p;
    if (prefersReduced()) window.scrollTo(0, top);
    else gsap.to(window, { scrollTo: { y: top, autoKill: true }, duration: 1.1, ease: "power3.inOut" });
  };

  useEffect(() => {
    const section = sectionRef.current, stage = stageRef.current, hero = heroRef.current, dial = dialRef.current;
    const ring = ringRef.current, needle = needleRef.current, panel = panelRef.current, morph = morphRef.current;
    if (!section || !stage || !hero || !panel || !morph) return;
    const reduced = prefersReduced();
    const dir = isRTL ? -1 : 1;
    let vw = 0, vh = 0, R = 0, D = 0, mobile = false;
    let c0x = 0, c0y = 0, c1x = 0, c1y = 0, beta1 = 0, tagOff = 0;
    let pill = { x: 0, y: 0, w: 0, h: 0 };
    let p = 0, idx = -1, stopScramble = () => {};
    const flyEls = Array.from(flyRef.current?.querySelectorAll<HTMLElement>("[data-fly]") ?? []);
    const flyVec = flyEls.map((el) => (el.dataset.fly ?? "0,0").split(",").map(Number));

    const measure = () => {
      vw = stage.clientWidth; vh = stage.clientHeight; mobile = vw < 768;
      R = mobile ? Math.min(vw * 0.92, vh * 0.52) : Math.min(vh * 0.63, vw * 0.42);
      D = R * 2.4; tagOff = mobile ? 40 : 62;
      if (dial) dial.style.width = dial.style.height = `${D}px`;
      c0x = vw / 2; c0y = (mobile ? 0.8 : 0.68) * vh + R;
      c1x = mobile ? vw / 2 : isRTL ? vw - (0.36 * vw - R) : 0.36 * vw - R;
      c1y = mobile ? 0.64 * vh + R : vh / 2;
      beta1 = mobile ? -90 : isRTL ? -180 : 0;
    };

    const render = (v: number) => {
      const k1 = clamp01((v - 0.012) / 0.06);
      const m = easeIO(clamp01((v - 0.03) / 0.125));
      const e = easeIO(clamp01((v - 0.9) / 0.06));
      const u = clamp01((v - P0) / (P1 - P0)) * N;
      const i0 = Math.min(N - 1, Math.floor(u));
      const cur = i0 < N - 1 ? i0 + easeIO(clamp01((u - i0 - 0.7) / 0.3)) : N - 1;
      const beta = lerp(-90, beta1, m);
      const cx = lerp(c0x, c1x, m) - (mobile ? 0 : dir * e * vw * 0.14);
      const cy = lerp(c0y, c1y, m) + (mobile ? e * vh * 0.3 : 0);
      const sRect = stage.getBoundingClientRect();

      // Hero copy and stickers leave first.
      hero.style.opacity = String(1 - k1);
      hero.style.transform = `translate3d(0,${-60 * k1}px,0)`;
      hero.style.filter = k1 > 0.01 ? `blur(${10 * k1}px)` : "none";
      hero.style.visibility = k1 >= 1 ? "hidden" : "visible";
      flyEls.forEach((el, i) => {
        el.style.translate = `${flyVec[i][0] * dir * k1 * 150}px ${flyVec[i][1] * k1 * 150}px`;
        el.style.opacity = String(1 - k1);
        el.style.visibility = k1 >= 1 ? "hidden" : "visible";
      });
      if (k1 === 0 && pillRef.current) {
        const r = pillRef.current.getBoundingClientRect();
        pill = { x: r.left - sRect.left, y: r.top - sRect.top, w: r.width, h: r.height };
      }

      // Another instrument in the dial's place paints itself from the same numbers.
      if (!dial || !ring || !needle) paintRef.current?.({ v, m, e, cur, vw, vh, mobile, dir });
      else {
      // Dial: swings from under the hero to the side, turning a quarter on the way.
      dial.style.transform = `translate3d(${cx - D / 2}px,${cy - D / 2}px,0)`;
      dial.style.opacity = mobile ? String(1 - e) : "1"; // on phones the dial would ride up through the next section
      ring.setAttribute("transform", `rotate(${beta - dir * cur * STEP})`);
      needle.setAttribute("transform", `rotate(${beta})`);
      const show = clamp01((m - 0.5) / 0.5);
      tagRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - cur;
        const a = ((beta + dir * d * STEP) * Math.PI) / 180;
        const o = show * clamp01(1.3 - Math.abs(d) * 0.3) * (mobile ? 1 - e : 1);
        const near = clamp01(1 - Math.abs(d));
        el.style.transform = `translate3d(${cx + (R + tagOff) * Math.cos(a)}px,${cy + (R + tagOff) * Math.sin(a)}px,0) translate(-50%,-50%) rotate(${dir * d * STEP * (mobile ? 1 : 0.8)}deg) scale(${0.9 + near * 0.28})`;
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      labelRefs.current.forEach((el, j) => {
        if (!el) return;
        const off = [-2, -1, 1, 2][j] * 19 * dir;
        const a = ((beta + off) * Math.PI) / 180;
        const o = clamp01(1 - m * 3);
        el.style.transform = `translate3d(${cx + (R - 46) * Math.cos(a)}px,${cy + (R - 46) * Math.sin(a)}px,0) translate(-50%,-50%) rotate(${beta + off + 90}deg)`;
        el.style.opacity = String(o * 0.6);
      });
      }

      // Stage copy.
      const pr = clamp01((m - 0.55) / 0.45);
      const po = pr * (1 - e);
      panel.style.opacity = String(po);
      panel.style.visibility = po < 0.01 ? "hidden" : "visible";
      panel.style.transform = mobile ? `translate3d(0,${(1 - pr) * 30 - e * 40}px,0)` : `translate3d(${dir * ((1 - pr) * 50 + e * vw * 0.3)}px,0,0)`;
      chapRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - cur;
        const o = clamp01(1 - Math.abs(d) * 1.9);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0,${d * 44}px,0)`;
        el.style.filter = o < 0.99 ? `blur(${Math.min(8, Math.abs(d) * 7)}px)` : "none";
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      fillRefs.current.forEach((el, i) => { if (el) el.style.transform = `scaleX(${clamp01(u - i).toFixed(4)})`; });
      const now = Math.round(cur);
      if (now !== idx) {
        idx = now;
        stepRefs.current.forEach((el, i) => { if (el) el.dataset.state = i < idx ? "done" : i === idx ? "now" : "todo"; });
        if (nowRef.current) {
          nowRef.current.textContent = pad2(idx + 1);
          if (!prefersReduced()) gsap.fromTo(nowRef.current, { yPercent: 80 }, { yPercent: 0, duration: 0.45, ease: "ncOut", overwrite: true });
        }
        tagRefs.current.forEach((el, i) => { if (el) el.tabIndex = i === idx ? 0 : -1; });
        if (nextRef.current) {
          stopScramble();
          const last = idx === N - 1;
          nextRef.current.dataset.last = last ? "1" : "0";
          stopScramble = scramble(nextRef.current, (last ? t.headings.services.eyebrow : stages[idx + 1].name).toUpperCase(), 0.5);
        }
      }

      // The purple pill from the headline shrinks into the bullet beside the stage title.
      const km = easeIO(clamp01((v - 0.015) / 0.14));
      if (v < 0.008 || !anchorRef.current) morph.style.opacity = "0";
      else {
        const a = anchorRef.current.getBoundingClientRect();
        const w = lerp(pill.w, a.width, km), h = lerp(pill.h, a.height, km);
        const x = lerp(pill.x, a.left - sRect.left, km), y = lerp(pill.y - 60 * k1 * (1 - km), a.top - sRect.top, km);
        morph.style.opacity = String(1 - e);
        morph.style.width = `${w}px`; morph.style.height = `${h}px`;
        morph.style.transform = `translate3d(${x}px,${y}px,0)`;
      }
    };

    measure();
    render(0);
    // The tween only carries the smoothed 0…1 value; `render` turns it into the whole scene.
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: () => { p = state.p; render(p); },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: reduced ? true : 0.7,
        onRefresh: () => { measure(); render(p); },
      },
    });
    const onResize = () => { measure(); render(p); };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize).catch(() => {});
    return () => { tween.scrollTrigger?.kill(); tween.kill(); window.removeEventListener("resize", onResize); stopScramble(); };
  }, [isRTL, N, stages, t.headings.services.eyebrow, look]);

  // The opening sequence shows the real pill before the hero has arrived; its word rolls in when the frame fills.
  useEffect(() => {
    const onFilled = () => { gsap.fromTo(sectionRef.current?.querySelectorAll("[data-pilltext] > span") ?? [], { yPercent: 125, y: 0 }, { yPercent: 0, duration: 0.7, ease: "ncOut", stagger: 0.05 }); };
    window.addEventListener("nc:intro-filled", onFilled);
    return () => window.removeEventListener("nc:intro-filled", onFilled);
  }, []);

  // The hero's own arrival: headline letter by letter, then the copy, the stickers popping, and the dial being drawn.
  useEntrance(sectionRef, (tl, { viaIntro }) => {
    const rise = { yPercent: 0, duration: 0.95, ease: "ncOut" };
    if (!viaIntro) {
      tl.from("[data-intro='pill']", { scale: 0, duration: 0.75, ease: "back.out(1.8)" }, 0)
        .from("[data-intro='cap']", { scale: 0, duration: 0.6, ease: "back.out(2.2)" }, 0.15)
        .from("[data-dial]", { autoAlpha: 0, duration: 0.9, ease: "power1.out" }, 0)
        .fromTo("[data-pilltext] > span", { yPercent: 125, y: 0 }, { ...rise, stagger: 0.05 }, 0.3);
    }
    const eyebrow = eyebrowRef.current;
    let stop = () => {};
    if (eyebrow) tl.set(eyebrow, { visibility: "visible" }, 0.05).call(() => { stop = scramble(eyebrow, c.eyebrow, 1.1); }, [], 0.05);
    tl.fromTo("h1 .nc-rise:not([data-pilltext]) > span", { yPercent: 125, y: 0 }, { ...rise, stagger: 0.024 }, 0.25)
      .fromTo("[data-sub]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut" }, 0.95)
      .fromTo("[data-pop]", { autoAlpha: 0, scale: 0, rotation: -28 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.8, ease: "back.out(2.1)", stagger: 0.13 }, 1.05)
      .set("[data-ticks]", { visibility: "visible" }, 0.55)
      .from("[data-ticks] line", { opacity: 0, duration: 0.4, ease: "none", delay: (i: number) => Math.min(i, 100 - i) * 0.03 }, 0.55)
      .fromTo("[data-needle]", { autoAlpha: 0, scaleX: 0, transformOrigin: "100% 50%" }, { autoAlpha: 1, scaleX: 1, duration: 1, ease: "ncOut" }, 0.9)
      .fromTo("[data-labels]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.3)
      .fromTo("[data-captext]", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "ncOut" }, 1.25);
    return () => stop();
  });

  const ticks = Array.from({ length: 100 }, (_, i) => i);
  return (
    <section ref={sectionRef} data-fly="" className="relative z-10 h-[560vh]" aria-label={t.headings.engine.lead + " " + t.headings.engine.accent}>
      <div ref={stageRef} className="sticky top-0 h-screen overflow-hidden">
        {Rig ? <div data-dial="" className="absolute inset-0"><Rig paint={paintRef} stages={stages} go={scrollToStage} stageLabel={t.engine.stageLabel} /></div> : <>
        {/* Dial */}
        <div data-dial="" className="absolute inset-0">
          <div ref={dialRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ willChange: "transform" }}>
            <svg viewBox="-600 -600 1200 1200" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="nc-needle" x1="0" x2="1" gradientUnits="objectBoundingBox">
                  <stop offset="0" style={{ stopColor: "var(--nc-ink)" }} stopOpacity="0" />
                  <stop offset=".55" style={{ stopColor: "var(--nc-ink)" }} stopOpacity=".85" />
                </linearGradient>
              </defs>
              <circle r={UNIT * 0.8} fill="none" style={{ stroke: "var(--nc-faint)" }} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <g ref={ringRef}>
                <circle data-intro="ring" r={UNIT} fill="none" style={{ stroke: "var(--nc-ring)" }} strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
                <g data-in="" data-ticks="">
                  {ticks.map((i) => {
                    const major = i % 5 === 0;
                    return <line key={i} x1={UNIT - (major ? 18 : 8)} x2={UNIT + (major ? 4 : 0)} y1="0" y2="0" transform={`rotate(${i * 3.6})`} style={{ stroke: major ? "var(--nc-tick)" : "var(--nc-tick2)" }} strokeWidth={major ? 2 : 1.2} vectorEffect="non-scaling-stroke" />;
                  })}
                </g>
              </g>
              <g ref={needleRef}>
                <g data-in="" data-needle="">
                  <rect x="0" y="-1" width={UNIT * 0.875} height="2" fill="url(#nc-needle)" />
                  <circle cx={UNIT * 0.89} r="6.5" style={{ fill: "var(--nc-paper)" }} stroke={ORANGE} strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
                  <line x1={UNIT * 0.925} x2={UNIT * 0.99} y1="0" y2="0" stroke={ORANGE} strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
                </g>
              </g>
            </svg>
          </div>
          <div data-in="" data-labels="" aria-hidden="true" className="pointer-events-none absolute inset-0">
            {dialNames.map((name, j) => (
              <span key={j} ref={(el) => { labelRefs.current[j] = el; }} className="nc-mono absolute left-0 top-0 whitespace-nowrap text-[9px] uppercase text-black md:text-[11px]">{name}</span>
            ))}
          </div>
          {stages.map((s, i) => (
            <button
              key={i}
              ref={(el) => { tagRefs.current[i] = el; }}
              type="button"
              onClick={() => scrollToStage(i)}
              aria-label={`${t.engine.stageLabel} ${i + 1}: ${s.name}`}
              className="nc-keep nc-mono absolute left-0 top-0 flex h-8 w-10 cursor-pointer items-center justify-center !rounded-[9px] text-sm font-semibold text-white shadow-[0_6px_14px_-4px_rgba(255,107,53,.55)] md:h-[38px] md:w-[46px] md:!rounded-[10px] md:text-[17px]"
              style={{ background: ORANGE, willChange: "transform,opacity", opacity: 0 }}
            >
              {pad2(i + 1)}
            </button>
          ))}
        </div>
        </>}

        {/* Hero */}
        <div ref={flyRef} className="pointer-events-none absolute inset-0 z-20">
          <Stickers start={stickers?.start} end={stickers?.end} />
        </div>
        <div ref={heroRef} className={`absolute inset-x-0 z-10 flex flex-col items-center px-6 text-center ${isRTL ? "top-[13%] md:top-[14%]" : "top-[15%] md:top-[18%]"}`} style={{ willChange: "transform,opacity" }}>
          <p ref={eyebrowRef} data-in="" className="nc-mono mb-5 min-h-[1.2em] text-[10px] uppercase text-black/55 md:mb-7 md:text-xs">{c.eyebrow}</p>
          <h1 className={`nc-tight font-normal leading-[1.02] ${isRTL ? "text-[clamp(2.5rem,5.2vw,5.4rem)]" : "text-[clamp(2.7rem,6.1vw,6.4rem)]"}`}>
            <span className="block">
              <Rise text={c.h1a} />{" "}
              <span ref={pillRef} data-intro="pill" className="nc-keep inline-block rounded-full px-[0.34em] pb-[0.05em] text-white" style={{ background: PURPLE }}><Rise text={c.pill} pill /></span>
            </span>
            <span className="block">
              <Rise text={c.h1b} />{" "}
              <Rise text={c.h1c} color={ORANGE} />
            </span>
          </h1>
          <p data-in="" data-sub="" className="mt-5 max-w-[31rem] text-[15px] leading-snug text-black/75 md:mt-6 md:text-[17px]">{t.hero.sub}</p>
          <button type="button" data-intro="cap" onClick={() => scrollToStage(0)} className="nc-mono mt-6 inline-flex min-h-11 cursor-pointer items-center !rounded-full bg-black px-6 text-[11px] uppercase text-white transition-colors duration-200 hover:bg-[#713DAD] md:mt-8">
            <span data-in="" data-captext="">{c.scroll}</span>
          </button>
        </div>

        {/* Stage copy */}
        <div ref={panelRef} className="absolute inset-x-6 top-[15%] z-10 md:inset-y-0 md:end-[5%] md:start-[53%] md:top-0" style={{ opacity: 0, willChange: "transform,opacity" }}>
          <span ref={anchorRef} aria-hidden="true" className={`absolute start-0 top-2 h-3 w-3 md:-start-8 md:h-3.5 md:w-3.5 ${isRTL ? "md:top-[calc(38%+4.5rem)]" : "md:top-[calc(38%+3.95rem)]"}`} />
          <div className="max-md:ms-6 md:absolute md:start-0 md:top-[27%]"><SectionTag n={1}>{t.headings.engine.eyebrow}</SectionTag></div>
          <div className="relative max-md:mt-4 md:absolute md:inset-x-0 md:top-[38%]">
            {stages.map((s, i) => (
              <div key={i} ref={(el) => { chapRefs.current[i] = el; }} className={i === 0 ? "relative" : "absolute inset-x-0 top-0"} style={{ opacity: i === 0 ? 1 : 0, willChange: "transform,opacity" }}>
                <div className="mb-3 flex items-center gap-3 md:mb-4">
                  <span className="nc-mono rounded-md bg-black px-2 py-1 text-[10px] font-medium uppercase text-white md:text-[11px]">{t.engine.stageLabel} {pad2(i + 1)}</span>
                  <span className="nc-mono text-[10px] uppercase text-black/50 md:text-[11px]">{s.tag}</span>
                </div>
                <h2 className="nc-tight text-[2.1rem] font-medium leading-[1.05] md:text-[clamp(2.2rem,3.4vw,3.4rem)]">{s.title.replace("\n", " ")}.</h2>
                <p className="mt-4 max-w-[30rem] text-[15px] leading-snug text-black/75 md:mt-5 md:text-base">{s.desc}</p>
              </div>
            ))}
          </div>
          {/* Progress: the stage count, what comes next, and one bar per stage that fills as that stage is read. */}
          <div className="absolute inset-x-0 bottom-[8%] hidden md:block">
            <div className="flex items-end justify-between gap-6">
              <p dir="ltr" className="flex items-baseline gap-2" aria-hidden="true">
                <span className="block overflow-hidden"><span ref={nowRef} className="nc-tight block text-[2.75rem] font-medium leading-none">01</span></span>
                <span className="nc-mono text-[11px] text-black/45">/ {pad2(N)}</span>
              </p>
              <a href="#services" className="nc-mono group flex items-center gap-2 pb-1 text-[11px] uppercase text-black/45">
                <span className="group-has-[[data-last='1']]:hidden">{c.upNext}</span>
                <span className="hidden group-has-[[data-last='1']]:inline">{c.theEnd}</span>
                <GoMark />
                <span ref={nextRef} data-last="0" className="text-black data-[last='1']:text-[#FF6B35]" />
              </a>
            </div>
            <div className="mt-3 flex gap-1.5">
              {stages.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  ref={(el) => { stepRefs.current[i] = el; }}
                  onClick={() => scrollToStage(i)}
                  aria-label={`${t.engine.stageLabel} ${i + 1}: ${s.name}`}
                  data-state="todo"
                  className="group relative h-11 min-w-0 flex-1 cursor-pointer !rounded-none text-start text-black/40 transition-colors duration-300 hover:text-black data-[state=done]:text-black/70 data-[state=now]:text-black"
                >
                  <span className="absolute inset-x-0 top-2 h-[3px] overflow-hidden rounded-full bg-black/15 transition-[height,top] duration-300 group-hover:top-[7px] group-hover:h-[5px]">
                    <span ref={(el) => { fillRefs.current[i] = el; }} className="block h-full rounded-full" style={{ background: ORANGE, transform: "scaleX(0)", transformOrigin: isRTL ? "right" : "left" }} />
                  </span>
                  <span className="nc-mono absolute inset-x-0 top-5 truncate text-[10px] uppercase">{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={morphRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10 rounded-full" style={{ background: PURPLE, opacity: 0, willChange: "transform,width,height" }} />
      </div>
    </section>
  );
}
