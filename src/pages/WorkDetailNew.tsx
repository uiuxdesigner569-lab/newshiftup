import { useRef, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link, useParams } from "@/lib/router-compat";
import { useCaseStudies, type CaseStudy } from "@/data/caseStudies";
import { Crumbs, Name, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, Rise, ScrollTrigger, gsap, pad2, prefersReduced, to, useCopy, useEntrance, useGSAP } from "@/sections/home-new/shared";

/**
 * One case study, read sideways. On a wide screen the page pins and scrolling down moves one long strip:
 * the introduction, a scene built around the project's one-line story, the challenge / approach / outcome,
 * the features beside its screens, how it was built, and the way on to the next project. A tab hangs from
 * the bottom edge the whole way with the project's name and where you are. On phones the strip stacks.
 * Same content as the old project page (useCaseStudies, t.caseStudyDetail, t.projectPage).
 */

const WORDS = {
  en: { story: ["From problem", "to product."], storyNote: "Three moves took this project from a problem on paper to software people use every day.", screens: "Screens", shot: "View", keep: "Keep scrolling", brief: "The brief", colour: "Brand colour", built: "What it runs on", of: "of" },
  ar: { story: ["من المشكلة", "إلى المنتج."], storyNote: "ثلاث خطوات نقلت هذا المشروع من مشكلة على الورق إلى برنامج يُستخدم كل يوم.", screens: "الشاشات", shot: "لقطة", keep: "واصل التمرير", brief: "الفكرة", colour: "لون العلامة", built: "على ماذا يعمل", of: "من" },
};

// Five views of the project. Until the real screens arrive they are cut from the one cover we have:
// the whole picture, then four close crops of it.
const SHOTS = [
  { at: "50% 50%", zoom: 1 },
  { at: "22% 46%", zoom: 2.1 },
  { at: "76% 42%", zoom: 1.9 },
  { at: "58% 78%", zoom: 2.4 },
  { at: "40% 24%", zoom: 2.6 },
];

function Shot({ study, n, className = "", style, label }: { study: CaseStudy; n: number; className?: string; style?: CSSProperties; label?: string }) {
  const shot = SHOTS[n % SHOTS.length];
  return (
    <figure className={`relative overflow-hidden ${className}`} style={{ background: study.brandColor, ...style }}>
      <img src={study.image} alt={`${study.title} ${n + 1}`} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: shot.at, transform: `scale(${shot.zoom})`, transformOrigin: shot.at }} />
      {label && <figcaption dir="ltr" className="nc-keep nc-mono absolute start-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[9px] font-medium uppercase text-white backdrop-blur">{label}</figcaption>}
    </figure>
  );
}

/** A mono label over a short list, as on a spec sheet. */
function Spec({ title, items }: { title: string; items: ReactNode[] }) {
  return (
    <div data-in="" data-spec="">
      <p className="nc-mono text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{title}</p>
      <ul className="mt-2.5 flex flex-col gap-1 text-[13px] font-medium leading-snug md:text-sm">
        {items.map((item, i) => <li key={i} className="flex items-baseline gap-2"><span aria-hidden="true" className="h-1 w-1 shrink-0 -translate-y-0.5 rounded-full" style={{ background: ORANGE }} />{item}</li>)}
      </ul>
    </div>
  );
}

function Body({ slug }: { slug?: string }) {
  const { t, isRTL, lang } = useI18n();
  const c = useCopy();
  const d = t.caseStudyDetail;
  const pp = t.projectPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const terms = pp.terms as Record<string, string>;
  const groups = pp.groups as Record<string, string>;
  const all = useCaseStudies();
  const idx = all.findIndex((item) => item.slug === slug);
  const study = idx >= 0 ? all[idx] : undefined;
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = root.current, strip = track.current, stage = pin.current;
    if (!el || !strip || !stage) return;
    const reduced = prefersReduced();
    // Pieces inside the strip show themselves when they come into view, whichever way the strip is moving.
    const pieces = gsap.utils.toArray<HTMLElement>("[data-hin]", el);
    if (!reduced) gsap.set(pieces, { autoAlpha: 0, y: 60 });
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      gsap.to(entry.target, { autoAlpha: 1, y: 0, duration: 1, ease: "ncOut", delay: Number((entry.target as HTMLElement).dataset.hin || 0) });
    }), { threshold: 0.12 });
    if (!reduced) pieces.forEach((piece) => io.observe(piece));

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const dir = isRTL ? 1 : -1;
      const dist = () => Math.max(0, strip.scrollWidth - window.innerWidth);
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", strip);
      const drift = gsap.utils.toArray<HTMLElement>("[data-hpar]", strip).map((node) => ({ node, par: Number(node.dataset.hpar), x: 0 }));
      const rings = gsap.utils.toArray<HTMLElement>("[data-ring]", strip);
      const rail = strip.querySelector<HTMLElement>("[data-rail]");
      const fill = strip.querySelector<HTMLElement>("[data-fill]");
      let shown = -1;
      const paint = (progress: number) => {
        const vw = window.innerWidth;
        // Loose pieces slide against the strip, so near things pass faster than far ones.
        drift.forEach((item) => {
          const r = item.node.getBoundingClientRect();
          const mid = (r.left - item.x + r.width / 2 - vw / 2) / vw;
          item.x = mid * item.par * -1;
          item.node.style.translate = `${item.x.toFixed(1)}px 0`;
        });
        rings.forEach((ring, i) => { ring.style.rotate = `${(progress * (i % 2 ? -220 : 160)).toFixed(1)}deg`; });
        if (rail && fill) {
          const r = rail.getBoundingClientRect();
          const k = isRTL ? (r.right - vw * 0.25) / r.width : (vw * 0.75 - r.left) / r.width;
          fill.style.transform = `scaleX(${Math.max(0, Math.min(1, k)).toFixed(4)})`;
        }
        // Which part is in the middle of the screen: that is the number on the tab.
        let now = 0;
        panels.forEach((panel, i) => { const r = panel.getBoundingClientRect(); if (r.left < vw / 2 && r.right > vw / 2) now = i; });
        if (now !== shown && nowRef.current) {
          shown = now;
          nowRef.current.textContent = pad2(now + 1);
          gsap.fromTo(nowRef.current, { yPercent: 90 }, { yPercent: 0, duration: 0.4, ease: "ncOut", overwrite: true });
        }
        if (meter.current) meter.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      };
      const hang = (on: boolean) => { if (tab.current) gsap.to(tab.current, { yPercent: on ? 0 : 130, duration: 0.6, ease: on ? "ncOut" : "power2.in", overwrite: true, delay: on ? 0.9 : 0 }); };
      const tween = gsap.to(strip, {
        x: () => dir * dist(), ease: "none",
        scrollTrigger: {
          trigger: stage, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.9, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => paint(self.progress),
          onRefresh: (self) => paint(self.progress),
          onToggle: (self) => hang(self.isActive),
        },
      });
      gsap.set(tab.current, { yPercent: 130, autoAlpha: 1 });
      hang(!!tween.scrollTrigger?.isActive);
      return () => { tween.scrollTrigger?.kill(); tween.kill(); gsap.set(strip, { clearProps: "transform" }); gsap.set(tab.current, { autoAlpha: 0 }); };
    });
    return () => { io.disconnect(); mm.revert(); };
  }, { scope: root, dependencies: [slug, isRTL, lang], revertOnUpdate: true });

  // Arrival: the cover grows up from small, the name rises letter by letter, the spec lists follow, the tab comes up last.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-cover]", { autoAlpha: 0, scale: 0.3, y: 140, rotation: isRTL ? -8 : 8, transformOrigin: "50% 100%" }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 1.3, ease: "ncOut" }, 0.1)
      .fromTo("[data-title] .nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1, ease: "ncOut", stagger: 0.03 }, 0.3)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.1 }, 0.75)
      .fromTo("[data-spec]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.1 }, 0.95)
      .fromTo("[data-cta]", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2)", stagger: 0.08 }, 1.15)
      .fromTo("[data-chip]", { autoAlpha: 0, scale: 0, rotation: -20 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.2)", stagger: 0.1 }, 1.2);
  });

  if (!study) {
    return (
      <section className="relative z-10 flex min-h-[80vh] flex-col items-center justify-center px-6 pb-32 pt-40 text-center">
        <p className="nc-tight text-[clamp(2rem,5vw,4rem)] font-medium">{d.notFound}</p>
        <Link href={to("/case-studies")} className="mt-7 inline-flex h-12 cursor-pointer items-center rounded-full bg-black px-6 text-sm font-medium text-white">{d.backToIndex}</Link>
      </section>
    );
  }

  const next = all[(idx + 1) % all.length];
  const stack = study.stack ?? [];
  const features = study.features ?? [];
  const story = [
    { title: d.challenge, body: study.challenge, tone: "bg-white text-black" },
    { title: d.approach, body: study.solution, tone: "nc-keep bg-black text-white" },
    { title: d.outcome, body: study.outcome, tone: "nc-keep text-white" },
  ];
  const lean = (deg: number) => `${isRTL ? -deg : deg}deg`;
  const panel = "relative shrink-0 px-5 py-14 md:px-12 lg:flex lg:h-full lg:items-center lg:px-[4vw] lg:py-0 lg:pb-[84px] lg:pt-[92px]";
  const eyebrow = "nc-mono inline-flex items-center gap-2 rounded-full bg-black/[0.07] px-3 py-1.5 text-[10px] font-medium uppercase text-black md:text-[11px]";
  const PANELS = 6;

  return (
    <div ref={root}>
      <div ref={pin} className="relative z-10 lg:h-screen lg:overflow-hidden">
        <div ref={track} className="lg:flex lg:h-full lg:w-max" style={{ willChange: "transform" }}>

          {/* 01 · Introduction */}
          <section data-panel="" className={`${panel} pt-28 lg:w-screen`}>
            <div className="grid w-full items-center gap-10 lg:grid-cols-[0.82fr_1fr] lg:gap-[4vw]">
              <div>
                <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: t.nav.caseStudies, href: to("/case-studies") }, { label: study.title }]} />
                <h1 data-title="" className="nc-tight mt-5 text-[clamp(2.7rem,5.6vw,5.8rem)] font-medium leading-[0.98]"><span className={/[؀-ۿ]/.test(study.title) ? undefined : "nc-latin"}><Rise text={study.title} /></span></h1>
                <p data-in="" data-lede="" className="mt-5 max-w-[30rem] text-lg font-medium leading-snug md:text-xl">{study.tagline}</p>
                <p data-in="" data-lede="" className="mt-3 max-w-[32rem] text-[14px] leading-relaxed text-black/65 md:text-[15px] lg:line-clamp-4">{study.overview}</p>
                <div className="mt-7 grid max-w-[32rem] grid-cols-2 gap-6">
                  <Spec title={pp.services} items={study.services.slice(0, 5)} />
                  {stack.length > 0 && <Spec title={d.stackLabel} items={stack.slice(0, 5).map((item) => <span key={item.name} dir="ltr">{item.name}</span>)} />}
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-2.5">
                  <Link data-in="" data-cta="" href={to("/contact")} className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
                    {d.startProject}
                    <span className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
                  </Link>
                  <Link data-in="" data-cta="" href={to("/case-studies")} className="inline-flex h-12 cursor-pointer items-center rounded-full border border-black/25 px-5 text-sm font-medium transition-colors duration-200 hover:border-black">{d.allCaseStudies}</Link>
                </div>
                <p data-in="" data-lede="" className="nc-mono mt-5 text-[10px] uppercase text-black/45 md:text-[11px]">{study.client} · <span dir="ltr">{study.year}</span>{study.category ? ` · ${terms[study.category] ?? study.category}` : ""}</p>
              </div>
              <div className="relative">
                <div data-in="" data-cover="">
                  <Shot study={study} n={0} className="aspect-[16/11] w-full rounded-[24px] shadow-[0_40px_80px_-40px_rgba(0,0,0,.45)] md:rounded-[30px] lg:aspect-auto lg:h-[66vh]" />
                </div>
                <span data-in="" data-chip="" dir="ltr" className="nc-keep nc-mono absolute -top-4 end-6 flex h-10 items-center gap-2 rounded-full bg-black px-4 text-[11px] font-medium text-white shadow-lg" style={{ rotate: lean(6) }}><span className="h-2 w-2 rounded-full" style={{ background: ORANGE }} />N° {pad2(Number(study.num))}</span>
                <span data-in="" data-chip="" dir="ltr" className="nc-keep nc-mono absolute -bottom-4 start-6 flex h-10 items-center rounded-full px-4 text-[11px] font-medium text-white shadow-lg" style={{ background: PURPLE, rotate: lean(-5) }}>{study.year}</span>
              </div>
            </div>
          </section>

          {/* 02 · The brief: the project's one line, with its screens and tags loose around it */}
          <section data-panel="" className={`${panel} lg:w-[112vw] lg:justify-center`}>
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
              {[78, 56, 34].map((size, i) => <span key={size} data-ring="" className="absolute left-1/2 top-1/2 rounded-full border border-dashed" style={{ width: `${size}vh`, height: `${size}vh`, margin: `${-size / 2}vh 0 0 ${-size / 2}vh`, borderColor: i === 1 ? "var(--nc-ring)" : "var(--nc-hair)" }} />)}
            </div>
            <div className="relative z-10 mx-auto max-w-[44rem] text-center">
              <span data-hin="" className={eyebrow}><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />{w.brief}</span>
              <p data-hin="0.08" className="nc-tight mt-6 text-[clamp(1.9rem,3.5vw,3.5rem)] font-medium leading-[1.08]">{study.tagline}</p>
              <p data-hin="0.16" className="nc-mono mt-6 text-[10px] uppercase text-black/50 md:text-[11px]">{study.client}{study.industry ? ` · ${terms[study.industry] ?? study.industry}` : ""}{study.projectType ? ` · ${terms[study.projectType] ?? study.projectType}` : ""}</p>
            </div>
            <div data-hpar="160" className="relative mt-8 lg:absolute lg:start-[5vw] lg:top-[15%] lg:mt-0 lg:w-[23vw]">
              <div data-hin=""><Shot study={study} n={1} label={`${w.shot} 02`} className="aspect-[4/3] rounded-[22px] shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)]" style={{ rotate: lean(-7) }} /></div>
            </div>
            <div data-hpar="-120" className="relative mt-4 lg:absolute lg:bottom-[15%] lg:end-[6vw] lg:mt-0 lg:w-[21vw]">
              <div data-hin="0.1"><Shot study={study} n={2} label={`${w.shot} 03`} className="aspect-[4/3] rounded-[22px] shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)]" style={{ rotate: lean(6) }} /></div>
            </div>
            {study.services.slice(0, 3).map((service, i) => (
              <div key={service} data-hpar={[240, -200, 300][i]} className={`absolute z-10 hidden lg:block ${["end-[20vw] top-[19%]", "start-[24vw] bottom-[17%]", "end-[34vw] bottom-[12%]"][i]}`}>
                <span data-hin={String(0.1 * i)} className="nc-keep nc-mono flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[11px] font-medium uppercase text-white shadow-[0_14px_24px_-12px_rgba(0,0,0,.5)]" style={{ background: [PURPLE, "#0a0a0a", ORANGE][i], rotate: lean([5, -6, 4][i]) }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{service}</span>
              </div>
            ))}
            <div data-hpar="-260" className="absolute end-[9vw] top-[16%] z-10 hidden lg:block">
              <div data-hin="0.2" className="w-[150px] rounded-[20px] bg-white p-3 shadow-[0_24px_40px_-20px_rgba(0,0,0,.35)]" style={{ rotate: lean(8) }}>
                <span className="block h-[92px] rounded-[12px]" style={{ background: study.brandColor }} />
                <p className="nc-mono mt-2.5 text-[9px] uppercase text-black/45">{w.colour}</p>
                <p dir="ltr" className="nc-mono text-[12px] font-medium uppercase text-black">{study.brandColor}</p>
              </div>
            </div>
          </section>

          {/* 03 · Challenge, approach, outcome */}
          <section data-panel="" className={`${panel} lg:gap-[3vw]`}>
            <div className="lg:w-[24vw] lg:shrink-0">
              <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">01</span>{d.overviewEyebrow}</span>
              <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.2rem,3.8vw,3.9rem)] font-medium leading-[1.02]">{w.story.map((line) => <span key={line} className="block">{line}</span>)}</h2>
              <p data-hin="0.16" className="mt-5 max-w-[22rem] text-[14px] leading-relaxed text-black/65 md:text-[15px]">{w.storyNote}</p>
            </div>
            <div className="mt-8 flex flex-col gap-4 lg:mt-0 lg:flex-row lg:items-start lg:gap-[1.4vw]">
              {story.map((item, i) => (
                <article key={item.title} data-hin={String(i * 0.08)} className={`flex flex-col rounded-[26px] p-6 shadow-[0_30px_60px_-36px_rgba(0,0,0,.35)] md:p-8 lg:min-h-[52vh] lg:w-[25vw] ${item.tone} ${["lg:mt-0", "lg:mt-[7vh]", "lg:mt-[14vh]"][i]}`} style={i === 2 ? { background: PURPLE } : undefined}>
                  <p className="flex items-center justify-between">
                    <span className="nc-mono text-[10px] font-medium uppercase opacity-60 md:text-[11px]">{item.title}</span>
                    <span dir="ltr" className="nc-tight text-[2.6rem] font-medium leading-none opacity-25 md:text-[3.4rem]">{pad2(i + 1)}</span>
                  </p>
                  <h3 className="nc-tight mt-8 text-2xl font-medium leading-tight md:text-[1.9rem] lg:mt-auto">{item.title}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed opacity-75 md:text-[15px]">{item.body}</p>
                </article>
              ))}
            </div>
          </section>

          {/* 04 · Features beside the screens */}
          <section data-panel="" className={`${panel} lg:gap-[3.5vw]`}>
            <div className="lg:w-[30vw] lg:shrink-0">
              <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">02</span>{d.keyFeaturesEyebrow ?? pp.featuresTitle}</span>
              <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.1rem,3.5vw,3.6rem)] font-medium leading-[1.03]">{pp.featuresHeading.replace("{count}", String(features.length || study.services.length))}</h2>
              <ul className="mt-6 flex flex-col">
                {(features.length ? features : study.services).slice(0, 7).map((feature, i) => (
                  <li key={feature} data-hin={String(0.04 * i)} className="flex items-baseline gap-4 border-t py-2.5 text-[14px] font-medium leading-snug md:text-[15px]" style={{ borderColor: "var(--nc-hair)" }}>
                    <span dir="ltr" className="nc-mono text-[10px] text-black/40">{pad2(i + 1)}</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 lg:mt-0 lg:flex lg:items-center lg:gap-[1.6vw]">
              {[3, 4, 1].map((n, i) => (
                <div key={n} data-hpar={[90, -70, 120][i]} className={["lg:mt-[10vh]", "lg:-mt-[8vh]", "lg:mt-[4vh]"][i]}>
                  <div data-hin={String(0.1 * i)} className="nc-keep rounded-[26px] bg-black p-1.5 shadow-[0_36px_60px_-30px_rgba(0,0,0,.6)] md:rounded-[34px] md:p-2 lg:w-[15.5vw]">
                    <Shot study={study} n={n} className="aspect-[9/17] rounded-[20px] md:rounded-[26px]" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 05 · How it was built */}
          <section data-panel="" className={`${panel} lg:flex-col lg:items-start lg:justify-center`}>
            <div className="flex flex-wrap items-end justify-between gap-6 lg:w-[86vw]">
              <div>
                <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">03</span>{pp.engineeringTitle}</span>
                <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.1rem,3.5vw,3.6rem)] font-medium leading-[1.03]">{pp.processTitle}</h2>
              </div>
              {stack.length > 0 && (
                <div data-hin="0.12" className="max-w-[36rem]">
                  <p className="nc-mono text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{w.built}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {stack.map((item) => <li key={item.name} className="flex h-9 items-center gap-2 rounded-full bg-black/[0.06] px-3.5 text-[12px] font-medium"><span dir="ltr">{item.name}</span><span className="nc-mono text-[9px] uppercase text-black/45">{groups[item.group] ?? item.group}</span></li>)}
                  </ul>
                </div>
              )}
            </div>
            <div className="relative mt-10 lg:mt-[7vh] lg:w-[86vw]">
              <div data-rail="" className="absolute inset-x-0 top-[21px] hidden h-[2px] bg-black/10 lg:block"><span data-fill="" className="block h-full" style={{ background: ORANGE, transform: "scaleX(0)", transformOrigin: isRTL ? "right" : "left" }} /></div>
              <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6 lg:gap-[1.4vw]">
                {pp.process.map((step, i) => (
                  <li key={step.label} data-hin={String(0.06 * i)} className="relative">
                    <span dir="ltr" className="nc-keep nc-mono relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black text-[11px] font-medium text-white">{pad2(i + 1)}</span>
                    <h3 className="nc-tight mt-4 text-xl font-medium leading-tight md:text-2xl">{step.label}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-black/65 md:text-sm">{step.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* 06 · Next project */}
          <section data-panel="" className={`${panel} pb-24 lg:w-screen`}>
            <Link href={to(`/case-studies/${next.slug}`)} data-cursor={c.open} className="group grid w-full cursor-pointer items-center gap-8 lg:grid-cols-[0.8fr_1fr] lg:gap-[4vw]">
              <div>
                <span data-hin="" className={eyebrow}><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />{pp.nextProject}</span>
                <p data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.7rem,6.2vw,6.4rem)] font-medium leading-[0.98]"><Name>{next.title}</Name></p>
                <p data-hin="0.14" className="mt-4 max-w-[28rem] text-base leading-snug text-black/65 md:text-lg">{next.tagline}</p>
                <p data-hin="0.2" className="nc-mono mt-4 text-[10px] uppercase text-black/45 md:text-[11px]">{next.services.slice(0, 3).join(" · ")}</p>
                <span data-hin="0.26" className="nc-keep nc-mono mt-8 inline-flex h-11 items-center gap-3 rounded-full bg-black pe-1.5 ps-4 text-[11px] font-medium uppercase text-white">
                  {pp.viewProject}
                  <span className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" style={{ background: ORANGE }}>→</span>
                </span>
              </div>
              <div data-hin="0.1" className="overflow-hidden rounded-[24px] md:rounded-[30px]">
                <span className="relative block aspect-[16/11] w-full lg:aspect-auto lg:h-[62vh]" style={{ background: next.brandColor }}>
                  <img src={next.image} alt={next.title} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
                </span>
              </div>
            </Link>
          </section>
        </div>
      </div>

      {/* The tab that hangs from the bottom edge while the strip is moving. */}
      <div ref={tab} className="nc-keep fixed bottom-0 left-1/2 z-40 hidden -translate-x-1/2 lg:block" style={{ visibility: "hidden" }}>
        <div className="relative flex h-[62px] items-center gap-5 rounded-t-[26px] bg-black pe-2.5 ps-6 text-white">
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-full h-6 w-6" style={{ background: "radial-gradient(circle at 0% 0%, transparent 23.4px, #000 24px)" }} />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-full h-6 w-6" style={{ background: "radial-gradient(circle at 100% 0%, transparent 23.4px, #000 24px)" }} />
          <span className="max-w-[16rem] truncate text-sm font-medium"><Name>{study.title}</Name></span>
          <span dir="ltr" className="nc-mono flex items-baseline gap-1.5 text-[11px] text-white/50"><span className="block h-[1.2em] overflow-hidden"><span ref={nowRef} className="block text-white">01</span></span>/ {pad2(PANELS)}</span>
          <span className="h-[3px] w-24 overflow-hidden rounded-full bg-white/20"><span ref={meter} className="block h-full rounded-full" style={{ background: ORANGE, transform: "scaleX(0)", transformOrigin: isRTL ? "right" : "left" }} /></span>
          <Link href={to("/contact")} className="flex h-11 cursor-pointer items-center rounded-full px-5 text-[13px] font-medium text-white transition-transform duration-200 hover:scale-[1.04]" style={{ background: ORANGE }}>{d.startProject}</Link>
        </div>
      </div>
    </div>
  );
}

export default function WorkDetailNew() {
  const { slug } = useParams<{ slug: string }>();
  const study = useCaseStudies().find((item) => item.slug === slug);
  return <Shell key={slug} reach={4} scene="project" accent={study?.brandColor} stat={study ? String(study.services.length) : undefined}><Body slug={slug} /></Shell>;
}
