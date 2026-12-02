import { useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { Shell } from "@/sections/home-new/Shell";
import { ServicesHero } from "@/sections/services/Hero";
import { ServicesDrum } from "@/sections/services/Drum";
import { ServicesPasses } from "@/sections/services/Passes";
import { ORANGE, PURPLE, SectionTag, gsap, prefersReduced, to, useCopy, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Services: the page opens on a team at work on its title (sections/services/Hero), then four passes say
 * who we build for (sections/services/Passes), a sentence you complete with two steppers, the ten services
 * on a drum that the scroll turns while the section holds still (sections/services/Drum). Same copy as the
 * old page (t.servicesPage).
 */

const WORDS = {
  en: { need: "We need", then: "Then this is where we start", mix: "Build your own mix" },
  ar: { need: "نحتاج", then: "إذن نبدأ من هنا", mix: "كوّن طلبك" },
};

/** A word you can step through: ‹ value ›. The value rolls when it changes. */
function Stepper({ value, onStep, color, prev, next }: { value: string; onStep: (by: number) => void; color: string; prev: string; next: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const dirRef = useRef(1);
  useGSAP(() => { if (!prefersReduced()) gsap.fromTo(text.current, { yPercent: dirRef.current * 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "ncOut" }); }, { dependencies: [value] });
  const step = (by: number) => { dirRef.current = by; onStep(by); };
  const btn = "flex h-[0.72em] w-[0.72em] shrink-0 cursor-pointer items-center justify-center !rounded-full bg-white/20 text-[0.36em] text-white transition-colors duration-200 hover:bg-white/40 rtl:-scale-x-100";
  return (
    <span className="nc-keep my-[0.08em] inline-flex max-w-full items-center gap-[0.22em] rounded-full px-[0.2em] py-[0.08em] align-middle text-white" style={{ background: color }}>
      <button type="button" onClick={() => step(-1)} aria-label={prev} className={btn}>←</button>
      <span className="overflow-hidden"><span ref={text} aria-live="polite" className="block whitespace-nowrap px-[0.1em]">{value}</span></span>
      <button type="button" onClick={() => step(1)} aria-label={next} className={btn}>→</button>
    </span>
  );
}

/** `audiences` and `core` replace those parts of the page, which is how alternatives are tried in place. */
export function Body({ audiences: audiencesAlt, core: coreAlt }: { audiences?: ReactNode; core?: ReactNode }) {
  const { t, lang } = useI18n();
  const c = useCopy();
  const p = t.servicesPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);
  const [who, setWho] = useState(1);
  const [what, setWhat] = useState(1);
  useReveal(root);

  const audiences = p.audiences;
  const core = p.core.items;
  const n = audiences.length;

  return (
    <div ref={root}>
      <ServicesHero />

      {/* 01 · Who we build for: four passes */}
      {audiencesAlt ?? <ServicesPasses />}

      {/* 02 · A sentence you finish yourself */}
      <section className="relative z-10 px-5 py-20 md:px-12 md:py-32">
        <div className="mx-auto max-w-[1200px] text-center">
          <div data-reveal="side"><SectionTag n={2}>{w.mix}</SectionTag></div>
          <p data-reveal="" className="nc-tight mx-auto mt-8 text-[clamp(1.9rem,5vw,4.6rem)] font-medium leading-[1.25]">
            {w.need}{" "}
            <Stepper value={core[what].name} onStep={(by) => setWhat((v) => (v + by + core.length) % core.length)} color={PURPLE} prev={c.prev} next={c.next} />{" "}
            <Stepper value={audiences[who].name.replace(/^For /, "for ")} onStep={(by) => setWho((v) => (v + by + n) % n)} color={ORANGE} prev={c.prev} next={c.next} />
            <span>.</span>
          </p>
          <div data-reveal="deal" className="mx-auto mt-10 flex max-w-[640px] flex-col items-center gap-5 rounded-[28px] border border-black/10 bg-white p-6 md:p-8">
            <p className="nc-mono text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{w.then}</p>
            <p key={what} className="text-[17px] font-medium leading-snug md:text-xl" style={{ animation: "ncPop .5s ease both" }}>{core[what].desc}</p>
            <Link href={to("/contact")} className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
              {audiences[who].ctaText}
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 03 · The ten services on a drum the scroll turns */}
      {coreAlt ?? <ServicesDrum />}
    </div>
  );
}

export default function ServicesNew() {
  return <Shell reach={4} scene="services"><Body /></Shell>;
}
