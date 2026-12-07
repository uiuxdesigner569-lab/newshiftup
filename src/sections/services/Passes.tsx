import { useRef } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { Go, GoMark, INK, ORANGE, PURPLE, ScrollTrigger, SectionTag, Split, gsap, pad2, prefersReduced, to, useGSAP } from "@/sections/home-new/shared";

/**
 * Who we build for, as four passes: one plain paper ticket per audience, told apart by a small dot and the
 * colour of its tear-off stub, the button, orange and purple in a checker. Each slides in from its own side and lifts a little
 * when you point at it.
 */

const TONES = [{ bg: ORANGE, fg: INK }, { bg: PURPLE, fg: "#ffffff" }, { bg: PURPLE, fg: "#ffffff" }, { bg: ORANGE, fg: INK }];
const WORDS = {
  en: { who: "Who we build for", title: ["Who we", "build for."], note: "One pass for each kind of client", pass: "Pass", admit: "Admit one" },
  ar: { who: "لمن نبني", title: ["لمن", "نبني؟"], note: "تذكرة لكل نوع من العملاء", pass: "تذكرة", admit: "تذكرة دخول" },
};

// PREVIEW ONLY: which button is shown (a is the tear-off stub), until one is chosen.
type Look = "a" | "e" | "f" | "g" | "h";
const LOOKS: Look[] = ["a", "e", "f", "g", "h"];
function readLook(): Look {
  const picked = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.cta;
  return picked && (LOOKS as string[]).includes(picked) ? (picked as Look) : "a";
}
const INKY = "#0a0a0a";

/** Four more ways the pass's button could look: a sticker, a fill that wipes in, a scribbled underline, a marquee. */
function PassCta({ look, tone, text }: { look: Exclude<Look, "a">; tone: { bg: string; fg: string }; text: string }) {
  const { isRTL } = useI18n();
  const ref = useRef<HTMLAnchorElement>(null);
  const loop = useRef<gsap.core.Tween | null>(null);
  const dir = isRTL ? -1 : 1;

  useGSAP(() => {
    const el = ref.current;
    if (!el || look !== "h" || prefersReduced()) return;
    loop.current = gsap.to(el.querySelector("[data-track]"), { xPercent: -50 * dir, duration: 7, ease: "none", repeat: -1, paused: true });
  }, { scope: ref, dependencies: [look, isRTL] });

  const hover = (on: boolean) => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    if (look === "e") gsap.to(el, { rotation: on ? 0 : dir * -2.5, x: on ? dir * 4 : 0, y: on ? 4 : 0, boxShadow: on ? `${dir * 2}px 2px 0 0 ${INKY}` : `${dir * 6}px 6px 0 0 ${INKY}`, duration: on ? 0.25 : 0.5, ease: on ? "power3.out" : "back.out(2.5)", overwrite: true });
    if (look === "f") {
      gsap.to(el.querySelector("[data-fill]"), { scaleX: on ? 1 : 0, duration: on ? 0.55 : 0.4, ease: on ? "power3.out" : "power2.in", overwrite: true });
      gsap.to(el.querySelector("[data-word]"), { color: on ? tone.fg : "inherit", duration: 0.3, overwrite: true });
    }
    if (look === "g" && on) {
      const path = el.querySelector<SVGPathElement>("[data-scribble]");
      if (path) { const len = path.getTotalLength(); gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", overwrite: true }); }
    }
    if (look === "h") { if (on) loop.current?.play(); else loop.current?.pause(); }
  };
  const events = { onMouseEnter: () => hover(true), onMouseLeave: () => hover(false), onFocus: () => hover(true), onBlur: () => hover(false) };

  if (look === "e") return (
    // A sticker slapped on the pass: thick outline, hard shadow, a tilt. Pointing at it presses it flat.
    <Link ref={ref} href={to("/contact")} {...events} className="nc-keep group inline-flex h-[60px] cursor-pointer items-center gap-3 rounded-[16px] border-[2.5px] px-6 text-[17px] font-semibold md:h-[64px] md:text-[18px]" style={{ background: tone.bg, color: tone.fg, borderColor: INKY, boxShadow: `${dir * 6}px 6px 0 0 ${INKY}`, rotate: `${dir * -2.5}deg` }}>
      {text}
      <GoMark className="text-[18px]" />
    </Link>
  );

  if (look === "f") return (
    // An outlined bar; the pass's colour wipes in from the reading side when you point at it.
    <Link ref={ref} href={to("/contact")} {...events} className="group relative flex h-[64px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-full border-2 border-current pe-2 ps-6 md:h-[70px]">
      <span data-fill="" aria-hidden="true" className="nc-keep absolute inset-0 scale-x-0" style={{ background: tone.bg, transformOrigin: isRTL ? "100% 50%" : "0% 50%" }} />
      <span data-word="" className="nc-tight relative text-[18px] font-semibold md:text-[20px]">{text}</span>
      <Go className="nc-keep relative h-11 w-11 bg-black text-white md:h-12 md:w-12" />
    </Link>
  );

  if (look === "g") return (
    // Words, big, with a marker scribble under them that draws itself again when you point at it.
    <Link ref={ref} href={to("/contact")} {...events} className="group inline-flex cursor-pointer flex-col items-start">
      <span className="nc-tight flex items-center gap-3 text-[26px] font-semibold leading-none md:text-[32px]">{text}<GoMark className="text-[22px] transition-transform duration-300 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5 md:text-[26px]" /></span>
      <svg aria-hidden="true" viewBox="0 0 220 22" preserveAspectRatio="none" className="mt-2 h-[14px] w-full rtl:-scale-x-100">
        <path data-scribble="" d="M3 13c22-9 40-9 58-2s34 8 52 0 36-9 52-2 30 7 52 0" fill="none" stroke={tone.bg} strokeWidth="6" strokeLinecap="round" />
      </svg>
    </Link>
  );

  return (
    // A black bar whose words start to run like a ticker when you point at it; the arrow waits at the end.
    <Link ref={ref} href={to("/contact")} {...events} aria-label={text} className="nc-keep group relative flex h-[64px] w-full cursor-pointer items-center overflow-hidden rounded-full bg-[#0d0d0d] text-white md:h-[70px]">
      <span aria-hidden="true" className="min-w-0 flex-1 overflow-hidden ps-5 md:ps-6" style={{ maskImage: `linear-gradient(${isRTL ? 270 : 90}deg,#000 84%,transparent)` }}>
        <span data-track="" className="flex w-max items-center">
          {[0, 1].map((half) => (
            <span key={half} className="flex items-center">
              {[0, 1, 2, 3].map((k) => <span key={k} className="flex items-center gap-5 pe-5 ps-1 text-[18px] font-semibold md:text-[20px]">{text}<span className="h-2 w-2 rounded-full" style={{ background: tone.bg }} /></span>)}
            </span>
          ))}
        </span>
      </span>
      <Go className="me-2 h-11 w-11 md:h-12 md:w-12" style={{ background: tone.bg, color: tone.fg }} />
    </Link>
  );
}

export function ServicesPasses() {
  const { t, isRTL, lang } = useI18n();
  const p = t.servicesPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const dir = isRTL ? -1 : 1;
  const root = useRef<HTMLElement>(null);
  const look = readLook();

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-pass]", el).forEach((pass, i) => {
      const side = (i % 2 ? 1 : -1) * dir;
      const tl = gsap.timeline({ paused: true })
        .fromTo(pass, { autoAlpha: 0, x: side * 220, rotation: side * 7 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.95, ease: "back.out(1.3)" }, window.innerWidth >= 1024 ? (i % 2) * 0.14 : 0);
      // A trigger of its own, not one attached to the timeline: those are set up a tick late and can be lost when the page is rebuilt while scrolled past them.
      ScrollTrigger.create({ trigger: pass, start: "top 86%", once: true, onEnter: () => tl.play() });
    });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });

  const lift = (e: { currentTarget: HTMLElement }, on: boolean) => {
    if (prefersReduced() || window.innerWidth < 640) return;
    gsap.to(e.currentTarget.querySelector("[data-card]"), { y: on ? -6 : 0, duration: on ? 0.4 : 0.55, ease: on ? "back.out(2.2)" : "power3.out", overwrite: true });
  };

  // The stub leans away from the pass on its outer corner, as if it is about to be torn off.
  const tear = (e: { currentTarget: HTMLElement }, on: boolean) => {
    const stub = e.currentTarget.querySelector("[data-stub]");
    if (!stub || prefersReduced()) return;
    gsap.to(stub, { rotation: on ? dir * 9 : 0, x: on ? dir * 7 : 0, y: on ? 3 : 0, transformOrigin: isRTL ? "100% 100%" : "0% 100%", duration: on ? 0.5 : 0.6, ease: on ? "back.out(2.4)" : "elastic.out(1, 0.5)", overwrite: true });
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
              <article key={i} data-pass="" onMouseEnter={(e) => lift(e, true)} onMouseLeave={(e) => lift(e, false)} className="flex">
                <div data-card="" className="flex min-w-0 flex-1 flex-col rounded-[28px] border border-black/10 bg-white p-6 md:rounded-[34px] md:p-8">
                  <p className="nc-mono flex items-center justify-between text-[11px] font-medium uppercase text-black/50"><span className="flex items-center gap-2"><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: tone.bg }} />{w.pass} <span dir="ltr">{pad2(i + 1)}</span></span><span dir="ltr">SHIFT UP</span></p>
                  <h3 className="nc-tight mt-5 text-[clamp(1.8rem,2.9vw,2.9rem)] font-medium leading-[1.06]">{a.name}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-black/70 md:text-[15px]">{a.desc}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {a.deliverables.map((item, k) => <li key={k} className="rounded-full border border-black/15 px-3 py-1.5 text-[12.5px] font-medium">{item}</li>)}
                  </ul>
                  <div className="mt-auto pt-7">
                    {/* The button is the pass's tear-off stub: the body says what you get, a perforated line, and the stub with
                        the arrow, which starts to tear away when you point at it. */}
                    {look === "a" ? (
                    <Link href={to("/contact")} onMouseEnter={(e) => tear(e, true)} onMouseLeave={(e) => tear(e, false)} onFocus={(e) => tear(e, true)} onBlur={(e) => tear(e, false)} className="nc-keep group relative flex h-[68px] cursor-pointer items-stretch md:h-[76px]" style={{ color: tone.fg }}>
                      <span className="flex min-w-0 flex-1 flex-col justify-center rounded-s-[18px] ps-5 pe-4 md:ps-6" style={{ background: tone.bg }}>
                        <span className="nc-mono text-[9.5px] font-medium uppercase opacity-60 md:text-[10px]">{w.admit} <span dir="ltr">N° {pad2(i + 1)}</span></span>
                        <span className="nc-tight mt-0.5 truncate text-[17px] font-semibold leading-tight md:text-[19px]">{a.ctaText}</span>
                      </span>
                      <span aria-hidden="true" className="relative w-0 border-s-2 border-dashed" style={{ borderColor: tone.bg, background: tone.bg }}>
                        <span className="absolute -top-2 h-4 w-4 -translate-x-1/2 rounded-full bg-white rtl:translate-x-1/2" style={{ insetInlineStart: 0 }} />
                        <span className="absolute -bottom-2 h-4 w-4 -translate-x-1/2 rounded-full bg-white rtl:translate-x-1/2" style={{ insetInlineStart: 0 }} />
                        <span className="absolute inset-y-2.5 start-0 -ms-px border-s-2 border-dashed opacity-40" style={{ borderColor: tone.fg }} />
                      </span>
                      <span data-stub="" className="flex w-[68px] shrink-0 items-center justify-center rounded-e-[18px] md:w-[84px]" style={{ background: tone.bg }}>
                        <Go className="h-10 w-10 md:h-11 md:w-11" />
                      </span>
                    </Link>
                    ) : <PassCta look={look} tone={tone} text={a.ctaText} />}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
