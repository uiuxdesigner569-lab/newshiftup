import { useEffect, useRef } from "react";
import { useI18n } from "@/i18n";
import { INK, ORANGE, PURPLE, YELLOW, clamp01, gsap, prefersReduced, scramble, useCopy, useEntrance, useGSAP, Rise } from "./shared";

/**
 * The opening of the page: the hero. A large dial sits under it, marked with the stages of "How we build",
 * which the next section (Process) walks through. As the hero scrolls away its copy fades, the stickers
 * fly off and the dial turns a little.
 */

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

export function Journey({ stickers }: { stickers?: { start?: StickerArt; end?: StickerArt } }) {
  const { t, isRTL } = useI18n();
  const c = useCopy();
  const stages = t.engine.stages;
  const N = stages.length;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const dialNames = [stages[0], stages[1], stages[4], stages[N - 1]].map((s) => s.name);

  const scrollToProcess = () => {
    const el = document.getElementById("process");
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 70;
    if (prefersReduced()) window.scrollTo(0, top);
    else gsap.to(window, { scrollTo: { y: top, autoKill: true }, duration: 1.1, ease: "power3.inOut" });
  };

  useEffect(() => {
    const section = sectionRef.current, stage = stageRef.current, hero = heroRef.current, dial = dialRef.current;
    const ring = ringRef.current, needle = needleRef.current;
    if (!section || !stage || !hero || !dial || !ring || !needle) return;
    const dir = isRTL ? -1 : 1;
    let vw = 0, vh = 0, R = 0, D = 0, mobile = false, cx = 0, cy = 0, p = 0;
    const flyEls = Array.from(flyRef.current?.querySelectorAll<HTMLElement>("[data-fly]") ?? []);
    const flyVec = flyEls.map((el) => (el.dataset.fly ?? "0,0").split(",").map(Number));

    const measure = () => {
      vw = stage.clientWidth; vh = stage.clientHeight; mobile = vw < 768;
      R = mobile ? Math.min(vw * 0.92, vh * 0.52) : Math.min(vh * 0.63, vw * 0.42);
      D = R * 2.4;
      dial.style.width = dial.style.height = `${D}px`;
      cx = vw / 2; cy = (mobile ? 0.8 : 0.68) * vh + R;
    };

    // `v` is how far the hero has scrolled away, 0…1.
    const render = (v: number) => {
      const k1 = clamp01(v / 0.75);
      const beta = -90 + dir * k1 * 16;
      hero.style.opacity = String(1 - k1);
      hero.style.transform = `translate3d(0,${-40 * k1}px,0)`;
      hero.style.visibility = k1 >= 1 ? "hidden" : "visible";
      flyEls.forEach((el, i) => {
        el.style.translate = `${flyVec[i][0] * dir * k1 * 150}px ${flyVec[i][1] * k1 * 150}px`;
        el.style.opacity = String(1 - k1);
        el.style.visibility = k1 >= 1 ? "hidden" : "visible";
      });
      dial.style.transform = `translate3d(${cx - D / 2}px,${cy - D / 2}px,0)`;
      ring.setAttribute("transform", `rotate(${beta})`);
      needle.setAttribute("transform", "rotate(-90)");
      labelRefs.current.forEach((el, j) => {
        if (!el) return;
        const off = [-2, -1, 1, 2][j] * 19 * dir;
        const a = ((beta + off) * Math.PI) / 180;
        el.style.transform = `translate3d(${cx + (R - 46) * Math.cos(a)}px,${cy + (R - 46) * Math.sin(a)}px,0) translate(-50%,-50%) rotate(${beta + off + 90}deg)`;
        el.style.opacity = "0.6";
      });
    };

    measure();
    render(0);
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: () => { p = state.p; render(p); },
      scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: prefersReduced() ? true : 0.5, onRefresh: () => { measure(); render(p); } },
    });
    const onResize = () => { measure(); render(p); };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize).catch(() => {});
    return () => { tween.scrollTrigger?.kill(); tween.kill(); window.removeEventListener("resize", onResize); };
  }, [isRTL, N]);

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
    <section ref={sectionRef} data-fly="" className="relative z-10 h-[100svh] min-h-[620px]" aria-label={t.headings.engine.lead + " " + t.headings.engine.accent}>
      <div ref={stageRef} className="relative h-full overflow-hidden">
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
        </div>

        {/* Hero */}
        <div ref={flyRef} className="pointer-events-none absolute inset-0 z-20">
          <Stickers start={stickers?.start} end={stickers?.end} />
        </div>
        <div ref={heroRef} className={`absolute inset-x-0 z-10 flex flex-col items-center px-6 text-center ${isRTL ? "top-[13%] md:top-[14%]" : "top-[15%] md:top-[18%]"}`} style={{ willChange: "transform,opacity" }}>
          <p ref={eyebrowRef} data-in="" className="nc-mono mb-5 min-h-[1.2em] text-[10px] uppercase text-black/55 md:mb-7 md:text-xs">{c.eyebrow}</p>
          <h1 className={`nc-tight font-normal leading-[1.02] ${isRTL ? "text-[clamp(2.5rem,5.2vw,5.4rem)]" : "text-[clamp(2.7rem,6.1vw,6.4rem)]"}`}>
            <span className="block">
              <Rise text={c.h1a} />{" "}
              <span data-intro="pill" className="nc-keep inline-block rounded-full px-[0.34em] pb-[0.05em] text-white" style={{ background: PURPLE }}><Rise text={c.pill} pill /></span>
            </span>
            <span className="block">
              <Rise text={c.h1b} />{" "}
              <Rise text={c.h1c} color={ORANGE} />
            </span>
          </h1>
          <p data-in="" data-sub="" className="mt-5 max-w-[31rem] text-[15px] leading-snug text-black/75 md:mt-6 md:text-[17px]">{t.hero.sub}</p>
          <button type="button" data-intro="cap" onClick={scrollToProcess} className="nc-mono mt-6 inline-flex min-h-11 cursor-pointer items-center !rounded-full bg-black px-6 text-[11px] uppercase text-white transition-colors duration-200 hover:bg-[#713DAD] md:mt-8">
            <span data-in="" data-captext="">{c.scroll}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
