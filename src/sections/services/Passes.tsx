import { useRef } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { INK, ORANGE, PURPLE, ScrollTrigger, SectionTag, Split, gsap, pad2, prefersReduced, to, useGSAP } from "@/sections/home-new/shared";

/**
 * Who we build for, as four passes: one ticket per audience. The ticket itself is plain paper; only its stub
 * carries a colour, orange and purple in a checker. Each slides in from its own side, its barcode prints
 * itself and its punch mark lands; the stub leans away along the perforation when you point at the ticket,
 * ready to be torn off.
 */

const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.04em" } as const;
const TONES = [{ bg: ORANGE, fg: INK }, { bg: PURPLE, fg: "#ffffff" }, { bg: PURPLE, fg: "#ffffff" }, { bg: ORANGE, fg: INK }];
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 2, 4, 1, 3, 1, 2, 1, 1, 4, 2];
const SEAT = ["LMS", "MVP", "ERP", "∞"];
const WORDS = {
  en: { who: "Who we build for", title: ["Who we", "build for."], note: "One pass for each kind of client", pass: "Pass", seat: "Seat" },
  ar: { who: "لمن نبني", title: ["لمن", "نبني؟"], note: "تذكرة لكل نوع من العملاء", pass: "تذكرة", seat: "المقعد" },
};

export function ServicesPasses() {
  const { t, isRTL, lang } = useI18n();
  const p = t.servicesPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const dir = isRTL ? -1 : 1;
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-pass]", el).forEach((pass, i) => {
      const side = (i % 2 ? 1 : -1) * dir;
      const tl = gsap.timeline({ paused: true })
        .fromTo(pass, { autoAlpha: 0, x: side * 220, rotation: side * 7 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.95, ease: "back.out(1.3)" }, window.innerWidth >= 1024 ? (i % 2) * 0.14 : 0)
        .fromTo(pass.querySelectorAll("[data-bar]"), { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "power2.out", stagger: 0.025 }, ">-0.45")
        .fromTo(pass.querySelector("[data-punch]"), { scale: 0, rotation: -40 }, { scale: 1, rotation: -12, duration: 0.5, ease: "back.out(3)" }, ">-0.2");
      // A trigger of its own, not one attached to the timeline: those are set up a tick late and can be lost when the page is rebuilt while scrolled past them.
      ScrollTrigger.create({ trigger: pass, start: "top 86%", once: true, onEnter: () => tl.play() });
    });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });

  const lean = (e: { currentTarget: HTMLElement }, on: boolean) => {
    if (prefersReduced() || window.innerWidth < 640) return;
    gsap.to(e.currentTarget.querySelector("[data-stub]"), { rotation: on ? dir * 5 : 0, x: on ? dir * 8 : 0, y: on ? 6 : 0, transformOrigin: isRTL ? "100% 0%" : "0% 0%", duration: on ? 0.45 : 0.6, ease: on ? "back.out(2.4)" : "elastic.out(1,0.5)", overwrite: true });
  };

  return (
    <section ref={root} id="audiences" className="relative z-10 overflow-hidden px-5 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div data-reveal="side"><SectionTag n={1}>{w.who}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(2.3rem,5.4vw,5rem)] font-medium leading-[1]">{w.title.map((line, i) => <span key={i} className="block" style={i ? { color: ORANGE } : undefined}>{line}</span>)}</Split>
          </div>
          <p data-reveal="" className="nc-mono pb-2 text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{w.note}</p>
        </div>
        <div className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-2 lg:gap-6">
          {p.audiences.map((a, i) => {
            const tone = TONES[i % TONES.length];
            return (
              <article key={i} data-pass="" onMouseEnter={(e) => lean(e, true)} onMouseLeave={(e) => lean(e, false)} className="flex flex-col sm:flex-row">
                <div className="flex min-w-0 flex-1 flex-col rounded-[28px] border border-black/10 bg-white p-6 md:rounded-[34px] md:p-8">
                  <p className="nc-mono flex items-center justify-between text-[11px] font-medium uppercase text-black/50"><span className="flex items-center gap-2"><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: tone.bg }} />{w.pass} <span dir="ltr">{pad2(i + 1)}</span></span><span dir="ltr">SHIFT UP</span></p>
                  <h3 className="nc-tight mt-5 text-[clamp(1.8rem,2.9vw,2.9rem)] font-medium leading-[1.06]">{a.name}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-black/70 md:text-[15px]">{a.desc}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {a.deliverables.map((item, k) => <li key={k} className="rounded-full border border-black/15 px-3 py-1.5 text-[12.5px] font-medium">{item}</li>)}
                  </ul>
                  <div className="mt-auto pt-6">
                    <Link href={to("/contact")} className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
                      {a.ctaText}
                      <span className="flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: tone.bg, color: tone.fg }}>→</span>
                    </Link>
                  </div>
                </div>
                <div data-stub="" className="nc-keep relative flex shrink-0 items-center justify-between gap-4 rounded-[28px] border-t-2 border-dashed border-black/25 p-6 sm:w-[150px] sm:flex-col sm:border-s-2 sm:border-t-0 md:rounded-[34px]" style={{ background: tone.bg, color: tone.fg }}>
                  <p className="nc-mono text-[10px] font-medium uppercase opacity-70">{w.seat}</p>
                  <p dir="ltr" className="text-[2.6rem] font-medium leading-none sm:text-[3.4rem]" style={NUM}>{SEAT[i % SEAT.length]}</p>
                  <span data-punch="" aria-hidden="true" className="nc-mono flex h-12 w-12 items-center justify-center rounded-full border-2 border-current text-[10px] font-semibold">{pad2(i + 1)}</span>
                  <span dir="ltr" aria-hidden="true" className="flex h-10 items-stretch gap-[2px] sm:h-12">
                    {BARS.map((wd, k) => <span key={k} data-bar="" className="block origin-bottom bg-current" style={{ width: wd }} />)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
