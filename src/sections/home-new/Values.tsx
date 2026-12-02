import { useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { ORANGE, PURPLE, ScrollTrigger, SectionTag, Split, gsap, pad2, prefersReduced, useGSAP, useReveal } from "./shared";

/**
 * Core values on the About page. It follows three heavy colour cards and comes before a centred statement,
 * so it stays on the paper: four open quarters split by a drawn cross, with the hero's seal on the crossing.
 */

// The numbered ring used by the process road: an outline that fills with its tone when it is the one in play.
const RINGS = "nc-keep nc-mono flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-medium transition-colors duration-300 group-data-[on=0]:border-[var(--nc-ring)] group-data-[on=0]:bg-[var(--nc-paper)] group-data-[on=0]:text-[var(--nc-ink)] group-data-[on=1]:border-transparent group-data-[on=1]:bg-[var(--tone)] group-data-[on=1]:text-white";
const TONE = [ORANGE, PURPLE, ORANGE, PURPLE];
// Where the seal's arrow points for each quarter (0 is straight up).
const AIM = [-45, 45, -135, 135];

/** Four open quarters split by a drawn cross, with the hero's seal on the crossing; its arrow turns to the value you are on. */
export function Values({ n = 6 }: { n?: number }) {
  const { t, isRTL } = useI18n();
  const v = t.about.values;
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const held = useRef(false);
  useReveal(root);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const cross = el.querySelector("[data-cross]");
    gsap.from("[data-bar]", { scaleX: 0, duration: 1.2, ease: "ncInOut", scrollTrigger: { trigger: cross, start: "top 80%", once: true } });
    gsap.from("[data-post]", { scaleY: 0, duration: 1.2, ease: "ncInOut", scrollTrigger: { trigger: cross, start: "top 80%", once: true } });
    gsap.from("[data-stamp]", { scale: 0, rotation: -120, duration: 1.1, ease: "back.out(1.6)", delay: 0.35, scrollTrigger: { trigger: cross, start: "top 80%", once: true } });
    const st = ScrollTrigger.create({ trigger: cross, start: "top 62%", end: "bottom 45%", onUpdate: (self) => { if (!held.current) setAt(Math.min(v.items.length - 1, Math.floor(self.progress * v.items.length))); } });
    return () => st.kill();
  }, { scope: root, dependencies: [isRTL, v.items.length], revertOnUpdate: true });
  useGSAP(() => {
    gsap.to("[data-aim]", { rotation: `${AIM[at] * (isRTL ? -1 : 1)}_short`, transformOrigin: "50% 50%", duration: prefersReduced() ? 0 : 0.9, ease: "elastic.out(1, 0.7)", overwrite: true });
  }, { scope: root, dependencies: [at, isRTL] });
  return (
    <section ref={root} id="values" className="relative z-10 px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div data-reveal="side"><SectionTag n={n}>{v.eyebrow}</SectionTag></div>
        <Split className="nc-tight mt-6 text-[clamp(3rem,7.4vw,7rem)] font-normal uppercase leading-[0.95]">
          <span className="block">{v.headingTop}</span>
          <span className="block" style={{ color: PURPLE }}>{v.headingBottom}</span>
        </Split>
        <div data-cross="" className="relative mt-10 grid md:mt-14 md:grid-cols-2" onPointerLeave={() => { held.current = false; }}>
          <span data-bar="" aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px max-md:hidden" style={{ background: "var(--nc-hair)" }} />
          <span data-post="" aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px max-md:hidden" style={{ background: "var(--nc-hair)" }} />
          {v.items.map((it, i) => (
            <article key={i} data-on={at === i ? "1" : "0"} onPointerEnter={(e) => { if (e.pointerType === "mouse") { held.current = true; setAt(i); } }} onClick={() => setAt(i)}
              className={`group flex cursor-default gap-5 py-8 max-md:border-t md:min-h-[250px] md:py-14 ${i % 2 ? "md:ps-[13%]" : "md:pe-[13%]"} ${i < 2 ? "md:items-start" : "md:items-end"}`} style={{ borderColor: "var(--nc-hair)" }}>
              <span dir="ltr" className={RINGS} style={{ ["--tone" as string]: TONE[i] }}>{pad2(i + 1)}</span>
              <div>
                <h3 className="nc-tight text-[1.9rem] font-medium uppercase leading-[1.05] transition-[color,translate] duration-500 group-data-[on=1]:translate-x-2 group-data-[on=1]:text-[var(--tone)] md:text-[clamp(2rem,3.6vw,3.6rem)] rtl:group-data-[on=1]:-translate-x-2" style={{ ["--tone" as string]: TONE[i] }}>{it.title}</h3>
                <p className="mt-3 max-w-[25rem] text-[15px] leading-snug text-black/70 transition-opacity duration-500 md:text-[17px] md:group-data-[on=0]:opacity-55">{it.desc}</p>
              </div>
            </article>
          ))}
          {/* The seal on the crossing */}
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-md:hidden">
            <div data-stamp="" dir="ltr" className="nc-keep relative h-[150px] w-[150px] rounded-full bg-[#0a0a0a] shadow-[0_26px_40px_-22px_rgba(0,0,0,.6)] lg:h-[176px] lg:w-[176px]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ animation: "ncSpin 22s linear infinite" }}>
                <defs><path id="nc-vseal" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1 -74 0" /></defs>
                <text fill="#fff" fontSize="6.4" fontWeight="600" fontFamily="'Geist Mono', monospace"><textPath href="#nc-vseal" textLength="229" lengthAdjust="spacing">CORE VALUES · SHIFT UP · WHAT WE STAND FOR ·</textPath></text>
              </svg>
              <svg data-aim="" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                <circle cx="50" cy="50" r="22" fill={ORANGE} />
                <path d="M50 37 61 51h-6.5v12h-9V51H39Z" fill="#fff" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
