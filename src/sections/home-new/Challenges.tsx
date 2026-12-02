import { useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { INK, ORANGE, PURPLE, SectionTag, gsap, pad2, prefersReduced, useGSAP, useReveal } from "./shared";

/**
 * "Challenges we've solved" on the About page: three colour cards held like a hand and dealt out as the
 * section arrives. Each problem's name is struck through once it has been read.
 */

// Worded like a closed ticket.
const SOLVED = { en: "Resolved", ar: "تم الحل" };
// Orange carries dark text (white on it is too faint at body size); purple and ink carry light text.
const TONE = [
  { bg: ORANGE, fg: INK },
  { bg: PURPLE, fg: "#ffffff" },
  { bg: "var(--nc-ink)", fg: "var(--nc-paper)" },
];
const LEAN = [-3, 1.5, -2];

/** The line is a background, so it follows the title onto a second line. */
function Cross({ children, color }: { children: ReactNode; color: string }) {
  const { isRTL } = useI18n();
  return <span data-cross="" className="[box-decoration-break:clone] [-webkit-box-decoration-break:clone]" style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundRepeat: "no-repeat", backgroundPosition: isRTL ? "100% 58%" : "0% 58%", backgroundSize: "100% 3px" }}>{children}</span>;
}

export function Challenges({ n = 3 }: { n?: number }) {
  const { t, isRTL, lang } = useI18n();
  const c = t.about.challenges;
  const dir = isRTL ? -1 : 1;
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  useReveal(root);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const cards = gsap.utils.toArray<HTMLElement>("[data-fan]", deck.current);
    const mm = gsap.matchMedia();
    // Desktop: the three cards start stacked and fanned, and are dealt into the row with the scroll.
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(cards, { xPercent: (i) => dir * (1 - i) * 92, y: (i) => 120 + Math.abs(1 - i) * 30, rotation: (i) => dir * (i - 1) * 13, ease: "none", scrollTrigger: { trigger: deck.current, start: "top 96%", end: "top 42%", scrub: 0.7 } });
    });
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      cards.forEach((card, i) => gsap.from(card, { y: 70, rotation: i % 2 ? 5 : -5, autoAlpha: 0, duration: 0.9, ease: "back.out(1.4)", scrollTrigger: { trigger: card, start: "top 90%", once: true } }));
    });
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-cross]", el).forEach((line) => {
      gsap.fromTo(line, { backgroundSize: "0% 3px" }, { backgroundSize: "100% 3px", ease: "none", scrollTrigger: { trigger: line, start: "top 78%", end: "top 52%", scrub: 0.4 } });
    });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });

  return (
    <section ref={root} id="challenges" className="relative z-10 px-6 py-16 [overflow-x:clip] md:px-12 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div data-reveal="side"><SectionTag n={n}>{c.heading}</SectionTag></div>
        <div ref={deck} className="mt-10 grid gap-5 md:mt-14 md:grid-cols-3 md:gap-0">
          {c.items.map((it, i) => {
            const tone = TONE[i % TONE.length];
            return (
              // GSAP owns this holder's transform; the lean and the hover lift live on the card inside.
              <div key={it.title} data-fan="" className="relative hover:z-10 md:-mx-1.5" style={{ zIndex: i === 1 ? 2 : 1, willChange: "transform" }}>
                <article className="relative flex min-h-[290px] rotate-[var(--lean)] flex-col justify-between overflow-hidden rounded-[30px] p-6 shadow-[0_26px_44px_-26px_rgba(0,0,0,.55)] transition-[rotate,translate] duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] hover:-translate-y-3 hover:rotate-0 md:min-h-[410px] md:p-8" style={{ background: tone.bg, color: tone.fg, ["--lean" as string]: `${dir * LEAN[i % LEAN.length]}deg` }}>
                  <span aria-hidden="true" className="nc-mono pointer-events-none absolute -top-5 end-4 text-[130px] font-medium leading-none opacity-[0.16] md:text-[190px]"><bdi dir="ltr">{pad2(i + 1)}</bdi></span>
                  <p className="nc-mono relative text-[10px] font-medium uppercase md:text-[11px]"><span className="inline-block rounded-full border border-current px-2.5 py-1">{SOLVED[lang === "ar" ? "ar" : "en"]}</span></p>
                  <div className="relative">
                    <h3 className="nc-tight text-[1.9rem] font-medium leading-[1.06] md:text-[clamp(1.7rem,2.7vw,2.7rem)]"><Cross color={tone.fg}>{it.title}</Cross></h3>
                    <p className="mt-4 max-w-[26rem] text-[15px] leading-snug opacity-85">{it.desc}</p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
