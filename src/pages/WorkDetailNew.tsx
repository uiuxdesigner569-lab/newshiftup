import { useRef } from "react";
import { useI18n } from "@/i18n";
import { Link, useParams } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";
import { Name, PageHero, Pile, Shell, WordScrub } from "@/sections/home-new/Shell";
import { INK, ORANGE, PURPLE, SectionTag, gsap, pad2, prefersReduced, to, useGSAP, useReveal } from "@/sections/home-new/shared";
import { Cover } from "./WorkNew";

/**
 * One case study, in the new design: the cover, the overview, the story in three cards
 * (challenge, approach, outcome), the key features and the way on to the next project.
 * Same content as the old detail page (useCaseStudies, t.caseStudyDetail).
 */

function Body({ slug }: { slug?: string }) {
  const { t, isRTL } = useI18n();
  const d = t.caseStudyDetail;
  const all = useCaseStudies();
  const idx = all.findIndex((item) => item.slug === slug);
  const study = idx >= 0 ? all[idx] : undefined;
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    // The cover starts as a narrow card and opens to the full width while its picture settles.
    const frame = el.querySelector<HTMLElement>("[data-hero-frame]");
    if (frame) {
      gsap.fromTo(frame, { clipPath: "inset(0% 9% 0% 9% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "none", scrollTrigger: { trigger: frame, start: "top 95%", end: "top 30%", scrub: 0.6 } });
      gsap.fromTo(frame.querySelector("img"), { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    }
  }, { scope: root, dependencies: [slug, isRTL], revertOnUpdate: true });

  if (!study) {
    return (
      <section className="relative z-10 flex min-h-[80vh] flex-col items-center justify-center px-6 pb-32 pt-40 text-center">
        <p className="nc-tight text-[clamp(2rem,5vw,4rem)] font-medium">{d.notFound}</p>
        <Link href={to("/case-studies")} className="mt-7 inline-flex h-12 cursor-pointer items-center rounded-full bg-black px-6 text-sm font-medium text-white">{d.backToIndex}</Link>
      </section>
    );
  }

  const next = all[(idx + 1) % all.length];
  const story = [
    { label: d.challenge, copy: study.challenge, bg: "var(--color-white)", fg: "var(--nc-ink)" },
    { label: d.approach, copy: study.solution, bg: "var(--nc-ink)", fg: "var(--nc-paper)" },
    { label: d.outcome, copy: study.outcome, bg: PURPLE, fg: "#ffffff" },
  ].filter((part) => part.copy);
  const meta = [
    { label: d.client, value: study.client },
    { label: d.focus, value: study.tagline },
    { label: d.scope, value: d.disciplines.replace("{count}", String(study.services.length)) },
  ];

  return (
    <div ref={root} key={study.slug}>
      <PageHero crumb={t.nav.caseStudies} titleClass="text-[clamp(3rem,9.5vw,9.5rem)] leading-[0.98]" title={<Name>{study.title}</Name>}>
        <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[1fr_1.1fr] md:items-end md:gap-14">
          <div className="nc-late">
            <p className="text-xl font-medium leading-snug md:text-[1.7rem]" style={{ color: PURPLE }}>{study.tagline}</p>
            <Link href={to("/case-studies")} className="nc-mono group mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-[11px] font-medium uppercase text-black/60 transition-colors duration-200 hover:text-black">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/25 transition-transform duration-300 group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1">←</span>
              {d.backToIndex}
            </Link>
          </div>
          <dl className="nc-late grid grid-cols-3 border-t" style={{ borderColor: "var(--nc-hair)" }}>
            {meta.map((m) => (
              <div key={m.label} className="pe-3 pt-4">
                <dt className="nc-mono text-[10px] font-medium uppercase text-black/50 md:text-[11px]">{m.label}</dt>
                <dd className="mt-2 text-sm font-medium leading-snug md:text-[17px]"><bdi>{m.value}</bdi></dd>
              </div>
            ))}
          </dl>
        </div>
        <div data-hero-frame="" className="nc-late mt-10 md:mt-14" style={{ clipPath: "inset(0% 0% 0% 0% round 30px)" }}>
          <Cover study={study} eager className="aspect-[4/3] md:aspect-[16/8]" />
        </div>
      </PageHero>

      {/* 01 Overview */}
      <section className="relative z-10 px-6 py-14 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-[1400px] gap-8 md:grid-cols-[0.5fr_1.5fr] md:gap-14">
          <div>
            <div data-reveal=""><SectionTag n={1}>{d.overviewEyebrow}</SectionTag></div>
            <ul data-reveal="" className="mt-6 flex flex-wrap gap-1.5 md:flex-col md:items-start">
              {study.services.map((service) => <li key={service} className="nc-mono rounded-full border border-black/25 px-3 py-2 text-[10px] font-medium uppercase md:text-[11px]">{service}</li>)}
            </ul>
          </div>
          <WordScrub className="nc-tight text-[clamp(1.6rem,3.5vw,3.3rem)] font-medium leading-[1.14]">{study.overview}</WordScrub>
        </div>
      </section>

      {/* 02 Challenge, approach, outcome */}
      {story.length > 0 && (
        <section className="relative z-10 px-6 py-14 md:px-12 md:py-24">
          <div className="mx-auto max-w-[1400px]">
            <div data-reveal="" className="mb-8 md:mb-12"><SectionTag n={2}>{d.challenge}</SectionTag></div>
            <Pile>
              {story.map((part, i) => (
                <article key={part.label} className="nc-keep grid min-h-[320px] gap-8 rounded-[30px] p-7 shadow-[0_-18px_40px_-26px_rgba(0,0,0,.5)] md:min-h-[400px] md:grid-cols-[0.5fr_1.5fr] md:p-12" style={{ background: part.bg, color: part.fg }}>
                  <div className="flex items-start justify-between md:flex-col">
                    <h3 className="nc-mono text-xs font-medium uppercase md:text-sm">{part.label}</h3>
                    <span aria-hidden="true" dir="ltr" className="nc-tight text-[3.4rem] font-medium leading-[0.8] opacity-25 md:text-[7rem]">{pad2(i + 1)}</span>
                  </div>
                  <p className="nc-tight self-end text-[clamp(1.35rem,2.7vw,2.5rem)] font-medium leading-[1.16]">{part.copy}</p>
                </article>
              ))}
            </Pile>
          </div>
        </section>
      )}

      {/* 03 Key features */}
      {study.features && study.features.length > 0 && (
        <section className="relative z-10 px-6 py-14 md:px-12 md:py-24">
          <div className="mx-auto grid max-w-[1400px] gap-8 md:grid-cols-[0.5fr_1.5fr] md:gap-14">
            <div data-reveal=""><SectionTag n={3}>{d.keyFeaturesEyebrow}</SectionTag></div>
            <ul data-reveal="" className="grid gap-x-10 border-b md:grid-cols-2" style={{ borderColor: "var(--nc-hair)" }}>
              {study.features.map((feature, i) => (
                <li key={feature} className="flex items-baseline gap-4 border-t py-5 text-lg font-medium leading-snug md:py-6 md:text-[1.35rem]" style={{ borderColor: "var(--nc-hair)" }}>
                  <span dir="ltr" className="nc-mono text-[11px]" style={{ color: i % 2 ? PURPLE : ORANGE }}>{pad2(i + 1)}</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Next project */}
      <section className="relative z-10 px-6 pb-28 pt-10 md:px-12 md:pb-40 md:pt-16">
        <div className="mx-auto max-w-[1400px]">
          <Link data-reveal="" href={to(`/case-studies/${next.slug}`)} className="nc-keep group relative grid cursor-pointer items-center gap-7 overflow-hidden rounded-[30px] p-6 text-white md:grid-cols-[1.1fr_0.9fr] md:gap-10 md:p-10" style={{ background: INK }}>
            <span>
              <span className="nc-mono flex items-center gap-2.5 text-[11px] font-medium uppercase text-white/60">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: ORANGE }} />
                {d.nextProjectLabel}
              </span>
              <span className="nc-tight mt-5 block text-[clamp(2.4rem,6.4vw,6rem)] font-medium leading-[1]"><Name>{next.title}</Name></span>
              <span className="mt-3 block text-[15px] text-white/65 md:text-lg">{next.tagline}</span>
              <span className="mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-white pe-1.5 ps-5 text-sm font-medium text-black">
                {d.viewProject}
                <span className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
              </span>
            </span>
            <Cover study={next} className="aspect-[16/10] rounded-[22px]" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function WorkDetailNew() {
  const { slug } = useParams<{ slug: string }>();
  return <Shell key={slug} reach={4}><Body slug={slug} /></Shell>;
}
