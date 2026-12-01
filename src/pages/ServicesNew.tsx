import { useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { Lanes, PageHero, Pill, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, SectionTag, Split, gsap, pad2, prefersReduced, to, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Services, in the new design: who each offer is for (four audiences with their deliverables)
 * and the ten core disciplines. Same copy as the old Services page (t.servicesPage).
 */

function Body() {
  const { t, lang } = useI18n();
  const s = t.servicesPage;
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const [active, setActive] = useState(0);
  useReveal(root);

  // Changing audience deals the panel's lines in again.
  useGSAP(() => {
    const el = panel.current;
    if (first.current) { first.current = false; return; }
    if (!el || prefersReduced()) return;
    gsap.fromTo(el.querySelectorAll("[data-in]"), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "ncOut", stagger: 0.05, overwrite: true });
  }, { dependencies: [active, lang], scope: root });

  // On a phone the panel sits under the list, so a tap brings it into view.
  const pick = (i: number) => {
    setActive(i);
    if (window.innerWidth < 768) panel.current?.scrollIntoView({ block: "center", behavior: prefersReduced() ? "auto" : "smooth" });
  };

  const who = s.audiences[active];
  // The last word carries the colour; Arabic has two words where English has three.
  const lead = s.heroWords.slice(0, -1).join(" ");
  const accent = s.heroWords[s.heroWords.length - 1];

  return (
    <div ref={root}>
      <PageHero crumb={t.nav.services} titleClass="text-[clamp(3.4rem,12.5vw,12.5rem)] uppercase leading-[0.9]" title={<><span className="block">{lead}</span><span className="block" style={{ color: ORANGE }}>{accent}</span></>}>
        <div className="mt-8 flex flex-col gap-6 md:mt-12 md:flex-row md:items-end md:justify-between">
          <p className="nc-late max-w-[34rem] text-[15px] leading-snug text-black/75 md:text-[19px]">{s.heroSub}</p>
          <p className="nc-late flex items-baseline gap-3">
            <span dir="ltr" className="nc-tight text-[4.4rem] font-medium leading-[0.8] md:text-[6.4rem]">{pad2(s.core.items.length)}</span>
            <span className="nc-mono text-[11px] font-medium uppercase text-black/60 md:text-xs">{s.core.countLabel}</span>
          </p>
        </div>
      </PageHero>

      <Lanes items={s.marquee} />

      {/* 01 Who it is for */}
      <section className="relative z-10 px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-[1400px]">
          <div data-reveal=""><SectionTag n={1}>{t.about.workWith.eyebrow}</SectionTag></div>
          <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[0.9fr_1.1fr] md:gap-14">
            <div data-reveal="" role="tablist" aria-orientation="vertical" className="flex flex-col">
              {s.audiences.map((it, i) => {
                const on = i === active;
                return (
                  <button key={it.name} type="button" role="tab" aria-selected={on} onClick={() => pick(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }} className="group flex w-full cursor-pointer items-center gap-4 !rounded-none border-t py-5 text-start md:py-7" style={{ borderColor: "var(--nc-hair)" }}>
                    <span className={`nc-keep nc-mono flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-medium transition-colors duration-300 ${on ? "text-white" : ""}`} style={{ background: on ? ORANGE : "var(--nc-faint)" }}>{pad2(i + 1)}</span>
                    <span className={`nc-tight text-[1.55rem] font-medium leading-[1.08] transition-[opacity,translate] duration-300 md:text-[clamp(1.6rem,2.9vw,2.9rem)] ${on ? "opacity-100 md:translate-x-2 md:rtl:-translate-x-2" : "opacity-40 group-hover:opacity-70"}`}>{it.name}</span>
                  </button>
                );
              })}
            </div>
            <div data-reveal="" className="md:sticky md:top-24 md:self-start">
              <div ref={panel} role="tabpanel" className="rounded-[30px] bg-black p-7 text-white shadow-[0_40px_60px_-36px_rgba(0,0,0,.6)] md:p-10">
                <div data-in="" className="flex items-center justify-between gap-4">
                  <h3 className="nc-tight text-[1.7rem] font-medium leading-[1.05] md:text-[2.3rem]">{who.name}</h3>
                  <span aria-hidden="true" className="nc-mono shrink-0 text-[11px] opacity-50">{pad2(active + 1)} / {pad2(s.audiences.length)}</span>
                </div>
                <p data-in="" className="mt-4 text-[15px] leading-relaxed opacity-75 md:text-[17px]">{who.desc}</p>
                <p data-in="" className="nc-mono mt-8 text-[10px] font-medium uppercase opacity-55 md:text-[11px]">{s.deliverablesLabel}</p>
                <ul className="mt-3">
                  {who.deliverables.map((d, i) => (
                    <li key={d} data-in="" className="flex items-baseline gap-4 border-t border-white/15 py-3 text-[15px] font-medium md:text-[17px]">
                      <span dir="ltr" className="nc-mono text-[11px]" style={{ color: ORANGE }}>{pad2(i + 1)}</span>
                      {d}
                    </li>
                  ))}
                </ul>
                <Link data-in="" href={to("/contact")} className="nc-keep group mt-7 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full pe-1.5 ps-5 text-sm font-medium text-white" style={{ background: PURPLE }}>
                  {who.ctaText}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 Core services */}
      <section className="relative z-10 px-6 pb-28 pt-16 md:px-12 md:pb-40 md:pt-24">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div data-reveal=""><SectionTag n={2}>{s.core.eyebrow}</SectionTag></div>
              <Split className="nc-tight mt-6 text-[clamp(3rem,7.4vw,7rem)] font-normal uppercase leading-[0.95]">
                <span className="block">{s.core.headingTop}</span>
                <span className="block"><Pill>{s.core.headingBottom}</Pill></span>
              </Split>
            </div>
            <p data-reveal="" className="max-w-[24rem] text-[15px] leading-snug text-black/70 md:pb-3 md:text-[17px]">{s.core.lede}</p>
          </div>
          <div data-reveal="" className="mt-10 border-b md:mt-16" style={{ borderColor: "var(--nc-hair)" }}>
            {s.core.items.map((it, i) => (
              <Link key={it.name} href={to("/contact")} aria-label={`${it.name}. ${s.core.cta}`} className="group relative grid cursor-pointer grid-cols-[2.4rem_1fr_auto] items-center gap-x-3 gap-y-1 border-t px-1 py-5 md:grid-cols-[4.5rem_1.05fr_1fr_auto] md:gap-x-8 md:px-6 md:py-7" style={{ borderColor: "var(--nc-hair)" }}>
                {/* The row fills from the bottom on hover and the text flips with it. */}
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 rounded-[22px] bg-black transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100" />
                <span dir="ltr" className="nc-mono relative text-[11px] font-medium text-black/50 transition-colors duration-300 group-hover:text-[#FF6B35] md:text-xs">{pad2(i + 1)}</span>
                <h3 className="nc-tight relative text-[1.45rem] font-medium leading-[1.1] transition-[color,translate] duration-300 group-hover:text-white md:text-[clamp(1.7rem,3.2vw,3.1rem)] md:group-hover:translate-x-2 md:rtl:group-hover:-translate-x-2">{it.name}</h3>
                <p className="relative col-span-2 col-start-2 text-sm leading-snug text-black/65 transition-colors duration-300 group-hover:text-white/75 md:col-span-1 md:col-start-3 md:max-w-[26rem] md:text-[15px]">{it.desc}</p>
                <span aria-hidden="true" className="nc-keep relative col-start-3 row-start-1 flex h-10 w-10 items-center justify-center rounded-full text-white opacity-0 transition-[opacity,rotate] duration-300 group-hover:-rotate-45 group-hover:opacity-100 rtl:-scale-x-100 md:col-start-4 md:h-12 md:w-12" style={{ background: ORANGE }}>→</span>
              </Link>
            ))}
          </div>
          <div data-reveal="" className="mt-12 flex flex-col items-start gap-5 md:mt-16 md:flex-row md:items-center md:justify-between">
            <p className="nc-tight max-w-[18ch] text-[clamp(2rem,4.4vw,4rem)] font-medium leading-[1.05]">{s.finalCta.heading}</p>
            <Link href={to("/contact")} className="group inline-flex h-14 cursor-pointer items-center gap-3 rounded-full bg-black pe-2 ps-6 text-[15px] font-medium text-white">
              {s.finalCta.button}
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ServicesNew() {
  return <Shell reach={3}><Body /></Shell>;
}
