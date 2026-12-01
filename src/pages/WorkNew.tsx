import { useRef } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { useCaseStudies, type CaseStudy } from "@/data/caseStudies";
import { Name, PageHero, Pill, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, SectionTag, Split, gsap, pad2, prefersReduced, to, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Case studies, in the new design: five featured projects told one per row, then the whole
 * collection as a grid. Same projects and copy as the old page (useCaseStudies, t.caseStudiesPage).
 */

/** A project cover in a rounded frame tinted with the client's colour; the picture drifts inside the frame on scroll. */
export function Cover({ study, className = "", eager = false }: { study: CaseStudy; className?: string; eager?: boolean }) {
  return (
    <span className={`relative block overflow-hidden ${className}`} style={{ background: study.brandColor }}>
      <img data-drift="" src={study.image} alt={study.title} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
    </span>
  );
}

function Body() {
  const { t, isRTL } = useI18n();
  const p = t.caseStudiesPage;
  const all = useCaseStudies();
  const featured = all.slice(0, 5);
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    // Featured rows: the frame opens like a shutter and the giant number slides past behind it.
    gsap.utils.toArray<HTMLElement>("[data-row]", el).forEach((row) => {
      const frame = row.querySelector<HTMLElement>("[data-frame]");
      const num = row.querySelector<HTMLElement>("[data-num]");
      if (frame) gsap.fromTo(frame, { clipPath: "inset(14% 8% 14% 8% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "none", scrollTrigger: { trigger: row, start: "top 92%", end: "top 40%", scrub: 0.6 } });
      if (num) gsap.fromTo(num, { yPercent: 40 }, { yPercent: -40, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });
  }, { scope: root, dependencies: [isRTL], revertOnUpdate: true });

  return (
    <div ref={root}>
      <PageHero crumb={t.nav.caseStudies} titleClass="text-[clamp(3.2rem,11vw,11rem)] leading-[0.95]" title={<><span className="block">{p.heroTitleA}</span><span className="block"><Pill>{p.heroTitleB}</Pill></span></>}>
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[0.7fr_1fr_1fr] md:gap-12">
          <div className="nc-late">
            <p className="flex items-baseline gap-3">
              <span dir="ltr" className="nc-tight text-[4.4rem] font-medium leading-[0.8] md:text-[6.4rem]">{pad2(all.length)}</span>
              <span className="nc-mono text-[11px] font-medium uppercase text-black/60 md:text-xs">{p.heroEyebrow}</span>
            </p>
            <p className="mt-5 max-w-[18rem] text-[15px] font-medium leading-snug">{p.heroCaption}</p>
          </div>
          <p className="nc-late text-[15px] leading-snug text-black/70 md:text-[17px]">{p.heroP1}</p>
          <p className="nc-late text-[15px] leading-snug text-black/70 md:text-[17px]">{p.heroP2}</p>
        </div>
      </PageHero>

      {/* 01 Selected work */}
      <section className="relative z-10 px-6 py-16 md:px-12 md:py-24 [overflow-x:clip]">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div data-reveal=""><SectionTag n={1}>{p.selectedEyebrow}</SectionTag></div>
              <Split className="nc-tight mt-6 text-[clamp(2.8rem,6.6vw,6.2rem)] font-normal leading-[0.98]">
                <span className="block">{p.selectedTitleA}</span>
                <span className="block" style={{ color: ORANGE }}>{p.selectedTitleB}</span>
              </Split>
            </div>
            <p data-reveal="" className="max-w-[24rem] text-[15px] leading-snug text-black/70 md:pb-3 md:text-[17px]">{p.selectedDesc}</p>
          </div>

          <div className="mt-12 flex flex-col gap-16 md:mt-20 md:gap-28">
            {featured.map((study, i) => (
              <article key={study.slug} data-row="" className={`relative grid items-center gap-7 md:gap-14 ${i % 2 ? "md:grid-cols-[0.8fr_1.2fr]" : "md:grid-cols-[1.2fr_0.8fr]"}`}>
                <span data-num="" aria-hidden="true" dir="ltr" className={`nc-tight pointer-events-none absolute -top-10 z-0 text-[clamp(8rem,22vw,20rem)] font-semibold leading-none text-black/[0.06] max-md:hidden ${i % 2 ? "start-[-2%]" : "end-[-2%]"}`}>{pad2(i + 1)}</span>
                <Link href={to(`/case-studies/${study.slug}`)} aria-label={study.title} className={`group relative z-10 block cursor-pointer ${i % 2 ? "md:order-2" : ""}`}>
                  <span data-frame="" className="block" style={{ clipPath: "inset(0% 0% 0% 0% round 30px)" }}>
                    <Cover study={study} eager={i === 0} className="aspect-[16/11]" />
                  </span>
                  <span className="nc-keep nc-mono pointer-events-none absolute bottom-4 end-4 flex h-12 items-center gap-2 rounded-full px-5 text-[11px] font-medium uppercase text-white opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden md:translate-y-2" style={{ background: ORANGE }}>{p.viewCaseStudy} <span className="rtl:-scale-x-100">→</span></span>
                </Link>
                <div data-reveal="" className="relative z-10">
                  <p className="nc-mono flex items-center gap-2.5 text-[11px] font-medium uppercase text-black/55">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: study.brandColor }} />
                    {pad2(i + 1)} / {pad2(featured.length)}
                  </p>
                  <h3 className="nc-tight mt-4 text-[clamp(2.2rem,4.6vw,4.4rem)] font-medium leading-[1.02]"><Name>{study.title}</Name></h3>
                  <p className="mt-3 text-lg font-medium leading-snug md:text-xl" style={{ color: PURPLE }}>{study.tagline}</p>
                  <p className="mt-4 line-clamp-4 max-w-[30rem] text-[15px] leading-snug text-black/70">{study.overview}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {study.services.slice(0, 4).map((service) => <li key={service} className="nc-mono rounded-full border border-black/25 px-3 py-2 text-[10px] font-medium uppercase md:text-[11px]">{service}</li>)}
                  </ul>
                  <Link href={to(`/case-studies/${study.slug}`)} className="group mt-7 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
                    {p.viewCaseStudy}
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 The complete work */}
      <section className="relative z-10 px-6 pb-28 pt-16 md:px-12 md:pb-40 md:pt-24">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div data-reveal=""><SectionTag n={2}>{p.allEyebrow}</SectionTag></div>
              <Split className="nc-tight mt-6 text-[clamp(2.8rem,6.6vw,6.2rem)] font-normal leading-[0.98]">
                <span className="block">{p.allTitleA}</span>
                <span className="block" style={{ color: PURPLE }}>{p.allTitleB}</span>
              </Split>
            </div>
            <p data-reveal="" className="max-w-[24rem] text-[15px] leading-snug text-black/70 md:pb-3 md:text-[17px]">{p.allDesc}</p>
          </div>
          <div className="mt-10 grid gap-x-4 gap-y-9 sm:grid-cols-2 md:mt-16 md:gap-x-5 md:gap-y-12 lg:grid-cols-3">
            {all.map((study, i) => (
              <Link key={study.slug} data-reveal="" href={to(`/case-studies/${study.slug}`)} className="group block cursor-pointer">
                <span className="relative block">
                  <Cover study={study} className="aspect-[4/3] rounded-[26px]" />
                  <span aria-hidden="true" className="nc-keep absolute end-3 top-3 flex h-11 w-11 scale-0 items-center justify-center rounded-full text-white transition-transform duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] group-hover:scale-100 group-focus-visible:scale-100" style={{ background: ORANGE }}>{isRTL ? "↖" : "↗"}</span>
                </span>
                <span className="mt-4 flex items-start gap-3">
                  <span dir="ltr" className="nc-mono pt-1.5 text-[11px] font-medium text-black/50">{pad2(i + 1)}</span>
                  <span className="min-w-0">
                    <span className="nc-tight block text-[1.5rem] font-medium leading-[1.1] md:text-[1.75rem]"><Name>{study.title}</Name></span>
                    <span className="mt-1.5 block text-sm leading-snug text-black/60 md:text-[15px]">{study.tagline}</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function WorkNew() {
  return <Shell reach={3}><Body /></Shell>;
}
