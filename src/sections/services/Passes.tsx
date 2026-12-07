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

// PREVIEW ONLY: which of the four buttons is shown (a is the tear-off stub), until one is chosen.
type Look = "a" | "b" | "c" | "d";
const LOOKS: Look[] = ["a", "b", "c", "d"];
function readLook(): Look {
  const picked = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.cta;
  return picked && (LOOKS as string[]).includes(picked) ? (picked as Look) : "a";
}
const CTA_WORDS = {
  en: { enter: "Enter", key: "Shift" },
  ar: { enter: "إدخال", key: "Shift" },
};
// The bars of the barcode: widths in px, a gap after each.
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 2, 1, 4, 1];

/** The other three ways the pass's button could look: a barcode that gets scanned, a terminal command, a Shift key. */
function PassCta({ look, tone, text, n }: { look: Exclude<Look, "a">; tone: { bg: string; fg: string }; text: string; n: number }) {
  const { lang, isRTL } = useI18n();
  const cw = CTA_WORDS[lang === "ar" ? "ar" : "en"];
  const ref = useRef<HTMLAnchorElement>(null);
  const deep = `color-mix(in srgb, ${tone.bg} 62%, #000)`;

  useGSAP(() => {
    const el = ref.current;
    if (!el || prefersReduced() || look !== "c") return;
    gsap.to(el.querySelector("[data-caret]"), { autoAlpha: 0, duration: 0.5, ease: "steps(1)", repeat: -1, yoyo: true });
  }, { scope: ref, dependencies: [look] });

  const hover = (on: boolean) => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    if (look === "b") {
      const beam = el.querySelector("[data-beam]"), code = el.querySelector<HTMLElement>("[data-code]");
      if (!beam || !code) return;
      if (on) gsap.fromTo(beam, { x: 0, autoAlpha: 1 }, { x: (isRTL ? -1 : 1) * (code.offsetWidth - 3), duration: 0.55, ease: "power2.inOut", yoyo: true, repeat: 1, overwrite: true, onComplete: () => { gsap.to(beam, { autoAlpha: 0, duration: 0.2 }); } });
      gsap.to(el.querySelector("[data-label]"), { x: on ? (isRTL ? -6 : 6) : 0, duration: 0.4, ease: "power3.out", overwrite: true });
    }
    if (look === "c") gsap.to(el.querySelector("[data-cap]"), { y: on ? 3 : 0, boxShadow: on ? "0 1px 0 0 #9a9a9a" : "0 4px 0 0 #9a9a9a", duration: on ? 0.12 : 0.3, ease: on ? "power2.out" : "back.out(3)", overwrite: true });
    if (look === "d") gsap.to(el, { y: on ? 6 : 0, boxShadow: on ? `0 2px 0 0 ${deep}` : `0 8px 0 0 ${deep}`, duration: on ? 0.14 : 0.35, ease: on ? "power2.out" : "back.out(3)", overwrite: true });
  };
  const events = { onMouseEnter: () => hover(true), onMouseLeave: () => hover(false), onFocus: () => hover(true), onBlur: () => hover(false) };

  if (look === "b") return (
    // A boarding-pass barcode: a red line scans it when you point at it.
    <Link ref={ref} href={to("/contact")} {...events} className="nc-keep group flex h-[72px] cursor-pointer items-stretch gap-3 rounded-[18px] p-2 ps-5 md:h-[80px] md:ps-6" style={{ background: tone.bg, color: tone.fg }}>
      <span data-label="" className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="nc-mono text-[9.5px] font-medium uppercase opacity-60 md:text-[10px]"><span dir="ltr">N° {pad2(n)}</span></span>
        <span className="nc-tight mt-0.5 flex items-center gap-2 truncate text-[17px] font-semibold leading-tight md:text-[19px]">{text}</span>
      </span>
      <span data-code="" dir="ltr" className="relative flex w-[112px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[12px] bg-white px-3 text-black md:w-[132px]">
        <span aria-hidden="true" className="flex h-[30px] items-stretch gap-[2px] md:h-[34px]">{BARS.map((b, k) => <span key={k} className="bg-black" style={{ width: b }} />)}</span>
        <span className="nc-mono mt-1 text-[8.5px] tracking-[.2em] text-black/60">SU-{pad2(n)}-{2016 + n}</span>
        <span data-beam="" aria-hidden="true" className="absolute inset-y-1 left-1.5 w-[3px] rounded-full bg-[#ff2d2d] opacity-0 shadow-[0_0_12px_3px_rgba(255,45,45,.55)]" style={isRTL ? { left: "auto", right: 6 } : undefined} />
      </span>
    </Link>
  );

  if (look === "c") return (
    // A terminal line: a prompt, the words as the command, a blinking caret, and an Enter key that goes down.
    <Link ref={ref} href={to("/contact")} {...events} className="nc-keep group flex h-[72px] cursor-pointer items-center gap-3 rounded-[18px] bg-[#0d0d0d] pe-3 ps-5 text-white md:h-[80px] md:ps-6">
      <span className="nc-mono text-[17px] font-medium md:text-[19px]" style={{ color: tone.bg }}>{isRTL ? "‹" : "›"}</span>
      <span className="flex min-w-0 flex-1 items-center">
        <span className="truncate text-[16px] font-medium md:text-[18px]">{text}</span>
        <span data-caret="" aria-hidden="true" className="ms-1 h-[1.2em] w-[9px] shrink-0" style={{ background: tone.bg }} />
      </span>
      <span data-cap="" className="nc-mono flex h-11 shrink-0 items-center gap-2 rounded-[10px] bg-white px-3.5 text-[11px] font-medium uppercase text-black md:h-12" style={{ boxShadow: "0 4px 0 0 #9a9a9a" }}>
        {cw.enter}
        <GoMark className="text-[15px]" />
      </span>
    </Link>
  );

  return (
    // A Shift key: a chunky keycap in the pass's colour, the up arrow in its corner. It goes down when you point at it.
    <Link ref={ref} href={to("/contact")} {...events} className="nc-keep group relative flex h-[84px] cursor-pointer flex-col justify-between rounded-[20px] px-5 py-3.5 md:h-[92px] md:px-6" style={{ background: tone.bg, color: tone.fg, boxShadow: `0 8px 0 0 ${deep}`, marginBottom: 8 }}>
      <span className="flex items-center justify-between">
        <Go className="h-8 w-8 -rotate-90 rtl:rotate-90" />
        <span dir="ltr" className="nc-mono text-[10px] font-medium uppercase opacity-60">{cw.key}</span>
      </span>
      <span className="nc-tight truncate text-[18px] font-semibold leading-tight md:text-[20px]">{text}</span>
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
                    ) : <PassCta look={look} tone={tone} text={a.ctaText} n={i + 1} />}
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
