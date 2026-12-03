import { useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import type { CaseStudy } from "@/data/caseStudies";
import { Name } from "@/sections/home-new/Shell";
import { ORANGE, gsap, prefersReduced, to } from "@/sections/home-new/shared";

/**
 * The break between one project and the next: the last part of the strip, where the next project waits
 * behind a round button you press and hold. A ring fills while you hold (the cover leans in with it) and the
 * next project opens when it closes; letting go early runs the ring back. Enter or Space on the button, and
 * the plain link beside it, open it straight away, and so does a press with reduced motion.
 */

const WORDS = {
  en: { next: "Next project", hold: "Press and hold", holding: "Keep holding…", now: "Enter now" },
  ar: { next: "المشروع التالي", hold: "اضغط مطوّلًا", holding: "استمر بالضغط…", now: "ادخل الآن" },
};

function useWords() {
  const { lang, isRTL } = useI18n();
  return { w: WORDS[lang === "ar" ? "ar" : "en"], isRTL };
}

/** Press and hold the round button; letting go early lets the ring run back. */
export function NextHold({ next, panel }: { next: CaseStudy; panel: string }) {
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
