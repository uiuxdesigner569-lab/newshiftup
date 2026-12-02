import { useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { PARTNERS, markFrame } from "@/sections/OurClientsSection";
import { INK, ORANGE, PURPLE, ScrollTrigger, SectionTag, Split, SplitText, gsap, pad2, prefersReduced, to, useGSAP, useReveal } from "./shared";

/* ───────────────────────── Partners: two lines of giant names with the logos between them ───────────────────────── */

/** A partner logo cropped to its artwork, straight on the sheet. A hairline halo keeps white or very dark parts readable in either theme. */
function Logo({ partner }: { partner: (typeof PARTNERS)[number] }) {
  const { frame, img } = markFrame(partner.box);
  return (
    <span className="flex h-[78px] w-[150px] shrink-0 items-center justify-center text-[14px] md:h-[112px] md:w-[210px] md:text-[20px]" style={{ filter: "drop-shadow(0 0 .7px var(--nc-halo)) drop-shadow(0 0 .7px var(--nc-halo))" }}>
      <span className="relative block shrink-0 overflow-hidden" style={frame}>
        <img src={partner.url} alt={`${partner.name} logo`} loading="lazy" decoding="async" draggable={false} style={img} className="absolute max-w-none" />
      </span>
    </span>
  );
}

function NameLane({ from, outline, back }: { from: number; outline?: boolean; back?: boolean }) {
  const list = [...PARTNERS.slice(from), ...PARTNERS.slice(0, from)].slice(0, 6);
  return (
    <div className="overflow-hidden py-2">
      <div data-lane={back ? "-1" : "1"} className="flex w-max items-center" style={{ willChange: "transform" }}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-5 pe-5 md:gap-8 md:pe-8">
            {list.map((p) => (
              <div key={p.name} className="flex shrink-0 items-center gap-5 md:gap-8">
                <span className="nc-tight whitespace-nowrap text-[clamp(2.6rem,7vw,6.4rem)] font-medium uppercase leading-none" style={{ textTransform: "uppercase", letterSpacing: "-0.05em", fontFamily: '"Inter Tight",sans-serif', ...(outline ? { WebkitTextStroke: "1.5px var(--nc-ink)", color: "transparent" } : null) }}>{p.name}</span>
                <Logo partner={p} />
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

  // Two endless lines going opposite ways; scrolling the page speeds them up and leans them for a moment.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const lanes = gsap.utils.toArray<HTMLElement>("[data-lane]", el);
    const loops = lanes.map((lane) => {
      const back = lane.dataset.lane === "-1";
      return gsap.fromTo(lane, { xPercent: back ? -50 : 0 }, { xPercent: back ? 0 : -50, duration: 60, ease: "none", repeat: -1, paused: true });
    });
    const lean = lanes.map((lane) => gsap.quickTo(lane, "skewX", { duration: 0.5, ease: "power3.out" }));
    const rate = { v: 1 };
    const apply = () => loops.forEach((loop) => loop.timeScale(rate.v));
    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => loops.forEach((loop) => (self.isActive ? loop.play() : loop.pause())),
      onUpdate: (self) => {
        const v = self.getVelocity();
        lean.forEach((to) => to(Math.max(-9, Math.min(9, -v / 260))));
        gsap.to(rate, { v: 1 + Math.min(7, Math.abs(v) / 280), duration: 0.25, overwrite: true, onUpdate: apply, onComplete: () => { lean.forEach((to) => to(0)); gsap.to(rate, { v: 1, duration: 1.3, ease: "power2.out", onUpdate: apply }); } });
      },
    });
  }, { scope: root });

  return (
    <section ref={root} id="partners" className="relative z-10 py-20 md:py-28">
      <div className="px-6 text-center">
        <div data-reveal="side"><SectionTag n={n}>{h.eyebrow}</SectionTag></div>
        <p data-reveal="" className="mx-auto mt-5 max-w-[26rem] text-[15px] leading-snug text-black/70 md:text-base">{h.supporting}</p>
      </div>
      <div data-reveal="" dir="ltr" className="mt-8 md:mt-12">
        <NameLane from={0} />
        <NameLane from={6} outline back />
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
    // The cards take their height from the text (a fixed shape cut the copy off on narrower screens).
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(cards, {
        xPercent: (i) => dir * (1.5 - i) * 96,
        y: (i) => 110 + Math.abs(1.5 - i) * 26,
        rotation: (i) => dir * DEAL[i],
        ease: "none",
        scrollTrigger: { trigger: deck.current, start: "top 96%", end: "top 38%", scrub: 0.7 },
      });
    });
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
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
            <div data-reveal="side"><SectionTag n={n}>{b.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(3rem,6.6vw,6rem)] font-normal uppercase leading-[0.95]">
              {b.heading.map((line, i) => <span key={line} className="block" style={i === b.heading.length - 1 ? { color: PURPLE } : undefined}>{line}</span>)}
            </Split>
          </div>
          <p data-reveal="" className="max-w-[24rem] text-[15px] leading-snug text-black/70 md:pb-3 md:text-base">{b.lede}</p>
        </div>
        <div ref={deck} className="mt-10 grid gap-3 md:mt-16 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {b.items.slice(0, 4).map((it, i) => {
            const look = DECK[i];
            return (
              <article key={it.title} data-card="" className="relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[28px] p-6 shadow-[0_24px_40px_-28px_rgba(0,0,0,.45)] md:min-h-[280px] md:p-7 lg:min-h-[clamp(330px,30vw,480px)]" style={{ background: look.bg, color: look.fg, willChange: "transform" }}>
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

/* ───────────────────────── Services: ten upright slats, the open one shows its service ───────────────────────── */

export function Services({ n = 2 }: { n?: number }) {
  const { t, lang } = useI18n();
  const s = t.servicesSection;
  const items = s.items;
  const root = useRef<HTMLElement>(null);
  const first = useRef(true);
  const [active, setActive] = useState(0);
  useReveal(root);

  // Desktop: the open slat grows sideways. Phone: the slats stack and the open one grows downward.
  useGSAP(() => {
    const slats = gsap.utils.toArray<HTMLElement>("[data-slat]", root.current);
    const instant = first.current || prefersReduced();
    first.current = false;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    slats.forEach((el, i) => {
      const on = i === active;
      const body = el.querySelector<HTMLElement>("[data-body]");
      const edge = el.querySelector<HTMLElement>("[data-edge]");
      // Fades here start after a short wait. A waiting tween is not "active", so `overwrite: "auto"` leaves it
      // alone and it would fire after the pointer has already moved on, showing the upright name over an open
      // slat. Everything queued for these two elements is dropped before the new state is set.
      if (body) gsap.killTweensOf(body);
      if (edge) gsap.killTweensOf(edge);
      if (wide) {
        gsap.to(el, { flexGrow: on ? 9 : 1, duration: instant ? 0 : 0.7, ease: "ncInOut", overwrite: "auto" });
        if (body) gsap.set(body, { height: "100%" });
      } else {
        gsap.set(el, { flexGrow: 0 });
        if (body) gsap.to(body, { height: on ? "auto" : 0, duration: instant ? 0 : 0.55, ease: "ncInOut" });
      }
      if (body) gsap.to(body, { autoAlpha: on ? 1 : 0, duration: instant ? 0 : on ? 0.45 : 0.15, delay: on && !instant ? 0.22 : 0 });
      if (edge && wide) gsap.to(edge, { autoAlpha: on ? 0 : 1, duration: instant ? 0 : 0.15, delay: on || instant ? 0 : 0.3 });
    });
  }, { dependencies: [active, lang], scope: root });

  return (
    <section ref={root} id="services" className="relative z-10 px-6 pb-20 md:px-12 md:pb-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div data-reveal="side"><SectionTag n={n}>{s.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(2.8rem,6vw,5.4rem)] font-normal uppercase leading-[0.98]">{s.headingLead} <span style={{ color: PURPLE }}>{s.headingAccent}</span></Split>
          </div>
          <div data-reveal="" className="md:pb-2">
            <p className="max-w-[24rem] text-[15px] leading-snug text-black/70 md:text-base">{s.subtext}</p>
            <Link href={to("/services")} className="group mt-5 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
              {s.viewAll}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
            </Link>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 md:mt-14 md:h-[520px] md:flex-row">
          {items.map((it, i) => {
            const on = i === active;
            return (
              <div key={it.name} data-slat="" data-reveal="" data-on={on ? "1" : "0"} onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }} className="group relative min-w-0 overflow-hidden rounded-[24px] border border-black/15 transition-colors duration-300 data-[on='1']:border-transparent data-[on='1']:bg-black data-[on='1']:text-white md:flex-1 md:basis-0">
                <button type="button" onClick={() => setActive(i)} aria-expanded={on} aria-label={it.name} className="flex w-full cursor-pointer items-center gap-4 !rounded-none px-5 py-4 text-start md:absolute md:inset-0 md:z-10 md:p-0">
                  <span className="nc-mono text-[11px] font-medium opacity-55 md:hidden">{pad2(i + 1)}</span>
                  <span className="nc-tight text-[1.35rem] font-medium md:hidden">{it.name}</span>
                </button>
                <div data-edge="" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden flex-col items-center justify-between py-5 md:flex">
                  <span className="nc-mono text-[11px] font-medium opacity-55">{pad2(i + 1)}</span>
                  <span className="nc-tight whitespace-nowrap text-[1.15rem] font-medium" style={{ writingMode: "vertical-rl", transform: lang === "ar" ? undefined : "rotate(180deg)" }}>{it.shortName}</span>
                </div>
                <div data-body="" className="overflow-hidden max-md:h-0 md:pointer-events-none md:absolute md:inset-0 md:z-20" style={{ opacity: 0 }}>
                  <div className="flex h-full flex-col justify-between px-5 pb-5 md:w-[min(40vw,520px)] md:p-8">
                    <span aria-hidden="true" className="nc-mono text-[120px] font-medium leading-none opacity-20 max-md:hidden">{pad2(i + 1)}</span>
                    <div>
                      <h3 className="nc-tight text-[clamp(2rem,3vw,3rem)] font-medium leading-[1.05] max-md:hidden">{it.name}</h3>
                      <p className="mt-3 max-w-[26rem] text-sm leading-snug opacity-75 md:text-base">{it.desc}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {it.tags.map((tag) => <span key={tag} className="nc-mono rounded-md border border-current px-2 py-1 text-[10px] uppercase opacity-60">{tag}</span>)}
                        <Link href={to("/services")} tabIndex={on ? 0 : -1} className="nc-keep nc-mono pointer-events-auto ms-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-[11px] font-medium uppercase text-white" style={{ background: ORANGE }}>{s.explore.replace("{name}", it.shortName)} <span className="rtl:-scale-x-100">→</span></Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Client voices: one huge quote, the names underneath switch it ───────────────────────── */

/**
 * Splitting a quote into words turns each word into its own box, and in a right-to-left line two
 * neighbouring Latin words ("Shift Up") would then swap places. Runs of Latin words are kept in
 * one left-to-right box so they read in order.
 */
function keepLatinRuns(text: string) {
  return text.split(/([A-Za-z][\w.+#-]*(?:\s+[A-Za-z][\w.+#-]*)+)/).map((part, i) => (i % 2 ? <span key={i} dir="ltr" className="inline-block">{part}</span> : part));
}

export function Voices({ n = 6 }: { n?: number }) {
  const { t, lang } = useI18n();
  const h = t.headings.testimonials;
  const items = t.testimonials.items;
  const root = useRef<HTMLElement>(null);
  const quote = useRef<HTMLParagraphElement>(null);
  const first = useRef(true);
  const [active, setActive] = useState(0);
  useReveal(root);

  // First time, the words light up with the scroll; after that each chosen quote lights up on its own.
  useGSAP(() => {
    const el = quote.current;
    if (!el || prefersReduced()) return;
    const scrub = first.current;
    first.current = false;
    SplitText.create(el, {
      type: "words",
      autoSplit: true,
      onSplit: (self) => scrub
        ? gsap.fromTo(self.words, { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 82%", end: "top 30%", scrub: 0.5 } })
        : gsap.fromTo(self.words, { opacity: 0.14, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: "ncOut", stagger: 0.03 }),
    });
  }, { dependencies: [active, lang], revertOnUpdate: true, scope: root });

  const it = items[active];
  return (
    <section ref={root} id="voices" className="relative z-10 px-6 pb-12 pt-20 md:px-12 md:pb-16 md:pt-28">
      <div className="mx-auto max-w-[1200px] text-center">
        <div data-reveal="side"><SectionTag n={n}>{h.eyebrow}</SectionTag></div>
        <span aria-hidden="true" data-reveal="pop" className="nc-keep mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-full pt-4 text-[52px] leading-none text-white" style={{ background: ORANGE, fontFamily: "Georgia,serif" }}>“</span>
        <div className="mt-8 flex min-h-[15rem] items-center justify-center md:min-h-[17rem]" aria-live="polite">
          <p ref={quote} key={`${lang}-${active}`} className="nc-tight text-[clamp(1.7rem,4.4vw,4rem)] font-medium leading-[1.12]">{lang === "ar" ? keepLatinRuns(it.text) : it.text}</p>
        </div>
        <div data-reveal="kids" className="mt-8 flex flex-wrap justify-center gap-2">
          {items.map((x, i) => {
            const on = i === active;
            return (
              <button key={i} type="button" onClick={() => setActive(i)} aria-pressed={on} className={`flex min-h-12 cursor-pointer flex-col items-start justify-center !rounded-full border px-5 py-1.5 text-start transition-colors duration-300 ${on ? "border-transparent bg-black text-white" : "border-black/20 text-black/70 hover:border-black/45 hover:text-black"}`}>
                <span className="block text-[13px] font-medium leading-tight">{x.author}</span>
                <span className="nc-mono mt-0.5 block text-[9px] uppercase opacity-60">{x.role}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
