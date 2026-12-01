import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { PARTNERS, PartnerMark } from "@/sections/OurClientsSection";
import { INK, ORANGE, PURPLE, ScrollTrigger, SectionTag, Split, SplitText, gsap, pad2, prefersReduced, useCopy, useGSAP, useReveal } from "./shared";

/* ───────────────────────── Partners: a dark band with two logo lanes ───────────────────────── */

function Lane({ shift, reverse }: { shift: number; reverse?: boolean }) {
  const list = [...PARTNERS.slice(shift), ...PARTNERS.slice(0, shift)];
  return (
    <div className="overflow-hidden">
      <div data-lane={reverse ? "-1" : "1"} className="flex w-max" style={{ willChange: "transform" }}>
        {[0, 1, 2].map((copy) => (
          <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 gap-3 pe-3">
            {list.map((p) => (
              <div key={p.name} className="group flex h-24 w-40 shrink-0 items-center justify-center rounded-[20px] border border-white/10 bg-[#0c0c0c] sm:h-28 sm:w-48">
                <PartnerMark partner={p} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Partners({ n = 5 }: { n?: number }) {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);
  const h = t.headings.clients;
  useReveal(root);

  // Two endless lanes; scrolling the page pushes them faster for a moment.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const lanes = gsap.utils.toArray<HTMLElement>("[data-lane]", el);
    const loops = lanes.map((lane) => {
      const back = lane.dataset.lane === "-1";
      return gsap.fromTo(lane, { xPercent: back ? -100 / 3 : 0 }, { xPercent: back ? 0 : -100 / 3, duration: 52, ease: "none", repeat: -1, paused: true });
    });
    const rate = { v: 1 };
    const apply = () => loops.forEach((loop) => loop.timeScale(rate.v));
    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => loops.forEach((loop) => (self.isActive ? loop.play() : loop.pause())),
      onUpdate: (self) => {
        gsap.to(rate, { v: 1 + Math.min(6, Math.abs(self.getVelocity()) / 320), duration: 0.25, overwrite: true, onUpdate: apply, onComplete: () => { gsap.to(rate, { v: 1, duration: 1.3, ease: "power2.out", onUpdate: apply }); } });
      },
    });
  }, { scope: root });

  return (
    <section ref={root} id="partners" className="relative z-10 px-3 pb-6 pt-4 md:px-6 md:pb-10">
      <div className="nc-keep overflow-hidden rounded-[30px] bg-black py-14 text-white md:py-20">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 md:flex-row md:items-end md:justify-between md:px-12">
          <div>
            <div data-reveal=""><SectionTag n={n}>{h.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(2.6rem,5.6vw,5rem)] font-normal uppercase leading-[0.98]">
              {h.lead} <span style={{ color: ORANGE }}>{h.accent}</span>
            </Split>
          </div>
          <p data-reveal="" className="max-w-[21rem] text-[15px] leading-snug text-white/65 md:pb-2 md:text-base">{h.supporting}</p>
        </div>
        <div data-reveal="" dir="ltr" className="mt-10 flex flex-col gap-3 md:mt-14">
          <Lane shift={0} />
          <Lane shift={6} reverse />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Why Shift Up: four cards dealt out of one deck ───────────────────────── */

const DECK = [
  { bg: "var(--color-white)", fg: "var(--nc-ink)", chip: "var(--nc-ink)", chipFg: "var(--nc-paper)" },
  { bg: "var(--nc-ink)", fg: "var(--nc-paper)", chip: ORANGE, chipFg: "#fff" },
  { bg: PURPLE, fg: "#ffffff", chip: "#ffffff", chipFg: INK },
  { bg: ORANGE, fg: INK, chip: INK, chipFg: "#fff" },
];
const DEAL = [-11, -4, 5, 12];

export function Why({ n = 4 }: { n?: number }) {
  const { t, isRTL } = useI18n();
  const root = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const b = t.benefits;
  useReveal(root);

  useGSAP(() => {
    const cards = gsap.utils.toArray<HTMLElement>("[data-card]", deck.current);
    const dir = isRTL ? -1 : 1;
    const mm = gsap.matchMedia();
    // Desktop: the cards sit stacked like a hand and are dealt into the row as the section scrolls in.
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(cards, {
        xPercent: (i) => dir * (1.5 - i) * 96,
        y: (i) => 110 + Math.abs(1.5 - i) * 26,
        rotation: (i) => dir * DEAL[i],
        ease: "none",
        scrollTrigger: { trigger: deck.current, start: "top 96%", end: "top 38%", scrub: 0.7 },
      });
    });
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      cards.forEach((card, i) => {
        gsap.from(card, { y: 60, rotation: i % 2 ? 3 : -3, autoAlpha: 0, duration: 0.9, ease: "ncOut", scrollTrigger: { trigger: card, start: "top 90%", once: true } });
      });
    });
  }, { scope: root, dependencies: [isRTL], revertOnUpdate: true });

  return (
    <section ref={root} id="why" className="relative z-10 px-6 py-20 md:px-12 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div data-reveal=""><SectionTag n={n}>{b.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(3rem,6.6vw,6rem)] font-normal uppercase leading-[0.95]">
              {b.heading.map((line, i) => <span key={line} className="block" style={i === b.heading.length - 1 ? { color: PURPLE } : undefined}>{line}</span>)}
            </Split>
          </div>
          <p data-reveal="" className="max-w-[24rem] text-[15px] leading-snug text-black/70 md:pb-3 md:text-base">{b.lede}</p>
        </div>
        <div ref={deck} className="mt-10 grid gap-3 md:mt-16 md:grid-cols-4 md:gap-4">
          {b.items.slice(0, 4).map((it, i) => {
            const look = DECK[i];
            return (
              <article key={it.title} data-card="" className="relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[28px] p-6 shadow-[0_24px_40px_-28px_rgba(0,0,0,.45)] md:aspect-[3/4] md:min-h-0 md:p-7" style={{ background: look.bg, color: look.fg, willChange: "transform" }}>
                <div className="flex items-start justify-between">
                  <span className="nc-mono flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-medium" style={{ background: look.chip, color: look.chipFg }}>{pad2(i + 1)}</span>
                  <span aria-hidden="true" className="nc-mono text-[64px] font-medium leading-none opacity-[0.14] md:text-[88px]">{pad2(i + 1)}</span>
                </div>
                <div>
                  <h3 className="nc-tight text-[1.6rem] font-medium leading-[1.08] md:text-[clamp(1.4rem,2vw,2rem)]">{it.title}</h3>
                  <p className="mt-3 text-sm leading-snug opacity-75 md:text-[15px]">{it.desc}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Services: a list with one shape that morphs per service ───────────────────────── */

const star = (points: number, outer: number, inner: number) => {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / points - Math.PI / 2;
    d += `${i ? "L" : "M"}${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
};
/** One abstract outline per service, in the same order as the dictionary (200 × 200 box). */
const SHAPES = [
  "M40 30H160A10 10 0 0 1 170 40V160A10 10 0 0 1 160 170H40A10 10 0 0 1 30 160V40A10 10 0 0 1 40 30Z",
  "M70 18H130A16 16 0 0 1 146 34V166A16 16 0 0 1 130 182H70A16 16 0 0 1 54 166V34A16 16 0 0 1 70 18Z",
  "M26 46H174A10 10 0 0 1 184 56V144A10 10 0 0 1 174 154H26A10 10 0 0 1 16 144V56A10 10 0 0 1 26 46Z",
  "M100 20A80 80 0 1 1 100 180A80 80 0 1 1 100 20Z",
  "M100 16L173 58V142L100 184L27 142V58Z",
  "M100 12L188 100L100 188L12 100Z",
  star(8, 88, 66),
  "M100 20L188 172H12Z",
  "M62 58H138A42 42 0 0 1 138 142H62A42 42 0 0 1 62 58Z",
  "M100 8C108 62 138 92 192 100C138 108 108 138 100 192C92 138 62 108 8 100C62 92 92 62 100 8Z",
];

export function Services({ n = 2 }: { n?: number }) {
  const { t, lang } = useI18n();
  const s = t.servicesSection;
  const items = s.items;
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const shape = useRef<SVGPathElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLAnchorElement | null)[]>([]);
  const first = useRef(true);
  const [active, setActive] = useState(0);
  useReveal(root);

  // The black bar glides to the active row, and the shape morphs into that service's outline.
  useGSAP(() => {
    const row = rows.current[active];
    const instant = first.current || prefersReduced();
    first.current = false;
    if (row && glow.current) gsap.to(glow.current, { y: row.offsetTop, height: row.offsetHeight, duration: instant ? 0 : 0.55, ease: "ncOut", overwrite: true });
    if (shape.current) gsap.to(shape.current, { morphSVG: SHAPES[active % SHAPES.length], rotation: active % 2 ? 6 : -6, transformOrigin: "50% 50%", duration: instant ? 0 : 0.75, ease: "ncInOut", overwrite: true });
    if (detail.current && !instant) gsap.fromTo(detail.current.children, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "ncOut", stagger: 0.06, overwrite: true });
  }, { dependencies: [active, lang], scope: root });

  useEffect(() => {
    const fit = () => { const row = rows.current[active]; if (row && glow.current) gsap.set(glow.current, { y: row.offsetTop, height: row.offsetHeight }); };
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [active]);

  const item = items[active];
  return (
    <section ref={root} id="services" className="relative z-20 -mt-[34vh] px-6 pb-20 md:px-12 md:pb-28">
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[0.82fr_1.18fr] md:gap-16">
        <div className="md:sticky md:top-28 md:self-start">
          <div data-reveal=""><SectionTag n={n}>{s.eyebrow}</SectionTag></div>
          <Split className="nc-tight mt-6 text-[clamp(3rem,6.2vw,5.6rem)] font-normal uppercase leading-[0.96]">
            <span className="block">{s.headingLead}</span>
            <span className="block">{s.headingAccent}</span>
          </Split>
          <p data-reveal="" className="mt-5 max-w-[24rem] text-[15px] leading-snug text-black/70 md:text-base">{s.subtext}</p>
          <div data-reveal="" className="mt-8 hidden items-center gap-6 md:flex">
            <div className="relative h-[132px] w-[132px] shrink-0">
              <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
                <path ref={shape} d={SHAPES[0]} fill={PURPLE} />
              </svg>
              <span aria-hidden="true" className="nc-keep nc-mono absolute inset-0 flex items-center justify-center text-lg font-medium text-white">{pad2(active + 1)}</span>
            </div>
            <div ref={detail} key={`${lang}-${active}`} className="max-w-[19rem]">
              <p className="text-[15px] leading-snug text-black/80">{item.desc}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => <span key={tag} className="nc-mono rounded-md border border-black/15 bg-black/[0.04] px-2 py-1 text-[10px] uppercase text-black/60">{tag}</span>)}
              </div>
            </div>
          </div>
          <Link data-reveal="" href="/services" className="group mt-8 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
            {s.viewAll}
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
          </Link>
        </div>

        <div data-reveal="" ref={list} className="relative">
          <span ref={glow} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 rounded-[22px] bg-black max-md:hidden" style={{ height: 0, willChange: "transform,height" }} />
          {items.map((it, i) => {
            const on = i === active;
            return (
              <Link
                key={it.name}
                href="/services"
                ref={(el) => { rows.current[i] = el; }}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
                onFocus={() => setActive(i)}
                data-on={on ? "1" : "0"}
                className="group relative flex min-h-[64px] cursor-pointer items-center gap-4 border-b border-black/10 px-1 py-4 text-black transition-colors duration-300 md:gap-6 md:px-6 md:py-[1.15rem] md:data-[on='1']:border-transparent md:data-[on='1']:text-white"
              >
                <span className="nc-mono w-7 shrink-0 text-[11px] font-medium opacity-50">{pad2(i + 1)}</span>
                <span className="min-w-0 flex-1">
                  <span className="nc-tight block text-[1.45rem] font-medium leading-[1.1] md:text-[clamp(1.5rem,2.3vw,2.3rem)]">{it.name}</span>
                  <span className="mt-1.5 block text-[13px] leading-snug text-black/60 md:hidden">{it.desc}</span>
                </span>
                <span className="hidden shrink-0 gap-1.5 lg:flex">
                  {it.tags.slice(0, 2).map((tag) => <span key={tag} className="nc-mono rounded-md border border-current px-2 py-1 text-[10px] uppercase opacity-45">{tag}</span>)}
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-current text-sm transition-[transform,background-color,color,border-color] duration-300 rtl:-scale-x-100 md:group-data-[on='1']:-rotate-45 md:group-data-[on='1']:border-[#FF6B35] md:group-data-[on='1']:bg-[#FF6B35] md:group-data-[on='1']:text-white">→</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Client voices: one quote at a time ───────────────────────── */

export function Voices({ n: tag = 6 }: { n?: number }) {
  const { t, lang } = useI18n();
  const c = useCopy();
  const items = t.testimonials.items;
  const n = items.length;
  const h = t.headings.testimonials;
  const root = useRef<HTMLElement>(null);
  const quotes = useRef<(HTMLDivElement | null)[]>([]);
  const first = useRef(true);
  const hold = useRef(false);
  const [active, setActive] = useState(0);
  useReveal(root);

  // The incoming quote rises line by line from behind a mask.
  useGSAP(() => {
    const el = quotes.current[active];
    if (!el) return;
    gsap.set(el, { autoAlpha: 1 });
    const instant = first.current || prefersReduced();
    first.current = false;
    if (instant) return;
    const text = el.querySelector<HTMLElement>("[data-quote]");
    if (text) SplitText.create(text, { type: "lines", mask: "lines", linesClass: "nc-line", autoSplit: true, onSplit: (self) => gsap.from(self.lines, { yPercent: 118, duration: 0.95, ease: "ncOut", stagger: 0.08 }) });
    gsap.from(el.querySelectorAll("[data-who]"), { y: 16, autoAlpha: 0, duration: 0.6, delay: 0.3, ease: "ncOut" });
  }, { dependencies: [active, lang], revertOnUpdate: true, scope: root });

  // Moves on by itself while the section is on screen and nobody is reading with the pointer or keyboard.
  useEffect(() => {
    if (prefersReduced()) return;
    const el = root.current;
    let seen = false;
    const io = el ? new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }, { threshold: 0.35 }) : null;
    if (el && io) io.observe(el);
    const id = window.setInterval(() => { if (seen && !hold.current && !document.hidden) setActive((v) => (v + 1) % n); }, 6500);
    return () => { window.clearInterval(id); io?.disconnect(); };
  }, [n]);

  const step = (d: number) => setActive((v) => (v + d + n) % n);
  return (
    <section ref={root} id="voices" className="relative z-10 px-6 pb-12 pt-20 md:px-12 md:pb-16 md:pt-28">
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div className="flex flex-col">
          <div data-reveal=""><SectionTag n={tag}>{h.eyebrow}</SectionTag></div>
          <Split className="nc-tight mt-6 text-[clamp(3rem,6.2vw,5.6rem)] font-normal uppercase leading-[0.96]">
            <span className="block">{h.lead}</span>
            <span className="block" style={{ color: ORANGE }}>{h.accent}</span>
          </Split>
          <div data-reveal="" className="mt-8 flex items-center gap-3 md:mt-auto md:pt-10">
            <button type="button" onClick={() => step(-1)} aria-label={c.prev} className="flex h-12 w-12 cursor-pointer items-center justify-center !rounded-full border border-black/25 text-base transition-colors duration-300 hover:bg-black hover:text-white rtl:-scale-x-100">←</button>
            <button type="button" onClick={() => step(1)} aria-label={c.next} className="flex h-12 w-12 cursor-pointer items-center justify-center !rounded-full bg-black text-base text-white transition-colors duration-300 hover:bg-[#FF6B35] rtl:-scale-x-100">→</button>
            <span dir="ltr" className="nc-mono ms-3 text-[11px] font-medium text-black/50"><span className="text-black">{pad2(active + 1)}</span> / {pad2(n)}</span>
          </div>
        </div>

        <div data-reveal="" onPointerEnter={() => { hold.current = true; }} onPointerLeave={() => { hold.current = false; }} onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }}>
          <div className="relative overflow-hidden rounded-[30px] bg-white p-7 shadow-[0_30px_50px_-36px_rgba(0,0,0,.4)] md:p-12">
            <span aria-hidden="true" className="nc-keep flex h-12 w-12 items-center justify-center rounded-full pt-3 text-[44px] leading-none text-white md:h-14 md:w-14" style={{ background: ORANGE, fontFamily: "Georgia,serif" }}>“</span>
            <div className="mt-7 grid md:mt-9" aria-live="polite">
              {items.map((it, i) => (
                <div key={`${lang}-${i}`} ref={(el) => { quotes.current[i] = el; }} aria-hidden={i !== active} className="invisible col-start-1 row-start-1 flex flex-col opacity-0">
                  <p data-quote="" className="nc-tight text-[1.45rem] font-medium leading-[1.22] md:text-[clamp(1.5rem,2.5vw,2.4rem)]">{it.text}</p>
                  <div data-who="" className="mt-auto flex items-center gap-3 pt-8 md:pt-10">
                    <span aria-hidden="true" className="nc-keep flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white" style={{ background: PURPLE }}>{it.author.replace(/^(Mr\.|Dr\.|أ\.|د\.|م\.)\s*/u, "").charAt(0)}</span>
                    <span>
                      <span className="block text-[15px] font-medium leading-tight">{it.author}</span>
                      <span className="nc-mono mt-1 block text-[10px] uppercase text-black/55">{it.role}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div dir="ltr" className="mt-4 flex items-center justify-center gap-0 md:justify-start rtl:md:justify-end">
            {items.map((it, i) => (
              <div key={i} className="flex items-center">
                {i > 0 && <span className="h-px w-3.5 bg-black/30" />}
                <button type="button" onClick={() => setActive(i)} aria-label={`${pad2(i + 1)}: ${it.author}`} aria-current={i === active} className={`nc-mono flex h-11 w-11 cursor-pointer items-center justify-center !rounded-md text-[10px] font-medium transition-colors duration-300 md:h-8 md:w-9 ${i === active ? "nc-keep bg-[#FF6B35] text-white" : i < active ? "bg-black text-white" : "border border-black/25 text-black/55"}`}>{pad2(i + 1)}</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
