import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { INK, ORANGE, ScrollTrigger, SectionTag, Split, gsap, prefersReduced, to, useGSAP } from "@/sections/home-new/shared";

/**
 * The ten core services on the ten number keys. Press one, on screen or on your own keyboard, and the
 * display shows it: the digit rolls in from the side you came from, the name is typed, the neighbouring
 * keys dip with the press and a ring leaves the key. Left alone it steps through the row by itself, with a
 * bar along the top of the display counting down to the next key.
 */

const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.04em" } as const;
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const EVERY = 2.8;
const HINT = { en: "Keys 1 to 0 and the arrow keys on your keyboard work too", ar: "أزرار 1 إلى 0 والأسهم على لوحة مفاتيحك تعمل أيضًا" };

export function ServicesKeyboard() {
  const { t, lang, isRTL } = useI18n();
  const p = t.servicesPage;
  const core = p.core.items;
  const n = core.length;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const last = useRef(0);
  const seen = useRef(false);
  const press = (i: number) => { setAuto(false); setActive(((i % n) + n) % n); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = root.current;
      if (!el || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 80) return;
      const d = DIGITS.indexOf(e.key);
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d >= 0 && d < n) press(d);
      else if (step) { setAuto(false); setActive((v) => (v + step + n) % n); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  // Arrival: the keys fall onto the board one after another, then a press runs along the row.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) { seen.current = true; return; }
    const keys = gsap.utils.toArray<HTMLElement>("[data-key]", el);
    const caps = keys.map((key) => key.querySelector("[data-cap]"));
    gsap.set(keys, { autoAlpha: 0 });
    const tl = gsap.timeline({ paused: true, onComplete: () => { seen.current = true; } })
      .fromTo(keys, { autoAlpha: 0, y: -90, rotation: () => gsap.utils.random(-26, 26) }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: "bounce.out", stagger: 0.055 }, 0);
    caps.forEach((cap, i) => { if (i) tl.to(cap, { yPercent: 12, duration: 0.07, ease: "power2.in", yoyo: true, repeat: 1 }, 1.25 + i * 0.045); });
    ScrollTrigger.create({ trigger: el.querySelector("[data-board]"), start: "top 92%", once: true, onEnter: () => tl.play() });
  }, { scope: root });

  // Left alone, the row plays itself; the bar on the display shows how long until the next key.
  useGSAP(() => {
    const bar = root.current?.querySelector("[data-timer]");
    if (!bar) return;
    if (!auto || prefersReduced()) { gsap.to(bar, { autoAlpha: 0, duration: 0.3 }); return; }
    const tween = gsap.fromTo(bar, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: EVERY, ease: "none", onComplete: () => setActive((v) => (v + 1) % n) });
    // The count stops while the section is off screen or the tab is hidden.
    const st = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (self) => tween.paused(!self.isActive) });
    tween.paused(!st.isActive);
    return () => { st.kill(); };
  }, { scope: root, dependencies: [active, auto, n], revertOnUpdate: true });

  // Each change: the key goes down and stays, its neighbours dip, a ring leaves it, and the display swaps.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const from = last.current;
    last.current = active;
    const forward = ((active - from + n) % n) <= n / 2;
    gsap.utils.toArray<HTMLElement>("[data-cap]", el).forEach((cap, i) => {
      const gap = Math.abs(i - active);
      gsap.killTweensOf(cap);
      if (gap === 0) gsap.timeline().to(cap, { yPercent: 13, duration: 0.09, ease: "power2.in" }).to(cap, { yPercent: 8, duration: 0.3, ease: "back.out(3)" });
      else if (gap <= 2 && seen.current) gsap.timeline({ delay: gap * 0.05 }).to(cap, { yPercent: gap === 1 ? 6 : 3, duration: 0.09, ease: "power2.in" }).to(cap, { yPercent: 0, duration: 0.45, ease: "elastic.out(1,0.45)" });
      else gsap.to(cap, { yPercent: 0, duration: 0.3, ease: "back.out(2.4)" });
    });
    const ring = el.querySelectorAll("[data-spark]")[active];
    if (ring && seen.current) gsap.fromTo(ring, { scale: 1, autoAlpha: 0.9 }, { scale: 1.55, autoAlpha: 0, duration: 0.6, ease: "power2.out", overwrite: true });
    gsap.fromTo("[data-big]", { yPercent: forward ? 70 : -70, autoAlpha: 0, rotation: forward ? 8 : -8 }, { yPercent: 0, autoAlpha: 1, rotation: 0, duration: 0.55, ease: "back.out(1.8)", overwrite: true });
    const hidden = isRTL ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
    gsap.fromTo("[data-name]", { clipPath: hidden }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "steps(14)", overwrite: true });
    gsap.fromTo("[data-desc]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "ncOut", delay: 0.22, overwrite: true });
    gsap.fromTo("[data-sheen]", { xPercent: isRTL ? 260 : -160, autoAlpha: 1 }, { xPercent: isRTL ? -160 : 260, autoAlpha: 0, duration: 0.9, ease: "power2.out", overwrite: true });
  }, { scope: root, dependencies: [active] });
  useGSAP(() => { if (!prefersReduced()) gsap.to("[data-caret]", { autoAlpha: 0, duration: 0.5, ease: "steps(1)", repeat: -1, yoyo: true }); }, { scope: root });

  const item = core[active];
  return (
    <section ref={root} id="core" className="relative z-10 px-5 pb-20 md:px-12 md:pb-28">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div data-reveal="side"><SectionTag n={3}>{p.core.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(2.6rem,6.4vw,6rem)] font-medium uppercase leading-[0.95]"><span className="block">{p.core.headingTop}</span><span className="block" style={{ color: ORANGE }}>{p.core.headingBottom}</span></Split>
          </div>
          <p data-reveal="" className="max-w-[24rem] pb-2 text-[15px] leading-snug text-black/70 md:text-[17px]">{p.core.lede}</p>
        </div>
        <div data-reveal="" className="nc-keep relative mt-10 grid min-h-[300px] items-end gap-6 overflow-hidden rounded-[28px] bg-[#0a0a0a] p-6 text-white md:mt-14 md:min-h-[360px] md:grid-cols-[auto_1fr_auto] md:gap-10 md:rounded-[38px] md:p-10" aria-live="polite">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-white/10"><span data-timer="" className="block h-full" style={{ background: ORANGE, transformOrigin: isRTL ? "100% 50%" : "0% 50%", transform: "scaleX(0)" }} /></span>
          <span data-sheen="" aria-hidden="true" className="pointer-events-none invisible absolute inset-y-0 left-0 w-1/3 -skew-x-12" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,.07), transparent)" }} />
          <p dir="ltr" className="relative overflow-hidden text-[clamp(6rem,17vw,14rem)] font-medium leading-[0.8]" style={{ ...NUM, color: ORANGE }}><span data-big="" className="inline-block">{DIGITS[active]}</span></p>
          <div className="relative md:pb-2">
            <h3 className="nc-tight text-[clamp(1.9rem,4.4vw,4.2rem)] font-medium leading-[1.05]"><span data-name="" key={`n${active}`} className="inline-block">{item.name}<span data-caret="" aria-hidden="true" className="ms-[0.08em] inline-block h-[0.72em] w-[0.07em] translate-y-[0.04em]" style={{ background: ORANGE }} /></span></h3>
            <p data-desc="" key={`d${active}`} className="mt-3 max-w-[36rem] text-[15px] leading-snug text-white/70 md:text-lg">{item.desc}</p>
          </div>
          <div className="relative md:pb-2">
            <Link href={to("/contact")} className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full pe-1.5 ps-5 text-sm font-medium text-white" style={{ background: ORANGE }}>
              {p.core.cta}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
            </Link>
          </div>
        </div>
        <div data-board="" dir="ltr" className="mt-4 grid grid-cols-5 gap-2 md:grid-cols-10 md:gap-3">
          {core.map((service, i) => {
            const on = i === active;
            return (
              <div key={i} data-key="">
                <button type="button" aria-label={service.name} aria-pressed={on} onClick={() => press(i)} onMouseEnter={() => press(i)} onFocus={() => press(i)} className="relative block h-[clamp(64px,9vw,128px)] w-full cursor-pointer !rounded-[22%]">
                  <span data-spark="" aria-hidden="true" className="pointer-events-none invisible absolute inset-0 rounded-[22%] border-[3px]" style={{ borderColor: ORANGE }} />
                  <span aria-hidden="true" className="absolute inset-0 translate-y-[12%] rounded-[22%]" style={{ background: on ? "#b8441c" : "var(--nc-ink)", opacity: on ? 1 : 0.45 }} />
                  <span data-cap="" className="absolute inset-0 flex items-center justify-center rounded-[22%] text-[clamp(1.5rem,3.4vw,3.2rem)] font-medium transition-colors duration-200" style={{ ...NUM, background: on ? ORANGE : "var(--nc-ink)", color: on ? INK : "var(--nc-paper)", boxShadow: "inset 0 -5px 0 rgba(0,0,0,.2), inset 0 3px 0 rgba(255,255,255,.14)" }}>{DIGITS[i]}</span>
                </button>
              </div>
            );
          })}
        </div>
        <p data-reveal="" className="nc-mono mt-6 text-[10px] font-medium uppercase text-black/45 max-md:hidden md:text-[11px]">{HINT[lang === "ar" ? "ar" : "en"]}</p>
      </div>
    </section>
  );
}
