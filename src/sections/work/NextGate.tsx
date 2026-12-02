import { useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import type { CaseStudy } from "@/data/caseStudies";
import { Name } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, ScrollTrigger, gsap, prefersReduced, to, useGSAP } from "@/sections/home-new/shared";

/**
 * The break between one project and the next, in four looks (see SEP_LOOKS):
 *  a · window: past the end of the page a small window holds the next cover; keep scrolling and it opens to
 *      the full screen, a count runs to 100 and the next project opens on its own.
 *  b · fill: past the end of the page the next name stands in outline on orange; keep scrolling and it fills
 *      with ink from the bottom, then the next project opens on its own.
 *  c · hold: the last part of the strip; the next project waits behind a round button you press and hold.
 *  d · bands: the last part of the strip; two crossing bands run the next name, the cover sits where they cross.
 * a and b go below the footer, so nothing on the page is skipped; c and d take the place of the old last panel.
 * The way in is always a real link too, so keyboards and reduced motion can simply follow it.
 */

export type SepLook = "a" | "b" | "c" | "d";
export const SEP_LOOKS: SepLook[] = ["a", "b", "c", "d"];

const WORDS = {
  en: { next: "Next project", keep: "Keep scrolling to enter", hold: "Press and hold", holding: "Keep holding…", now: "Enter now", end: "End of this file" },
  ar: { next: "المشروع التالي", keep: "واصل التمرير للدخول", hold: "اضغط مطوّلًا", holding: "استمر بالضغط…", now: "ادخل الآن", end: "نهاية هذا الملف" },
};

function useWords() {
  const { lang, isRTL } = useI18n();
  return { w: WORDS[lang === "ar" ? "ar" : "en"], isRTL, lang };
}

/** Scroll past the end and the next project opens by itself once the count reaches 100. */
function ScrollGate({ next, look }: { next: CaseStudy; look: "a" | "b" }) {
  const { w, lang } = useWords();
  const root = useRef<HTMLElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    // Armed only once the reader has been inside the break, so arriving on a page that is still scrolled to the bottom cannot chain on.
    let gone = false, armed = false;
    const q = gsap.utils.selector(el);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    if (look === "a") {
      tl.fromTo(q("[data-win]"), { clipPath: "inset(31% 30% 31% 30% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1 }, 0)
        .fromTo(q("[data-win] img"), { scale: 1.35 }, { scale: 1, duration: 1 }, 0)
        .fromTo(q("[data-word]"), { yPercent: 0 }, { yPercent: -18, duration: 1 }, 0)
        .to(q("[data-hint]"), { autoAlpha: 0, duration: 0.25 }, 0.7);
    } else {
      tl.fromTo(q("[data-ink]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0)
        .fromTo(q("[data-word]"), { scale: 0.92 }, { scale: 1.04, duration: 1 }, 0)
        .fromTo(q("[data-cover]"), { yPercent: 60, rotation: -8, autoAlpha: 0 }, { yPercent: 0, rotation: 4, autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 0.1);
    }
    const st = ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        gsap.to(tl, { progress: p, duration: 0.5, ease: "power3.out", overwrite: true });
        if (count.current) count.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
        if (p < 0.6) armed = true;
        // Only a scroll that is still going down opens the next project.
        if (!gone && armed && p > 0.97 && self.direction === 1) { gone = true; link.current?.click(); }
      },
    });
    return () => st.kill();
  }, { scope: root, dependencies: [look, lang, next.slug], revertOnUpdate: true });

  const counter = (
    <span dir="ltr" className="nc-mono flex items-baseline gap-1 text-[11px]">
      <span ref={count} className="nc-tight text-[2.6rem] font-medium leading-none tabular-nums md:text-[3.4rem]">00</span>%
    </span>
  );

  if (look === "a") {
    return (
      <section ref={root} data-gate="a" className="nc-keep relative bg-black text-white" style={{ height: "300svh" }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div data-win="" className="absolute inset-0" style={{ background: next.brandColor, clipPath: "inset(31% 30% 31% 30% round 28px)" }}>
            <img src={next.image} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-black/35" />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-5 pt-24 md:px-12 md:pt-28">
            <span className="nc-mono inline-flex items-center gap-2 text-[10px] font-medium uppercase md:text-[11px]"><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />{w.next}</span>
            {counter}
          </div>
          <p data-word="" className="nc-tight pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-5 text-center text-[clamp(3rem,11vw,11rem)] font-medium leading-[0.92]"><Name>{next.title}</Name></p>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-5 pb-8 md:px-12 md:pb-12">
            <p data-hint="" className="nc-mono flex items-center gap-3 text-[10px] font-medium uppercase md:text-[11px]">
              <span className="relative block h-9 w-[2px] overflow-hidden rounded-full bg-white/25"><span className="nc-gate-drip absolute inset-x-0 top-0 h-1/2 rounded-full" style={{ background: ORANGE }} /></span>
              {w.keep}
            </p>
            <Link ref={link} href={to(`/case-studies/${next.slug}`)} className="inline-flex h-11 cursor-pointer items-center rounded-full bg-white px-5 text-[13px] font-medium text-black">{w.now}</Link>
          </div>
        </div>
        <style>{`@keyframes ncDrip{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}.nc-gate-drip{animation:ncDrip 1.4s cubic-bezier(.6,0,.3,1) infinite}`}</style>
      </section>
    );
  }

  return (
    <section ref={root} data-gate="b" className="nc-keep relative text-black" style={{ height: "260svh", background: ORANGE }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-5 pb-8 pt-24 md:px-12 md:pb-12 md:pt-28">
        <div className="flex items-start justify-between">
          <span className="nc-mono inline-flex items-center gap-2 rounded-full bg-black px-3 py-1.5 text-[10px] font-medium uppercase text-white md:text-[11px]"><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />{w.next}</span>
          {counter}
        </div>
        <div className="relative flex flex-1 items-center justify-center">
          <div data-cover="" className="absolute end-[4%] top-[2%] w-[38vw] max-w-[360px] overflow-hidden rounded-[20px] shadow-[0_40px_60px_-30px_rgba(0,0,0,.6)] md:w-[24vw]" style={{ background: next.brandColor }}>
            <img src={next.image} alt="" loading="lazy" decoding="async" draggable={false} className="block aspect-[16/11] w-full object-cover" />
          </div>
          <p data-word="" className="nc-tight relative text-center text-[clamp(3.2rem,12vw,12rem)] font-medium leading-[0.92]">
            <span className="block text-transparent" style={{ WebkitTextStroke: "2px #0a0a0a" }}><Name>{next.title}</Name></span>
            <span data-ink="" aria-hidden="true" className="absolute inset-0 block" style={{ clipPath: "inset(100% 0% 0% 0%)" }}><Name>{next.title}</Name></span>
          </p>
        </div>
        <div className="flex items-end justify-between gap-6">
          <p className="max-w-[26rem] text-[14px] leading-snug text-black/75 md:text-base">{next.tagline}<span className="nc-mono mt-3 block text-[10px] font-medium uppercase text-black md:text-[11px]">{w.keep}</span></p>
          <Link ref={link} href={to(`/case-studies/${next.slug}`)} className="inline-flex h-11 shrink-0 cursor-pointer items-center rounded-full bg-black px-5 text-[13px] font-medium text-white">{w.now}</Link>
        </div>
      </div>
    </section>
  );
}

/** Press and hold the round button; letting go early lets the ring run back. */
function HoldPanel({ next, panel }: { next: CaseStudy; panel: string }) {
  const { w, isRTL } = useWords();
  const link = useRef<HTMLAnchorElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Timeline | null>(null);
  const [holding, setHolding] = useState(false);
  const C = 2 * Math.PI * 76;

  const start = () => {
    if (prefersReduced()) { link.current?.click(); return; }
    setHolding(true);
    tween.current?.kill();
    tween.current = gsap.timeline({ onComplete: () => link.current?.click() })
      .to(ring.current, { strokeDashoffset: 0, duration: 1.2, ease: "power1.in" }, 0)
      .to(card.current, { scale: 1.06, rotation: isRTL ? 2 : -2, duration: 1.2, ease: "power1.in" }, 0);
  };
  const stop = () => {
    if (!tween.current || tween.current.progress() === 1) return;
    setHolding(false);
    tween.current.kill();
    tween.current = gsap.timeline()
      .to(ring.current, { strokeDashoffset: C, duration: 0.5, ease: "power3.out" }, 0)
      .to(card.current, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1,0.6)" }, 0);
  };

  return (
    <section data-panel="" className={`${panel} pb-24 lg:w-screen`}>
      <div className="grid w-full items-center gap-10 lg:grid-cols-[0.8fr_1fr] lg:gap-[4vw]">
        <div>
          <span data-hin="" className="nc-mono inline-flex items-center gap-2 rounded-full bg-black/[0.07] px-3 py-1.5 text-[10px] font-medium uppercase md:text-[11px]"><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />{w.next}</span>
          <p data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.7rem,6.2vw,6.4rem)] font-medium leading-[0.98]"><Name>{next.title}</Name></p>
          <p data-hin="0.14" className="mt-4 max-w-[28rem] text-base leading-snug text-black/65 md:text-lg">{next.tagline}</p>
          <div data-hin="0.2" className="mt-8 flex items-center gap-5">
            <button
              type="button"
              aria-label={`${w.next}: ${next.title}`}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start(); }}
              onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); link.current?.click(); } }}
              onContextMenu={(e) => e.preventDefault()}
              className="nc-keep relative flex h-[132px] w-[132px] shrink-0 cursor-pointer touch-none select-none items-center justify-center !rounded-full bg-black text-white md:h-[168px] md:w-[168px]"
            >
              <svg viewBox="0 0 168 168" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="84" cy="84" r="76" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
                <circle ref={ring} cx="84" cy="84" r="76" fill="none" stroke={ORANGE} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} />
              </svg>
              <span className="nc-mono relative px-6 text-center text-[10px] font-medium uppercase leading-snug md:text-[11px]">{holding ? w.holding : w.hold}</span>
            </button>
            <Link ref={link} href={to(`/case-studies/${next.slug}`)} className="text-[13px] font-medium underline decoration-black/30 underline-offset-4 hover:decoration-black">{w.now}</Link>
          </div>
        </div>
        <div data-hin="0.1">
          <div ref={card} className="overflow-hidden rounded-[24px] md:rounded-[30px]" style={{ background: next.brandColor }}>
            <img src={next.image} alt={next.title} loading="lazy" decoding="async" draggable={false} className="block aspect-[16/11] w-full object-cover lg:aspect-auto lg:h-[62vh]" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Two bands cross the last part of the strip, each running the next name; the cover sits where they meet. */
function BandsPanel({ next, current, panel }: { next: CaseStudy; current: string; panel: string }) {
  const { w, isRTL } = useWords();
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-run]", root.current).forEach((row) => {
      const way = Number(row.dataset.run) * (isRTL ? -1 : 1);
      gsap.fromTo(row, { xPercent: way > 0 ? -50 : 0 }, { xPercent: way > 0 ? 0 : -50, duration: 22, ease: "none", repeat: -1 });
    });
  }, { scope: root, dependencies: [isRTL] });

  const band = (words: string[], way: number, tone: string, ink: string, tilt: number) => (
    <div className="nc-keep absolute inset-x-[-10vw] top-1/2 overflow-hidden py-3 md:py-4" style={{ background: tone, color: ink, rotate: `${tilt}deg`, translate: "0 -50%" }}>
      <div data-run={way} dir="ltr" className="flex w-max" style={{ willChange: "transform" }}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden="true" className="flex shrink-0 items-center gap-6 pe-6 md:gap-10 md:pe-10">
            {Array.from({ length: 6 }).flatMap((_, i) => words.map((word, k) => (
              <span key={`${i}-${k}`} className={k % 2 ? "nc-mono text-[11px] font-medium uppercase md:text-[13px]" : "nc-tight whitespace-nowrap text-[clamp(1.8rem,4vw,3.6rem)] font-medium leading-none"}>{k % 2 ? word : <Name>{word}</Name>}</span>
            )))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section ref={root} data-panel="" className={`${panel} flex min-h-[88svh] items-center justify-center overflow-hidden lg:w-screen`}>
      {band([current, w.end], -1, "#0a0a0a", "#ffffff", -6)}
      {band([next.title, w.next], 1, ORANGE, "#0a0a0a", 5)}
      <Link href={to(`/case-studies/${next.slug}`)} className="group relative z-10 mx-auto block w-[60vw] max-w-[440px] cursor-pointer">
        <span className="block overflow-hidden rounded-[22px] shadow-[0_40px_70px_-30px_rgba(0,0,0,.6)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-rotate-2 group-hover:scale-[1.04] md:rounded-[28px]" style={{ background: next.brandColor }}>
          <img src={next.image} alt={next.title} loading="lazy" decoding="async" draggable={false} className="block aspect-[16/11] w-full object-cover" />
        </span>
        <span className="nc-keep nc-mono absolute -bottom-5 start-1/2 flex h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-5 text-[11px] font-medium uppercase text-white shadow-lg rtl:translate-x-1/2" style={{ background: PURPLE }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{w.now}</span>
      </Link>
    </section>
  );
}

export function NextGate({ look, next, current, panel = "" }: { look: SepLook; next: CaseStudy; current?: string; panel?: string }) {
  if (look === "a" || look === "b") return <ScrollGate next={next} look={look} />;
  if (look === "c") return <HoldPanel next={next} panel={panel} />;
  return <BandsPanel next={next} current={current ?? ""} panel={panel} />;
}
