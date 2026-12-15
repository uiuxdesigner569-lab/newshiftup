import { useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { INK, ORANGE, PURPLE, YELLOW, Rise, SectionTag, Split, ScrollTrigger, gsap, pad2, prefersReduced, to, useCopy, useGSAP, useReveal } from "./shared";
import { Cta } from "./Cta";

/**
 * "How we build": the seven stages as a stack of index cards. Each card slides up over the one before it
 * and stops one tab lower, so the tabs of the finished stages pile up into the list of what has been done.
 * The cards are plain `position: sticky`; GSAP only brings each card's content in as it arrives.
 * Sizes come from three variables on the list: `--pt` where the stack starts, `--pk` the height of a tab,
 * `--ph` the height of the last card. Every card is as much taller as it has tabs after it, so all of
 * them end on the same line and leave together.
 */

const PAPER = "#f6f4ef";
const GREEN = "#2fbf71";
const SOFT = "#d8d3ce";
const SPARK = "M50 0C54 34 66 46 100 50C66 54 54 66 50 100C46 66 34 54 0 50C34 46 46 34 50 0Z";
const TONES = [
  { bg: PAPER, fg: INK, panel: "#e7e3dc", chip: ORANGE, chipFg: INK },
  { bg: PURPLE, fg: "#ffffff", panel: "rgba(255,255,255,.14)", chip: YELLOW, chipFg: INK },
  { bg: "#0a0a0a", fg: "#f2f2ee", panel: "#1c1c1c", chip: ORANGE, chipFg: INK },
  { bg: YELLOW, fg: INK, panel: "rgba(255,255,255,.34)", chip: INK, chipFg: "#ffffff" },
  { bg: ORANGE, fg: INK, panel: "rgba(255,255,255,.26)", chip: INK, chipFg: "#ffffff" },
  { bg: PAPER, fg: INK, panel: "#e7e3dc", chip: PURPLE, chipFg: "#ffffff" },
  { bg: PURPLE, fg: "#ffffff", panel: "rgba(255,255,255,.14)", chip: ORANGE, chipFg: INK },
];
const WORDS = {
  en: { lede: "Seven stages, one team. Every system we ship takes the same road, from the first question to the day it has to grow.", of: "of" },
  ar: { lede: "سبع مراحل وفريق واحد. كل نظام نبنيه يمشي نفس الطريق، من أول سؤال لحد اليوم اللي لازم يكبر فيه.", of: "من" },
};
const mono = { fontFamily: "var(--nc-mono)" } as const;

/** A piece of a drawing: `tilt` is where it rests, the inner group is what the entrance and the loops move. */
function P({ tilt, bob, children }: { tilt?: string; bob?: boolean; children: ReactNode }) {
  return <g transform={tilt}><g data-a="" data-bob={bob ? "" : undefined}>{children}</g></g>;
}
const bar = (x: number, y: number, w: number, fill: string, h = 8, o = 1) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={o} />;

/** One drawing per stage, on a 400 by 300 board. Text inside is code, so it stays left to right. */
const ART: ReactNode[] = [
  // Understand: notes from the first talks, a question, and a close look at the user
  <>
    <P tilt="rotate(-7 105 108)"><rect x="38" y="46" width="134" height="122" rx="14" fill={YELLOW} />{bar(56, 68, 84, INK, 10)}{bar(56, 90, 98, INK, 7, 0.35)}{bar(56, 106, 66, INK, 7, 0.35)}<circle cx="64" cy="142" r="9" fill={INK} />{bar(80, 138, 54, INK, 8, 0.5)}</P>
    <P tilt="rotate(6 300 88)" bob><rect x="238" y="30" width="126" height="112" rx="14" fill="#fff" /><text x="301" y="113" textAnchor="middle" fontSize="84" fontWeight="700" fill={PURPLE}>?</text></P>
    <P tilt="rotate(3 150 222)"><rect x="76" y="180" width="150" height="86" rx="14" fill={ORANGE} />{bar(94, 200, 92, "#fff", 9)}{bar(94, 220, 112, "#fff", 7, 0.6)}{bar(94, 236, 70, "#fff", 7, 0.6)}</P>
    <P><circle cx="300" cy="210" r="42" fill="#fff" stroke={INK} strokeWidth="11" /><path d="M331 242l30 30" stroke={INK} strokeWidth="14" strokeLinecap="round" /><circle cx="300" cy="199" r="11" fill={PURPLE} /><path d="M280 229a20 17 0 0 1 40 0Z" fill={PURPLE} /></P>
  </>,
  // Design: an artboard with one block selected, the swatches, and the designer's cursor
  <>
    <P><rect x="42" y="46" width="262" height="196" rx="16" fill="#fff" />{bar(62, 66, 60, SOFT, 8)}<rect x="62" y="92" width="104" height="124" rx="12" fill={ORANGE} />{bar(184, 100, 96, INK, 11)}{bar(184, 122, 70, INK, 11)}{bar(184, 150, 100, SOFT, 7)}{bar(184, 166, 84, SOFT, 7)}<rect x="184" y="192" width="64" height="22" rx="11" fill={PURPLE} /></P>
    <P><rect x="54" y="84" width="120" height="140" fill="none" stroke={INK} strokeWidth="2.5" />{[[54, 84], [174, 84], [54, 224], [174, 224]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 5} y={y - 5} width="10" height="10" fill="#fff" stroke={INK} strokeWidth="2.5" />)}</P>
    <P tilt="rotate(5 340 120)"><rect x="318" y="62" width="46" height="126" rx="23" fill="#fff" /><circle cx="341" cy="88" r="13" fill={PURPLE} /><circle cx="341" cy="125" r="13" fill={ORANGE} /><circle cx="341" cy="162" r="13" fill={YELLOW} /></P>
    <P bob><path d="M186 212l34 20-15 4-8 14Z" fill={YELLOW} stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" /><rect x="212" y="240" width="74" height="26" rx="13" fill={YELLOW} /><text x="249" y="257.5" textAnchor="middle" fontSize="13" fontWeight="600" fill={INK} style={mono}>design</text></P>
  </>,
  // Build: the editor, the code going in, and the build passing in the terminal
  <>
    <P><rect x="36" y="38" width="286" height="204" rx="16" fill="#fff" /><circle cx="58" cy="60" r="5" fill={ORANGE} /><circle cx="74" cy="60" r="5" fill={YELLOW} /><circle cx="90" cy="60" r="5" fill={GREEN} />{bar(116, 55, 88, SOFT, 10)}</P>
    <P>{bar(58, 92, 54, PURPLE, 10)}{bar(120, 92, 92, INK, 10)}{bar(78, 114, 70, ORANGE, 10)}{bar(156, 114, 46, SOFT, 10)}{bar(78, 136, 112, INK, 10)}{bar(98, 158, 60, YELLOW, 10)}{bar(166, 158, 84, SOFT, 10)}{bar(78, 180, 40, PURPLE, 10)}{bar(58, 202, 30, INK, 10)}<rect data-blink="" x="96" y="199" width="9" height="16" rx="2" fill={ORANGE} /></P>
    <P tilt="rotate(-4 290 236)" bob><rect x="212" y="208" width="156" height="58" rx="14" fill={PURPLE} /><text x="230" y="243" fontSize="16" fontWeight="600" fill="#fff" style={mono}>$ build</text><circle cx="340" cy="237" r="13" fill={GREEN} /><path d="M334 237l4.5 4.5 8-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></P>
  </>,
  // Test: the checklist ticked off line by line, and the stamp
  <>
    <P><rect x="44" y="34" width="232" height="232" rx="16" fill="#fff" />{bar(66, 56, 92, INK, 11)}</P>
    {[0, 1, 2, 3].map((r) => (
      <P key={r}><circle cx="78" cy={104 + r * 42} r="13" fill={r < 3 ? GREEN : SOFT} />{r < 3 && <path d={`M72 ${104 + r * 42}l4.5 4.5 8-9`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}{bar(104, 99 + r * 42, [130, 96, 116, 80][r], r < 3 ? INK : SOFT, 10, r < 3 ? 0.8 : 1)}</P>
    ))}
    <P tilt="rotate(-12 300 190)" bob><rect x="232" y="160" width="140" height="58" rx="12" fill="#fff" stroke={PURPLE} strokeWidth="5" /><text x="302" y="197" textAnchor="middle" fontSize="20" fontWeight="700" fill={PURPLE} style={mono}>PASSED</text></P>
  </>,
  // Launch: the site in the browser, live, with the sparks of the day it ships
  <>
    <P><rect x="44" y="52" width="264" height="198" rx="16" fill="#fff" /><path d="M44 96V68a16 16 0 0 1 16-16h232a16 16 0 0 1 16 16v28Z" fill={INK} /><circle cx="66" cy="74" r="5" fill="#fff" /><circle cx="82" cy="74" r="5" fill="#fff" /><rect x="100" y="63" width="150" height="22" rx="11" fill="#fff" opacity=".18" />{bar(66, 122, 120, INK, 13)}{bar(66, 146, 84, INK, 13)}{bar(66, 176, 150, SOFT, 8)}<rect x="66" y="204" width="74" height="26" rx="13" fill={PURPLE} /><rect x="226" y="116" width="62" height="112" rx="12" fill={YELLOW} /></P>
    <P tilt="rotate(6 312 62)" bob><rect x="256" y="30" width="112" height="46" rx="23" fill={INK} /><circle data-blink="" cx="282" cy="53" r="7" fill={GREEN} /><text x="322" y="59.5" textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff" style={mono}>LIVE</text></P>
    <P><path d={SPARK} transform="translate(318 150) scale(.5)" fill="#fff" /></P>
    <P bob><path d={SPARK} transform="translate(12 186) scale(.34)" fill={PURPLE} /></P>
    <P><path d={SPARK} transform="translate(336 226) scale(.26)" fill={INK} /></P>
  </>,
  // Support: the conversation that keeps going after launch, and the ticket closed
  <>
    <P><path d="M40 60a18 18 0 0 1 18-18h176a18 18 0 0 1 18 18v64a18 18 0 0 1-18 18H82l-26 22v-22a18 18 0 0 1-16-18Z" fill="#fff" />{bar(64, 68, 150, INK, 10, 0.85)}{bar(64, 90, 112, INK, 10, 0.4)}{bar(64, 112, 74, INK, 10, 0.4)}</P>
    <P bob><path d="M362 152a18 18 0 0 0-18-18H178a18 18 0 0 0-18 18v56a18 18 0 0 0 18 18h142l26 22v-22a18 18 0 0 0 16-18Z" fill={PURPLE} />{bar(184, 158, 146, "#fff", 10)}{bar(184, 180, 100, "#fff", 10, 0.6)}{[0, 1, 2].map((d) => <circle key={d} data-blink="" cx={190 + d * 16} cy="207" r="4.5" fill="#fff" />)}</P>
    <P tilt="rotate(-5 110 240)"><rect x="40" y="216" width="146" height="50" rx="25" fill={INK} /><circle cx="66" cy="241" r="13" fill={GREEN} /><path d="M60 241l4.5 4.5 8-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><text x="126" y="246.5" textAnchor="middle" fontSize="14" fontWeight="600" fill="#fff" style={mono}>resolved</text></P>
  </>,
  // Scale: the same system carrying more every month
  <>
    <P><rect x="40" y="40" width="292" height="220" rx="16" fill="#fff" />{bar(62, 62, 76, INK, 11)}{bar(62, 84, 46, SOFT, 8)}<path d="M62 232h248" stroke={SOFT} strokeWidth="3" strokeLinecap="round" /></P>
    {[44, 62, 58, 88, 112, 146].map((h, i) => <P key={i}><rect data-grow="" x={68 + i * 41} y={230 - h} width="27" height={h} rx="7" fill={[PURPLE, PURPLE, ORANGE, PURPLE, ORANGE, YELLOW][i]} /></P>)}
    <P bob><path d="M70 180 152 160 234 116 300 74" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M276 68l28 2-9 27" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></P>
    <P tilt="rotate(8 340 210)"><circle cx="344" cy="206" r="34" fill={ORANGE} /><path d="M344 188l18 20h-11v16h-14v-16h-11z" fill="#fff" /></P>
  </>,
];

export function Process({ n = 1 }: { n?: number }) {
  const { t, lang } = useI18n();
  const c = useCopy();
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const h = t.headings.engine;
  const stages = t.engine.stages;
  const N = stages.length;
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-card]", root.current).forEach((card) => {
      const pieces = card.querySelectorAll("[data-a]");
      gsap.set(card.querySelectorAll("[data-d]"), { autoAlpha: 0, y: 20 });
      gsap.set(pieces, { autoAlpha: 0, scale: 0.55, transformOrigin: "50% 50%" });
      ScrollTrigger.create({
        trigger: card,
        start: "top 82%",
        once: true,
        onEnter: () => {
          gsap.timeline()
            .fromTo(card.querySelectorAll(".nc-rise > span"), { yPercent: 125, y: 0 }, { yPercent: 0, duration: 0.95, ease: "ncOut", stagger: 0.03 }, 0.05)
            .to(card.querySelectorAll("[data-d]"), { autoAlpha: 1, y: 0, duration: 0.85, ease: "ncOut", stagger: 0.09 }, 0.2)
            .to(pieces, { autoAlpha: 1, scale: 1, duration: 0.75, ease: "back.out(1.9)", stagger: 0.08 }, 0.25)
            .fromTo(card.querySelectorAll("[data-grow]"), { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.07 }, 0.45);
        },
      });
    });
    gsap.utils.toArray<SVGGElement>("[data-bob]", root.current).forEach((el, i) => gsap.to(el, { y: i % 2 ? 7 : -7, duration: 2.2 + (i % 3) * 0.5, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.4 }));
    gsap.to("[data-blink]", { opacity: 0.15, duration: 0.55, ease: "power1.inOut", repeat: -1, yoyo: true, stagger: 0.18 });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });

  return (
    <section ref={root} id="process" className="relative z-10 px-4 pb-16 pt-16 md:px-12 md:pb-24 md:pt-24" aria-label={`${h.lead} ${h.accent}`}>
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-6 px-2 md:flex-row md:items-end md:justify-between md:px-0">
          <div>
            <div data-reveal="side"><SectionTag n={n}>{h.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(2.8rem,6vw,5.4rem)] font-normal uppercase leading-[0.98]">{h.lead} <span style={{ color: ORANGE }}>{h.accent}</span></Split>
          </div>
          <p data-reveal="" className="max-w-[26rem] text-[15px] leading-snug text-black/70 md:pb-2 md:text-base">{w.lede}</p>
        </div>

        <ol
          className="mt-10 [--pk:34px] [--pt:78px] md:mt-14 md:[--pk:min(46px,5.4svh)] md:[--pt:92px]"
          style={{ "--ph": `max(330px, calc(100svh - var(--pt) - ${N - 1} * var(--pk) - 18px))` } as React.CSSProperties}
        >
          {stages.map((s, i) => {
            const tone = TONES[i % TONES.length];
            return (
              <li key={i} data-card="" className="sticky" style={{ top: `calc(var(--pt) + ${i} * var(--pk))`, height: `calc(var(--ph) + ${N - 1 - i} * var(--pk))`, zIndex: i + 1 }}>
                <article className="nc-keep flex h-full flex-col overflow-hidden rounded-[22px] shadow-[0_-16px_34px_-22px_rgba(0,0,0,.55)] md:rounded-[30px]" style={{ background: tone.bg, color: tone.fg, borderTop: "1px solid rgba(255,255,255,.16)" }}>
                  {/* The tab: all that stays in view once the next card has covered this one */}
                  <header className="flex shrink-0 items-center gap-3 px-4 md:px-8" style={{ height: "var(--pk)" }}>
                    <span dir="ltr" className="nc-mono rounded-[7px] px-1.5 py-0.5 text-[11px] font-semibold leading-none md:text-xs" style={{ background: tone.chip, color: tone.chipFg }}>{pad2(i + 1)}</span>
                    <span className="nc-mono text-[11px] font-medium uppercase md:text-xs">{s.name}</span>
                    <span className="nc-mono ms-auto text-[10px] uppercase opacity-60 md:text-[11px]">{s.tag}</span>
                  </header>
                  <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4 px-4 pb-4 md:grid-cols-[1fr_0.92fr] md:grid-rows-1 md:items-stretch md:gap-8 md:px-8 md:pb-8" style={{ height: `calc(var(--ph) - var(--pk))` }}>
                    <div className="flex flex-col justify-center pt-2 md:pt-0">
                      <p data-d="" dir="ltr" className="nc-mono text-[10px] uppercase opacity-60 rtl:text-end md:text-[11px]">{pad2(i + 1)} / {pad2(N)}</p>
                      <h3 className="nc-tight mt-2 text-[clamp(2.1rem,5.4vw,5.6rem)] font-medium leading-[1] md:mt-4"><Rise text={`${s.title.replace("\n", " ")}.`} /></h3>
                      <p data-d="" className="mt-3 max-w-[32rem] text-[14px] leading-snug opacity-80 md:mt-6 md:text-[17px]">{s.desc}</p>
                      {i === N - 1 && <div data-d="" className="mt-5 max-md:hidden"><Cta href={to("/contact")} tone="paper">{c.start}</Cta></div>}
                    </div>
                    <div className="relative min-h-0 overflow-hidden rounded-[18px] md:rounded-[24px]" style={{ background: tone.panel }}>
                      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true" className="absolute inset-0 h-full w-full p-2 md:p-6" style={{ direction: "ltr", filter: "drop-shadow(0 14px 16px rgba(0,0,0,.22))" }}>{ART[i % ART.length]}</svg>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
          {/* Room to read the last card before the whole stack leaves */}
          <li aria-hidden="true" className="h-[22svh]" />
        </ol>
      </div>
    </section>
  );
}
