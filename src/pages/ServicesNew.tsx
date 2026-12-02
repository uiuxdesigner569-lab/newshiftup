import { useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { Faq } from "@/sections/home-new/sections";
import { Shell } from "@/sections/home-new/Shell";
import { ServicesHero } from "@/sections/services/Hero";
import { ServicesDrum } from "@/sections/services/Drum";
import { ServicesPasses } from "@/sections/services/Passes";
import { INK, ORANGE, PURPLE, SectionTag, gsap, prefersReduced, to, useCopy, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Services: the page opens on a team at work on its title (sections/services/Hero), then four passes say
 * who we build for (sections/services/Passes), a sentence you complete with two steppers, the ten services
 * on a drum that the scroll turns while the section holds still (sections/services/Drum), and one dark
 * closing card. Same copy as the old page (t.servicesPage).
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

  // Closing card: its two rings open up while the card scrolls into place.
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-ring]", root.current).forEach((ring, i) => {
      // GSAP takes over the centring too, so it is given in percent and keeps working when the card resizes.
      gsap.set(ring, { translate: "none", xPercent: -50, yPercent: -50, x: 0, y: 0 });
      gsap.fromTo(ring, { scale: 0.5 - i * 0.14, opacity: 0 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: ring.parentElement, start: "top bottom", end: "center 55%", scrub: 0.6 } });
    });
  }, { scope: root });

  const closing = p.finalCta.heading.trim().split(/\s+/);
  const closingLast = closing.pop();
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

      {/* Closing card */}
      <section className="relative z-10 px-3 pb-16 md:px-6 md:pb-24">
        <div data-reveal="" className="nc-keep relative mx-auto max-w-[1500px] overflow-hidden rounded-[32px] bg-black px-6 py-16 text-center text-white md:rounded-[44px] md:py-28">
          <span aria-hidden="true" data-ring="" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 md:w-[70%]" />
          <span aria-hidden="true" data-ring="" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07] md:w-[44%]" />
          <p className="nc-tight relative mx-auto max-w-[16ch] text-[clamp(2.2rem,6vw,5.6rem)] font-medium leading-[1.08]">{closing.join(" ")} <span className="inline-block rounded-full px-[0.26em] pb-[0.03em]" style={{ background: ORANGE }}>{closingLast}</span></p>
          <Link data-reveal="pop" href={to("/contact")} className="group relative mt-9 inline-flex h-14 cursor-pointer items-center gap-3 rounded-full bg-white pe-2 ps-6 text-base font-medium text-black">
            {p.finalCta.button}
            <span className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: INK }}>→</span>
          </Link>
        </div>
      </section>

      <Faq n={4} />
    </div>
  );
}

export default function ServicesNew() {
  return <Shell reach={5} scene="services"><Body /></Shell>;
}
