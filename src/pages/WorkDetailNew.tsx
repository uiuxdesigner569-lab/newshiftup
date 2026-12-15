import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link, useParams } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { Crumbs, Name, Shell } from "@/sections/home-new/Shell";
import { NextHold } from "@/sections/work/NextGate";
import { ORANGE, PURPLE, Rise, ScrollTrigger, gsap, pad2, prefersReduced, to, useEntrance, useGSAP } from "@/sections/home-new/shared";
import { Cta } from "@/sections/home-new/Cta";
import { Glance, readGlance } from "@/sections/work/Glance";

/**
 * One case study, read sideways. On a wide screen the page pins and scrolling down moves one long strip:
 * the introduction, a scene built around the project's one-line story, the challenge (the problem filed as an issue and the fix that closes it),
 * every feature, the project file (a folder you open, with the project's pictures inside; a picture opens
 * large), how it was built, and the way on to the next project, which you press and hold to open. A tab
 * hangs from the bottom edge the whole way with the project's name and where you are. On phones the strip stacks. Apart from the cover up top,
 * the project's pictures live only in that folder. Same content as the old project page (useCaseStudies,
 * t.caseStudyDetail, t.projectPage, t.projectDetail).
 */

const WORDS = {
  en: { challenge: "The challenge", caseHead: ["The problem,", "and how we solved it."], caseNote: "Every build starts as a problem someone lives with every day. Here is the one this project was filed for, and the fix that closed it.", issue: "Issue", open: "Open", solved: "Solved", problem: "The problem", fix: "How we solved it", result: "The result", sheet: "At a glance", sheetHead: ["The whole project,", "in one file."], sheetNote: "Who it was for, what kind of system it is, where it runs and what went into it.", brief: "The brief", colour: "Brand colour", built: "What it runs on", of: "of" },
  ar: { challenge: "التحدّي", caseHead: ["المشكلة،", "وكيف حللناها."], caseNote: "كل مشروع يبدأ بمشكلة يعيشها صاحبها كل يوم. هذه المشكلة التي بدأ منها هذا المشروع، والحلّ الذي أغلقها.", issue: "مشكلة", open: "مفتوحة", solved: "تم الحل", problem: "المشكلة", fix: "كيف حللناها", result: "النتيجة", sheet: "المشروع في سطور", sheetHead: ["المشروع كلّه", "في ملف واحد."], sheetNote: "لمن بُني، ونوع النظام، وعلى أي منصات يعمل، وما الخدمات التي دخلت فيه.", brief: "الفكرة", colour: "لون العلامة", built: "على ماذا يعمل", of: "من" },
};

/** A picture from the project file, opened large over the page. Arrow keys step through, Escape closes. */
function Lightbox({ images, index, name, labels, onIndex, onClose }: { images: string[]; index: number; name: string; labels: { close: string; prev: string; next: string }; onIndex: (i: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const n = images.length;
  useEffect(() => {
    const el = box.current;
    // Caught on the way down, so the folder underneath does not also close on Escape.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      else if (e.key === "ArrowRight") onIndex((index + 1) % n);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
    };
    // The page behind stays where it is while a picture is open.
    const hold = (e: Event) => e.preventDefault();
    window.addEventListener("keydown", onKey, true);
    el?.addEventListener("wheel", hold, { passive: false });
    el?.addEventListener("touchmove", hold, { passive: false });
    return () => { window.removeEventListener("keydown", onKey, true); el?.removeEventListener("wheel", hold); el?.removeEventListener("touchmove", hold); };
  }, [index, n, onClose, onIndex]);
  useGSAP(() => { if (!prefersReduced()) gsap.fromTo("[data-big]", { autoAlpha: 0, scale: 0.93 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "ncOut" }); }, { scope: box, dependencies: [index] });
  const round = "flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center !rounded-full bg-white text-lg text-black transition-transform duration-200 hover:scale-110";
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label={name} onClick={onClose} className="nc-keep fixed inset-0 z-[300] flex flex-col items-center justify-center gap-4 bg-black/90 p-4 backdrop-blur-sm md:gap-5 md:p-8">
      <button type="button" onClick={onClose} className="nc-mono absolute end-4 top-4 flex h-11 cursor-pointer items-center !rounded-full bg-white px-5 text-[11px] font-medium uppercase text-black transition-transform duration-200 hover:scale-105 md:end-6 md:top-6">{labels.close}</button>
      {/\.mp4($|\?)/i.test(images[index]) ? (
        <video data-big="" key={index} src={images[index]} aria-label={`${name} ${index + 1}`} autoPlay controls loop playsInline onClick={(e) => e.stopPropagation()} className="max-h-[calc(100%-9rem)] max-w-full rounded-[16px] object-contain md:rounded-[22px]" />
      ) : (
        <img data-big="" key={index} src={images[index]} alt={`${name} ${index + 1}`} draggable={false} onClick={(e) => e.stopPropagation()} className="max-h-[calc(100%-9rem)] max-w-full rounded-[16px] object-contain md:rounded-[22px]" />
      )}
      <div dir="ltr" onClick={(e) => e.stopPropagation()} className="flex items-center gap-4">
        <button type="button" aria-label={labels.prev} onClick={() => onIndex((index - 1 + n) % n)} className={round}>←</button>
        <span className="nc-mono text-[11px] font-medium text-white/70"><span className="text-white">{pad2(index + 1)}</span> / {pad2(n)}</span>
        <button type="button" aria-label={labels.next} onClick={() => onIndex((index + 1) % n)} className={round}>→</button>
      </div>
    </div>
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
  const [big, setBig] = useState<number | null>(null);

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

    // The challenge: once the fix is in view, a spark runs down the wire, the issue flips to solved and gets stamped.
    const fixCard = el.querySelector<HTMLElement>("[data-fix]");
    const solve = () => gsap.timeline()
      .fromTo("[data-spark]", { "--p": 0 }, { "--p": 1, duration: 0.9, ease: "power2.inOut" }, 0.5)
      .to("[data-open]", { yPercent: -110, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 1.3)
      .fromTo("[data-solved]", { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(2)" }, 1.45)
      .fromTo("[data-stamp]", { autoAlpha: 0, scale: 1.9 }, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "power4.in" }, 1.55)
      .fromTo("[data-result]", { y: 0 }, { y: -6, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.out" }, 2);
    const fixIo = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      fixIo.disconnect();
      solve();
    }), { threshold: 0.6 });
    if (fixCard && !reduced) fixIo.observe(fixCard);
    else if (fixCard) {
      gsap.set(["[data-solved]", "[data-stamp]"], { autoAlpha: 1 });
      gsap.set("[data-open]", { autoAlpha: 0 });
      gsap.set("[data-spark]", { "--p": 1 });
    }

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
    return () => { io.disconnect(); fixIo.disconnect(); mm.revert(); };
  }, { scope: root, dependencies: [slug, isRTL, lang], revertOnUpdate: true });

  // Arrival: the cover grows up from small, the name rises letter by letter, the spec lists follow, the tab comes up last.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-cover]", { autoAlpha: 0, scale: 0.3, y: 140, rotation: isRTL ? -8 : 8, transformOrigin: "50% 100%" }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 1.3, ease: "ncOut" }, 0.1)
      .fromTo("[data-title] .nc-rise > span", { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1, ease: "ncOut", stagger: 0.03 }, 0.3)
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
  const lean = (deg: number) => `${isRTL ? -deg : deg}deg`;
  const panel = "relative shrink-0 px-5 py-14 md:px-12 lg:flex lg:h-full lg:items-center lg:px-[4vw] lg:py-0 lg:pb-[84px] lg:pt-[92px]";
  const eyebrow = "nc-mono inline-flex items-center gap-2 rounded-full bg-black/[0.07] px-3 py-1.5 text-[10px] font-medium uppercase text-black md:text-[11px]";
  // The folder holds four prints; a walkthrough video, when there is one, takes the first.
  const media = study.video
    ? [{ src: study.video.src, poster: study.video.poster ?? study.image, video: true }, ...study.gallery.slice(0, 3).map((src) => ({ src, poster: src, video: false }))]
    : study.gallery.slice(0, 4).map((src) => ({ src, poster: src, video: false }));
  const pictures = media.map((m) => m.src);
  // The project file, as the code that would describe it. Values stay in the page's language.
  const term = (key?: string) => (key ? terms[key] ?? key : "");
  const sheet: [string, string | string[]][] = [
    ["client", study.client],
    ["industry", term(study.industry)],
    ["type", term(study.projectType)],
    ["services", study.services],
    ["year", study.year],
  ].filter(([, v]) => (Array.isArray(v) ? v.length : v)) as [string, string | string[]][];
  const lines: ReactNode[] = [<span key="o" className="text-white/60">{"{"}</span>];
  const str = (v: string) => <span dir="auto" className="text-[#FFB100]">&quot;{v}&quot;</span>;
  sheet.forEach(([k, v], i) => {
    const comma = i < sheet.length - 1 ? <span className="text-white/40">,</span> : null;
    const key = <><span className="text-[#b48cf0]">&quot;{k}&quot;</span><span className="text-white/40">: </span></>;
    if (!Array.isArray(v)) { lines.push(<span key={k} className="ps-[2ch]">{key}{k === "year" ? <span style={{ color: ORANGE }}>{v}</span> : str(v)}{comma}</span>); return; }
    lines.push(<span key={k} className="ps-[2ch]">{key}<span className="text-white/60">[</span></span>);
    v.forEach((item, j) => lines.push(<span key={`${k}${j}`} className="ps-[4ch]">{str(item)}{j < v.length - 1 ? <span className="text-white/40">,</span> : null}</span>));
    lines.push(<span key={`${k}]`} className="ps-[2ch]"><span className="text-white/60">]</span>{comma}</span>);
  });
  lines.push(<span key="c" className="text-white/60">{"}"}</span>);
  const PANELS = pictures.length ? 8 : 7;
  const glance = readGlance();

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
                <p data-in="" data-lede="" className="mt-3 max-w-[32rem] text-[14px] leading-relaxed text-black/65 md:text-[15px]">{study.overview}</p>
                <div className="mt-7 grid max-w-[32rem] grid-cols-2 gap-6">
                  <Spec title={pp.services} items={study.services.slice(0, 5)} />
                  {stack.length > 0 && <Spec title={d.stackLabel} items={stack.slice(0, 5).map((item) => <span key={item.name} dir="ltr">{item.name}</span>)} />}
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-2.5">
                  <Cta data-in="" data-cta="" href={to("/contact")}>{d.startProject}</Cta>
                  <Link data-in="" data-cta="" href={to("/case-studies")} className="inline-flex h-12 cursor-pointer items-center rounded-full border border-black/25 px-5 text-sm font-medium transition-colors duration-200 hover:border-black">{d.allCaseStudies}</Link>
                </div>
                <p data-in="" data-lede="" className="nc-mono mt-5 text-[10px] uppercase text-black/45 md:text-[11px]">{study.client} · <span dir="ltr">{study.year}</span>{study.category ? ` · ${terms[study.category] ?? study.category}` : ""}</p>
              </div>
              <div className="relative max-lg:order-first max-lg:mt-2">
                <div data-in="" data-cover="" className="max-lg:-rotate-2">
                  <figure className="relative aspect-[16/10] w-full overflow-hidden rounded-[24px] shadow-[0_40px_80px_-40px_rgba(0,0,0,.45)] md:rounded-[30px] lg:aspect-auto lg:h-[66vh]" style={{ background: study.brandColor }}>
                    <img src={study.image} alt={study.title} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                  </figure>
                </div>
                <span data-in="" data-chip="" dir="ltr" className="nc-keep nc-mono absolute -top-4 end-6 flex h-10 items-center gap-2 rounded-full bg-black px-4 text-[11px] font-medium text-white shadow-lg" style={{ rotate: lean(6) }}><span className="h-2 w-2 rounded-full" style={{ background: ORANGE }} />N° {pad2(Number(study.num))}</span>
                <span data-in="" data-chip="" dir="ltr" className="nc-keep nc-mono absolute -bottom-4 start-6 flex h-10 items-center rounded-full px-4 text-[11px] font-medium text-white shadow-lg" style={{ background: PURPLE, rotate: lean(-5) }}>{study.year}</span>
              </div>
            </div>
          </section>

          {/* 02 · The brief: the project's one line, with its services loose around it */}
          <section data-panel="" className={`${panel} lg:w-screen lg:justify-center`}>
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
              {[78, 56, 34].map((size, i) => <span key={size} data-ring="" className="absolute left-1/2 top-1/2 rounded-full border border-dashed" style={{ width: `${size}vh`, height: `${size}vh`, margin: `${-size / 2}vh 0 0 ${-size / 2}vh`, borderColor: i === 1 ? "var(--nc-ring)" : "var(--nc-hair)" }} />)}
            </div>
            <div className="relative z-10 mx-auto max-w-[44rem] text-center">
              <span data-hin="" className={eyebrow}><span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />{w.brief}</span>
              <p data-hin="0.08" className="nc-tight mt-6 text-[clamp(1.9rem,3.5vw,3.5rem)] font-medium leading-[1.08]">{study.tagline}</p>
              <ul className="mt-9 flex flex-wrap justify-center gap-2.5 lg:hidden">
                {study.services.slice(0, 6).map((service, i) => (
                  <li key={service} data-hin={String(0.05 * i)} className="nc-keep nc-mono flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[10px] font-medium uppercase text-white shadow-[0_14px_24px_-12px_rgba(0,0,0,.5)]" style={{ background: [PURPLE, "#0a0a0a", ORANGE][i % 3], rotate: lean([5, -6, 4, -4, 6, -5][i]) }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{service}</li>
                ))}
              </ul>
              <p data-hin="0.16" className="nc-mono mt-6 text-[10px] uppercase text-black/50 md:text-[11px]">{study.client}{study.industry ? ` · ${terms[study.industry] ?? study.industry}` : ""}{study.projectType ? ` · ${terms[study.projectType] ?? study.projectType}` : ""}</p>
            </div>
            {study.services.slice(0, 6).map((service, i) => (
              <div key={service} data-hpar={[240, -200, 300, 180, -150, 220][i]} className={`absolute z-10 hidden lg:block ${["end-[20vw] top-[19%]", "start-[22vw] bottom-[17%]", "end-[30vw] bottom-[12%]", "start-[9vw] top-[21%]", "end-[7vw] bottom-[27%]", "start-[7vw] bottom-[36%]"][i]}`}>
                <span data-hin={String(0.08 * i)} className="nc-keep nc-mono flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[11px] font-medium uppercase text-white shadow-[0_14px_24px_-12px_rgba(0,0,0,.5)]" style={{ background: [PURPLE, "#0a0a0a", ORANGE][i % 3], rotate: lean([5, -6, 4, -4, 6, -5][i]) }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{service}</span>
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

          {/* 03 · The challenge: the problem filed as an open issue, a wire to the fix, and the issue stamped solved. */}
          <section data-panel="" data-case="" className={`${panel} max-lg:overflow-x-clip lg:gap-[3.4vw]`}>
            <div className="lg:w-[23vw] lg:shrink-0">
              <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">01</span>{w.challenge}</span>
              <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.2rem,3.8vw,3.9rem)] font-medium leading-[1.06]">{w.caseHead.map((line, i) => <span key={line} className="block" style={i ? { color: ORANGE } : undefined}>{line}</span>)}</h2>
              <p data-hin="0.16" className="mt-5 max-w-[22rem] text-[14px] leading-relaxed text-black/65 md:text-[15px]">{w.caseNote}</p>
            </div>
            <div className="mt-10 flex flex-col items-stretch lg:mt-0 lg:flex-row lg:items-center">
              {/* The issue, as it was filed */}
              <article data-hin="" className="relative rounded-[26px] bg-white p-6 text-black shadow-[0_30px_60px_-34px_rgba(0,0,0,.35)] md:p-8 lg:w-[29vw]" style={{ rotate: lean(-1.5) }}>
                <div className="flex items-center justify-between gap-3">
                  <span className="nc-mono text-[10px] font-medium uppercase text-black/50 md:text-[11px]">{w.issue} <span dir="ltr">#{pad2(Number(study.num))}</span></span>
                  <span className="nc-keep nc-mono grid h-9 overflow-hidden rounded-full text-[10px] font-medium uppercase text-white md:text-[11px]">
                    <span data-open="" className="col-start-1 row-start-1 flex items-center gap-2 px-4" style={{ background: ORANGE }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{w.open}</span>
                    <span data-solved="" className="col-start-1 row-start-1 flex items-center gap-2 px-4 opacity-0" style={{ background: PURPLE }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{w.solved}</span>
                  </span>
                </div>
                <p className="nc-mono mt-8 text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{w.problem}</p>
                <p className="nc-tight mt-3 text-[1.25rem] font-medium leading-[1.45] md:text-[1.5rem]">{study.challenge}</p>
                <span data-stamp="" aria-hidden="true" className="nc-keep nc-mono pointer-events-none absolute -bottom-5 end-5 flex h-12 items-center rounded-[12px] border-[3px] px-4 text-[13px] font-semibold uppercase opacity-0 md:end-8 md:h-14 md:text-[15px]" style={{ borderColor: PURPLE, color: PURPLE, background: "color-mix(in srgb, #fff 88%, transparent)", rotate: lean(-9) }}>{w.solved}</span>
              </article>
              {/* The wire: a spark runs along it from the problem to the fix */}
              <span aria-hidden="true" className="relative mx-auto block h-16 w-px lg:mx-0 lg:h-px lg:w-[5vw] lg:shrink-0">
                <span className="absolute inset-0 border-s-2 border-dashed lg:border-s-0 lg:border-t-2" style={{ borderColor: "var(--nc-ring)" }} />
                <span data-spark="" className="absolute -ms-[5px] -mt-[5px] h-[12px] w-[12px] rounded-full max-lg:start-1/2 max-lg:top-[calc(var(--p,0)*100%)] lg:top-0 lg:start-[calc(var(--p,0)*100%)]" style={{ background: ORANGE, boxShadow: `0 0 0 6px color-mix(in srgb, ${ORANGE} 22%, transparent)` }} />
              </span>
              {/* The fix, and what it changed */}
              <div className="relative lg:w-[29vw]">
                <article data-hin="0.1" data-fix="" className="nc-keep relative rounded-[26px] bg-black p-6 text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)] md:p-8" style={{ rotate: lean(1.2) }}>
                  <p className="flex items-center justify-between gap-3">
                    <span className="nc-mono text-[10px] font-medium uppercase text-white/55 md:text-[11px]">{w.fix}</span>
                    <span dir="ltr" className="nc-tight text-[2.4rem] font-medium leading-none opacity-25 md:text-[3rem]">{pad2(Number(study.num))}</span>
                  </p>
                  <p className="nc-tight mt-6 text-[1.25rem] font-medium leading-[1.45] md:text-[1.5rem]">{study.solution}</p>
                </article>
                {study.outcome && (
                  <div data-hin="0.2" data-result="" className="nc-keep relative z-10 -mt-3 me-4 ms-8 rounded-[20px] p-5 text-black shadow-[0_24px_40px_-24px_rgba(0,0,0,.45)] md:ms-12" style={{ background: "#FFB100", rotate: lean(-1.5) }}>
                    <p className="nc-mono text-[10px] font-medium uppercase text-black/60 md:text-[11px]">{w.result}</p>
                    <p className="mt-1.5 text-[14px] font-medium leading-relaxed md:text-[15px]">{study.outcome}</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 04 · At a glance: the project written out as its own project.json, typed in line by line */}
          <section data-panel="" className={`${panel} lg:gap-[4vw]`}>
            <div className="lg:w-[24vw] lg:shrink-0">
              <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">02</span>{w.sheet}</span>
              <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.1rem,3.5vw,3.6rem)] font-medium leading-[1.06]">{w.sheetHead.map((line, i) => <span key={line} className="block" style={i ? { color: PURPLE } : undefined}>{line}</span>)}</h2>
              <p data-hin="0.16" className="mt-5 max-w-[22rem] text-[14px] leading-relaxed text-black/65 md:text-[15px]">{w.sheetNote}</p>
            </div>
            {glance === "a" ? (
            <div data-hin="0.1" className="nc-keep mt-8 overflow-hidden rounded-[24px] bg-[#0d0d0d] text-white shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)] lg:mt-0 lg:w-[40vw] lg:shrink-0" style={{ rotate: lean(1) }}>
              <div dir="ltr" className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: ORANGE }} />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFB100]" />
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: PURPLE }} />
                <span className="nc-mono ms-3 rounded-md bg-white/10 px-2.5 py-1 text-[11px] text-white/80">{study.slug}/project.json</span>
              </div>
              <ol dir="ltr" className="nc-mono overflow-x-auto px-3 py-4 text-[12px] leading-[1.9] [scrollbar-width:none] md:px-5 md:py-5 md:text-[13.5px]">
                {lines.map((line, i) => (
                  <li key={i} data-hin={String(0.03 * i)} className="flex gap-4 whitespace-nowrap">
                    <span className="w-[2.5ch] shrink-0 text-end text-white/25">{i + 1}</span>
                    {line}
                  </li>
                ))}
              </ol>
            </div>
            ) : (
              <Glance look={glance} num={study.num} name={study.title} image={study.image} brand={study.brandColor} facts={[{ label: pp.client, value: study.client }, { label: pp.industry, value: term(study.industry) }, { label: pp.projectType, value: term(study.projectType) }].filter((f) => f.value)} services={study.services} servicesLabel={pp.services} year={study.year} yearLabel={pp.year} lean={lean} />
            )}
          </section>

          {/* 05 · Every feature */}
          <section data-panel="" className={`${panel} lg:gap-[4vw]`}>
            <div className="lg:w-[27vw] lg:shrink-0">
              <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">03</span>{d.keyFeaturesEyebrow ?? pp.featuresTitle}</span>
              <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.1rem,3.5vw,3.6rem)] font-medium leading-[1.03]">{pp.featuresHeading.replace("{count}", String(features.length || study.services.length))}</h2>
            </div>
            <ul className="mt-7 hidden gap-x-[3vw] sm:grid sm:grid-cols-2 lg:mt-0 lg:w-[52vw] lg:shrink-0">
              {(features.length ? features : study.services).map((feature, i) => (
                <li key={feature} data-hin={String(0.04 * i)} className="flex items-baseline gap-4 border-t py-3 text-[14px] font-medium leading-snug md:py-3.5 md:text-[16px]" style={{ borderColor: "var(--nc-hair)" }}>
                  <span dir="ltr" className="nc-mono text-[10px] text-black/40">{pad2(i + 1)}</span>
                  {feature}
                </li>
              ))}
            </ul>
            {/* Phones: every feature as a chip, black, white and outlined in turn, thrown loosely together */}
            <ul className="mt-8 flex flex-wrap gap-2 sm:hidden">
              {(features.length ? features : study.services).map((feature, i) => (
                <li key={feature} data-hin={String(0.03 * i)} className={`flex items-center gap-2.5 rounded-[18px] px-4 py-3 text-[14px] font-medium leading-snug ${["nc-keep bg-black text-white", "bg-white shadow-[0_14px_24px_-16px_rgba(0,0,0,.35)]", "border border-[var(--nc-ring)]"][i % 3]}`} style={{ rotate: lean([-1.5, 1, 0, 1.5, -1, 0.5][i % 6]) }}>
                  <span dir="ltr" className="nc-mono text-[10px] opacity-50">{pad2(i + 1)}</span>
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          {/* 06 · The project file: a folder lying on the page. Open it and the project's pictures slide out; a picture opens large. */}
          {pictures.length > 0 && (
            <section data-panel="" className={`${panel} lg:w-screen`}>
              <div data-hin="" className="relative w-full [--ffl-hint-on:var(--nc-ink)] [--ffl-hint:color-mix(in_srgb,var(--nc-ink)_62%,transparent)] [--folder-h:600px] md:[--folder-h:680px] lg:-my-6 lg:h-[calc(100%+3rem)] lg:[--folder-h:100%]">
                <FrostedFolderLookbook
                  title={study.title}
                  subtitle={study.tagline}
                  line={[study.category ? terms[study.category] ?? study.category : "", study.year].filter(Boolean).join(" · ")}
                  footer={t.projectDetail.galleryFile}
                  wordmark="Shift Up"
                  sheets={media.map((m, i) => ({ image: m.poster, video: m.video ? m.src : undefined, alt: `${study.title} ${i + 1}`, code: pad2(i + 1), title: study.title, detail: study.services[i] }))}
                  openLabel={t.projectDetail.galleryOpen}
                  closeLabel={t.projectDetail.galleryClose}
                  tint={study.brandColor}
                  background="transparent"
                  rtlText={isRTL}
                  height="var(--folder-h)"
                  onSheetClick={setBig}
                />
                <span className={`${eyebrow} pointer-events-none absolute start-0 top-0`}><span dir="ltr" className="text-black/45">04</span>{t.projectDetail.galleryEyebrow}</span>
              </div>
            </section>
          )}

          {/* 07 · How it was built: six steps you climb, the last one the launch */}
          <section data-panel="" className={`${panel} lg:gap-[4vw]`}>
            <div className="lg:w-[25vw] lg:shrink-0">
              <span data-hin="" className={eyebrow}><span dir="ltr" className="text-black/45">05</span>{pp.engineeringTitle}</span>
              <h2 data-hin="0.08" className="nc-tight mt-5 text-[clamp(2.1rem,3.5vw,3.6rem)] font-medium leading-[1.03]">{pp.processTitle}</h2>
              {stack.length > 0 && (
                <div data-hin="0.14" className="mt-7 md:mt-9">
                  <p className="nc-mono text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{w.built}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {stack.map((item) => <li key={item.name} className="flex h-9 items-center gap-2 rounded-full bg-black/[0.06] px-3.5 text-[12px] font-medium"><span dir="ltr">{item.name}</span><span className="nc-mono text-[9px] uppercase text-black/45">{groups[item.group] ?? item.group}</span></li>)}
                  </ul>
                </div>
              )}
            </div>
            <ol className="-mx-5 mt-8 flex snap-x snap-mandatory items-end gap-3 overflow-x-auto scroll-px-5 px-5 pb-3 [scrollbar-width:none] md:-mx-12 md:scroll-px-12 md:px-12 lg:mx-0 lg:mt-0 lg:h-[64vh] lg:shrink-0 lg:snap-none lg:gap-[0.9vw] lg:overflow-visible lg:px-0 lg:pb-0">
              {pp.process.map((step, i) => {
                const last = i === pp.process.length - 1;
                return (
                  <li key={step.label} data-hin={String(0.07 * i)} className={`relative flex w-[68vw] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] p-5 max-lg:h-[var(--mrise)] md:p-6 lg:h-[var(--rise)] lg:w-[15vw] lg:max-w-none lg:rounded-[26px] ${last ? "nc-keep text-black" : "bg-black/[0.06]"}`} style={{ "--rise": `${34 + i * 6}vh`, "--mrise": `${250 + i * 28}px`, ...(last ? { background: ORANGE } : null) } as CSSProperties}>
                    <span dir="ltr" className="nc-keep nc-mono flex h-10 w-10 items-center justify-center rounded-full bg-black text-[11px] font-medium text-white">{pad2(i + 1)}</span>
                    <h3 className="nc-tight mt-4 text-xl font-medium leading-tight md:text-2xl">{step.label}</h3>
                    <p className={`mt-2 text-[13px] leading-relaxed md:text-sm ${last ? "text-black/75" : "text-black/65"}`}>{step.body}</p>
                    <span aria-hidden="true" dir="ltr" className="nc-tight pointer-events-none mt-auto block pt-4 text-[clamp(3.4rem,6vw,6.5rem)] font-medium leading-[0.78] opacity-[0.12]">{pad2(i + 1)}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* 08 · The break before the next project: press and hold to go on */}
          <NextHold next={next} panel={panel} />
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

      {big !== null && <Lightbox images={pictures} index={big} name={study.title} labels={{ close: t.projectDetail.lightboxClose, prev: t.projectDetail.lightboxPrev, next: t.projectDetail.lightboxNext }} onIndex={setBig} onClose={() => setBig(null)} />}
    </div>
  );
}

export default function WorkDetailNew() {
  const { slug } = useParams<{ slug: string }>();
  const study = useCaseStudies().find((item) => item.slug === slug);
  return <Shell key={slug} reach={4} scene="project" accent={study?.brandColor} stat={study ? String(study.services.length) : undefined}><Body slug={slug} /></Shell>;
}
