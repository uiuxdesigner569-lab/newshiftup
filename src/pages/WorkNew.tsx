import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { useCaseStudies, type CaseStudy } from "@/data/caseStudies";
import { BigTitle, Crumbs, Name, Shell } from "@/sections/home-new/Shell";
import { Faq } from "@/sections/home-new/sections";
import { ORANGE, ScrollTrigger, gsap, pad2, prefersReduced, to, useCopy, useEntrance, useGSAP } from "@/sections/home-new/shared";

if (typeof window !== "undefined") gsap.registerPlugin(Flip);

/**
 * Case studies as a shelf you can search: one very large title with the count on its shoulder, a tool bar
 * (search, count, filter and sort, two or three columns), then every project as a card. Cards re-flow with
 * Flip when the list changes, and the columns trail each other for a moment while the page is scrolled.
 */

const WORDS = {
  en: { search: "Search projects…", unit: "projects", filter: "Filter", sort: "Sort by", sorts: ["Featured", "Newest", "A to Z"], category: "Category", all: "All", reset: "Reset all", none: "Nothing matches that search yet.", explore: "Explore", two: "Two columns", three: "Three columns" },
  ar: { search: "ابحث في المشاريع…", unit: "مشروعًا", filter: "تصفية", sort: "ترتيب حسب", sorts: ["المميّزة", "الأحدث", "أبجديًا"], category: "التصنيف", all: "الكل", reset: "إعادة الضبط", none: "لا توجد مشاريع تطابق هذا البحث.", explore: "استكشف", two: "عمودان", three: "ثلاثة أعمدة" },
};

/** A project cover in a rounded frame tinted with the client's colour. */
export function Cover({ study, className = "", eager = false }: { study: CaseStudy; className?: string; eager?: boolean }) {
  return (
    <span className={`relative block overflow-hidden ${className}`} style={{ background: study.brandColor }}>
      <img data-drift="" src={study.image} alt={study.title} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
    </span>
  );
}

const Dots = ({ n }: { n: number }) => (
  <span aria-hidden="true" className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${n}, 4px)` }}>
    {Array.from({ length: n * 2 }, (_, i) => <span key={i} className="h-1 w-1 rounded-[1px] bg-current" />)}
  </span>
);

function Body() {
  const { t, isRTL, lang } = useI18n();
  const nameLine = isRTL ? 1.8 : 1.45; // line height of a project name, in em
  const c = useCopy();
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const p = t.caseStudiesPage;
  const terms = t.projectPage.terms as Record<string, string>;
  const all = useCaseStudies();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(0);
  const [cat, setCat] = useState("");
  const [cols, setCols] = useState(3);
  const [open, setOpen] = useState(false);

  const cats = useMemo(() => Array.from(new Set(all.map((s) => s.category).filter(Boolean))) as string[], [all]);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = all.filter((s) => (!cat || s.category === cat) && (!q || [s.title, s.tagline, s.client, ...s.services].join(" ").toLowerCase().includes(q)));
    if (sort === 1) return [...hit].sort((a, b) => Number(b.year) - Number(a.year));
    if (sort === 2) return [...hit].sort((a, b) => a.title.localeCompare(b.title));
    return hit;
  }, [all, query, sort, cat]);

  // Remember where every card is before the list changes, then let Flip carry each one to its new place.
  const change = (fn: () => void) => { if (!prefersReduced() && root.current) flip.current = Flip.getState(root.current.querySelectorAll("[data-card]")); fn(); };
  useLayoutEffect(() => {
    const state = flip.current;
    flip.current = null;
    if (!state) return;
    Flip.from(state, {
      duration: 0.75, ease: "ncInOut", stagger: 0.018, absolute: true, scale: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "ncOut", stagger: 0.03 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [list, cols]);

  // The filter sheet drops out of the tool bar.
  useGSAP(() => {
    const el = panel.current;
    if (!el) return;
    if (open) gsap.fromTo(el, { display: "block", autoAlpha: 0, y: -14, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: prefersReduced() ? 0 : 0.45, ease: "ncOut" });
    else gsap.to(el, { autoAlpha: 0, y: -10, scale: 0.97, duration: prefersReduced() ? 0 : 0.22, ease: "power2.in", onComplete: () => gsap.set(el, { display: "none" }) });
  }, { dependencies: [open] });

  // While the page moves, each column trails by its own amount and its frames stretch a little, then everything settles.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced() || window.innerWidth < 768) return;
    const cards = gsap.utils.toArray<HTMLElement>("[data-lag]", el);
    const weight = [0.55, 1.2, 0.85];
    const move = cards.map((card) => gsap.quickTo(card, "y", { duration: 0.7, ease: "power3.out" }));
    const pull = cards.map((card) => gsap.quickTo(card.firstElementChild, "scaleY", { duration: 0.55, ease: "power3.out" }));
    const rest = () => cards.forEach((_, i) => { move[i](0); pull[i](1); });
    const st = ScrollTrigger.create({
      trigger: el.querySelector("[data-grid]"), start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        cards.forEach((card, i) => {
          const k = weight[(i % cols) % 3];
          card.firstElementChild?.setAttribute("style", `transform-origin:50% ${v > 0 ? 0 : 100}%;will-change:transform`);
          move[i](Math.max(-110, Math.min(110, v * 0.03 * k)));
          pull[i](1 + Math.min(0.14, (Math.abs(v) / 12000) * k));
        });
      },
    });
    ScrollTrigger.addEventListener("scrollEnd", rest);
    return () => { st.kill(); ScrollTrigger.removeEventListener("scrollEnd", rest); };
  }, { scope: root, dependencies: [list, cols], revertOnUpdate: true });

  // Arrival: the tool bar first, then the cards grow up from small, and the title rises over them.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-bar]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut" }, 0)
      .fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0.15)
      .fromTo("[data-card]", { autoAlpha: 0, scale: 0.22, y: 160, transformOrigin: "50% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.2, ease: "ncOut", stagger: 0.08, clearProps: "transform" }, 0.25)
      .fromTo("[data-big] .nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1.05, ease: "ncOut", stagger: 0.035 }, 0.5)
      .fromTo("[data-count]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 1.15)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut" }, 1.05);
  });

  const active = (cat ? 1 : 0) + (sort ? 1 : 0);
  const chip = (on: boolean) => `nc-mono flex h-9 cursor-pointer items-center !rounded-full px-3.5 text-[10px] font-medium uppercase transition-colors duration-200 md:text-[11px] ${on ? "bg-black text-white" : "bg-black/[0.06] text-black/70 hover:bg-black/[0.12]"}`;

  return (
    <div ref={root}>
      <section className="relative z-10 px-5 pb-6 pt-28 md:px-12 md:pb-8 md:pt-40">
        <div className="mx-auto max-w-[1500px]">
          <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: t.nav.caseStudies }]} />
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mt-7">
            <BigTitle text={t.nav.caseStudies} count={pad2(all.length)} className={isRTL ? "text-[clamp(3rem,10vw,10.5rem)] !leading-[1.25]" : "text-[clamp(2.9rem,10vw,10.5rem)]"} />
            <p data-in="" data-lede="" className="max-w-[19rem] pb-2 text-[13px] leading-snug text-black/65 md:pb-5 md:text-sm">{p.heroCaption}</p>
          </div>

          {/* Tool bar */}
          <div data-in="" data-bar="" className="relative z-30 mt-7 md:mt-9">
            <div className="flex flex-wrap items-center gap-2 rounded-[26px] bg-black/[0.05] p-1.5 md:flex-nowrap md:rounded-full">
              <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-black/[0.06] px-4 md:max-w-[300px]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-black/45" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
                <input type="search" value={query} onChange={(e) => change(() => setQuery(e.target.value))} placeholder={w.search} aria-label={w.search} className="h-full w-full min-w-0 bg-transparent text-[13px] text-black placeholder:text-black/40 focus:outline-none" />
              </label>
              <p className="nc-mono flex items-center gap-2 px-2 text-[10px] font-medium uppercase text-black/60 md:text-[11px]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />
                <span dir="ltr">{pad2(list.length)}</span> {w.unit}
              </p>
              <span className="flex-1 max-md:hidden" />
              <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="nc-mono flex h-11 cursor-pointer items-center gap-2.5 !rounded-full px-4 text-[10px] font-medium uppercase text-black transition-colors duration-200 hover:bg-black/[0.07] md:text-[11px]">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 8h10M18 8h2M4 16h2M10 16h10" /><circle cx="16" cy="8" r="2" /><circle cx="8" cy="16" r="2" /></svg>
                {w.filter}
                {active > 0 && <span className="nc-keep flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] text-white" style={{ background: ORANGE }}>{active}</span>}
              </button>
              <div className="flex items-center gap-1 max-md:hidden" role="group" aria-label={w.two + " / " + w.three}>
                {[2, 3].map((n) => (
                  <button key={n} type="button" onClick={() => change(() => setCols(n))} aria-pressed={cols === n} aria-label={n === 2 ? w.two : w.three} className={`flex h-11 w-11 cursor-pointer items-center justify-center !rounded-full transition-colors duration-200 ${cols === n ? "bg-black text-white" : "text-black/55 hover:bg-black/[0.07]"}`}><Dots n={n} /></button>
                ))}
              </div>
            </div>
            <div ref={panel} className="absolute end-0 top-full z-30 mt-2 hidden w-[min(100%,440px)] rounded-[26px] border border-black/10 bg-white p-5 shadow-[0_30px_60px_-24px_rgba(0,0,0,.35)]" style={{ transformOrigin: isRTL ? "0% 0%" : "100% 0%" }}>
              <p className="nc-mono text-[10px] font-medium uppercase text-black/50">{w.sort}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {w.sorts.map((label, i) => <button key={label} type="button" onClick={() => change(() => setSort(i))} aria-pressed={sort === i} className={chip(sort === i)}>{label}</button>)}
              </div>
              <p className="nc-mono mt-5 text-[10px] font-medium uppercase text-black/50">{w.category}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button type="button" onClick={() => change(() => setCat(""))} aria-pressed={!cat} className={chip(!cat)}>{w.all}</button>
                {cats.map((key) => <button key={key} type="button" onClick={() => change(() => setCat(key))} aria-pressed={cat === key} className={chip(cat === key)}>{terms[key] ?? key}</button>)}
              </div>
              <button type="button" onClick={() => change(() => { setCat(""); setSort(0); setQuery(""); })} className="nc-mono mt-5 cursor-pointer text-[10px] font-medium uppercase text-black/55 underline decoration-black/25 underline-offset-4 transition-colors duration-200 hover:text-black">{w.reset}</button>
            </div>
          </div>
        </div>
      </section>

      {/* Shelf */}
      <section className="relative z-10 px-5 pb-20 md:px-12 md:pb-28">
        <div data-grid="" className={`mx-auto grid max-w-[1500px] grid-cols-1 gap-x-4 gap-y-9 md:gap-x-5 md:gap-y-12 ${cols === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
          {list.map((study, i) => (
            <Link key={study.slug} href={to(`/case-studies/${study.slug}`)} data-in="" data-card="" data-flip-id={study.slug} data-cursor={c.open} className="group block min-w-0 cursor-pointer">
              <div data-lag="">
                <div style={{ willChange: "transform" }}>
                  <div className="relative overflow-hidden rounded-[18px] md:rounded-[22px]" style={{ background: study.brandColor, aspectRatio: "1.6" }}>
                    <img src={study.image} alt="" loading={i < 6 ? "eager" : "lazy"} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    {study.category && <span className="nc-keep nc-mono absolute start-3 top-3 -translate-y-2 rounded-full bg-white px-2.5 py-1.5 text-[9px] font-medium uppercase text-black opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:text-[10px]">{terms[study.category] ?? study.category}</span>}
                    <span className="nc-keep nc-mono absolute bottom-3 start-3 flex h-9 translate-y-3 items-center gap-2 rounded-full bg-white pe-1.5 ps-3.5 text-[10px] font-medium uppercase text-black opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {w.explore}
                      <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ background: ORANGE }}>{isRTL ? "↖" : "↗"}</span>
                    </span>
                    <span dir="ltr" className="nc-keep nc-mono absolute bottom-3 end-3 flex h-9 min-w-9 translate-y-3 items-center justify-center rounded-full bg-black px-2.5 text-[10px] font-medium text-white opacity-0 transition-[opacity,transform] delay-75 duration-300 group-hover:translate-y-0 group-hover:opacity-100">{pad2(Number(study.num))}</span>
                  </div>
                </div>
                <div className="mt-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {/* A long name wraps instead of being cut with dots. Arabic gets a taller line, or the dots and tails under the name are cut by the swap mask. */}
                    <h2 className="relative overflow-hidden text-[17px] font-medium md:text-[19px]">
                      <span className="block transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-full" style={{ lineHeight: nameLine }}><Name>{study.title}</Name></span>
                      <span aria-hidden="true" className="absolute inset-x-0 top-0 block translate-y-[110%] truncate transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0" style={{ color: ORANGE, lineHeight: nameLine }}>{p.viewCaseStudy}</span>
                    </h2>
                    <p className="nc-mono mt-1 text-[10px] uppercase text-black/50 md:text-[11px]" style={{ lineHeight: 1.6 }}>{study.services.slice(0, 3).join(" · ")}</p>
                  </div>
                  <span dir="ltr" className="nc-keep nc-mono mt-0.5 flex h-8 shrink-0 items-center gap-2 rounded-full bg-black pe-3 ps-1.5 text-[11px] font-medium text-white">
                    <span className="h-5 w-5 rounded-[6px]" style={{ background: ORANGE }} />
                    {study.year}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {!list.length && <p className="mx-auto max-w-[1500px] py-20 text-center text-lg text-black/55">{w.none}</p>}
      </section>

      <Faq n={1} />
    </div>
  );
}

export default function WorkNew() {
  return <Shell reach={2} scene="work"><Body /></Shell>;
}
