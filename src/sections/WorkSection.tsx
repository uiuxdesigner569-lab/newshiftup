/**
 * WorkSection — Cinematic pinned scroll showcase.
 * Each project occupies a full-screen "panel".
 * Scrolling through the outer section drives a GSAP timeline
 * that slides panels in from below and compresses the previous
 * one upward, like a stack of premium cards being dealt.
 *
 * Layout:  outer <section> (height = n × 100vh for scroll space)
 *           └─ sticky <div> (height = 100vh, overflow-hidden)
 *                └─ absolute panels (one per project)
 */
import { useRef, useEffect, useCallback, forwardRef, type MutableRefObject } from "react";
import { gsap } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";
import { Link } from "@/lib/router-compat";
import { ArrowForward, ArrowDiagonal } from "@/components/DirectionalIcon";
import { ScrollTrigger } from "@/lib/gsap";
import { SPHERE_PROJECT_STYLES, useProjects } from "@/pages/Projects";
import { useI18n } from "@/i18n";

// Prevent HMR from crashing GSAP ScrollTrigger instances
if (import.meta.hot) (import.meta.hot as unknown as { decline: () => void }).decline();

const CASE_STUDY_SLUGS: Record<string, string> = {
  "sherbini-academy": "sherbinis-academy",
};

const caseStudyHref = (projectId: string) =>
  `/case-studies/${CASE_STUDY_SLUGS[projectId] ?? projectId}`;

export const WorkSection = forwardRef<HTMLElement, Record<string, never>>(
  function WorkSection(props, ref) {
    const { t } = useI18n();
    const projects = useProjects();
    const outerRef = useRef<HTMLElement | null>(null);
    const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
    const imgBgRefs = useRef<(HTMLImageElement | null)[]>([]);
    const counterRef = useRef<HTMLSpanElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const dotRefs = useRef<(HTMLDivElement | null)[]>([]);

    const setOuterRef = useCallback(
      (node: HTMLElement | null) => {
        outerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as MutableRefObject<HTMLElement | null>).current = node;
      },
      [ref],
    );

    const n = SPHERE_PROJECT_STYLES.length;

    useEffect(() => {
      const outer = outerRef.current;
      if (!outer) return;

      const ctx = gsap.context(() => {
        const panels = panelRefs.current;

        // ── Initial state ─────────────────────────────────────────────────
        // Panel 0 is visible; all others start 100vh below
        panels.forEach((p, i) => {
          if (!p) return;
          gsap.set(
            p,
            i === 0
              ? { yPercent: 0, scale: 1, autoAlpha: 1, zIndex: i + 1 }
              : { yPercent: 100, scale: 1, autoAlpha: 1, zIndex: i + 1 },
          );
        });

        // ── Scroll-driven timeline ────────────────────────────────────────
        // Each project owns 1 unit of the timeline: it rests for a while, then
        // the next one slides over it (later panels sit above earlier ones, so
        // two projects never show through each other).
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        const REST = 0.2;
        const MOVE = 1 - REST * 2;

        for (let i = 0; i < n - 1; i++) {
          const curr = panels[i];
          const next = panels[i + 1];
          if (!curr || !next) continue;

          // Incoming panel slides up from below
          tl.fromTo(
            next,
            { yPercent: 100, scale: 1.02, autoAlpha: 1 },
            { yPercent: 0, scale: 1, autoAlpha: 1, duration: MOVE },
            i + REST,
          );

          // The panel two steps back is fully covered by now; hide it so it
          // cannot show through the one that is about to dim.
          const prev = i > 0 ? panels[i - 1] : null;
          if (prev) tl.set(prev, { autoAlpha: 0 }, i + REST);

          // Outgoing panel shrinks and dims behind the incoming one
          tl.to(curr, { yPercent: -8, scale: 0.92, autoAlpha: 0.25, duration: MOVE }, i + REST);

          // Parallax on the incoming background image
          const bgImg = imgBgRefs.current[i + 1];
          if (bgImg) {
            tl.fromTo(bgImg, { yPercent: 18 }, { yPercent: 0, duration: MOVE }, i + REST);
          }
        }
        // Keep the timeline exactly n-1 units long so progress maps to projects.
        tl.to({}, { duration: REST }, n - 1 - REST);

        // ── Bind timeline to scroll ───────────────────────────────────────
        ScrollTrigger.create({
          trigger: outer,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          animation: tl,
          onUpdate(self) {
            // Update counter
            const rawIdx = self.progress * (n - 1);
            const idx = Math.min(n - 1, Math.max(0, Math.round(rawIdx)));
            if (counterRef.current) {
              counterRef.current.textContent = String(idx + 1).padStart(2, "0");
            }
            // Progress bar
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
            // Dots — highlight active
            dotRefs.current.forEach((dot, di) => {
              if (!dot) return;
              const active = di === idx;
              dot.style.background = active
                ? SPHERE_PROJECT_STYLES[di].color
                : "rgba(255,255,255,0.15)";
              dot.style.height = active ? "32px" : "8px";
              dot.style.borderRadius = "4px";
            });
          },
        });

        // ── Section entrance fade ─────────────────────────────────────────
        gsap.fromTo(
          ".work-hud",
          { opacity: 0, y: -20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: outer, start: "top 90%", end: "top 60%", scrub: true },
          },
        );
      }, outer);

      return () => ctx.revert();
    }, [n]);

    return (
      <>
        {/* Section heading lives outside the pinned frame so sticky math stays intact */}
        <div className="bg-[#050505] pt-24 pb-14 md:pt-32 md:pb-20">
          <div className="container mx-auto px-6 md:px-12 lg:px-20">
            <SectionHeading
              eyebrow={t.headings.work.eyebrow}
              lead={t.headings.work.lead}
              accent={t.headings.work.accent}
            />
          </div>
        </div>

        <section
          ref={setOuterRef}
          id="work"
          className="bg-[#050505]"
          style={{ height: `${n * 100}vh` }}
        >
          {/* ── Sticky display frame ──────────────────────────────────────── */}
          <div className="sticky top-0 overflow-hidden bg-[#050505]" style={{ height: "100vh" }}>
            {/* ── Project panels ──────────────────────────────────────────── */}
            {projects.map((project, i) => (
              <div
                key={project.id}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                className="absolute inset-0 overflow-hidden bg-[#050505]"
              >
                {/* Full-bleed background — heavily darkened + desaturated */}
                <img
                  ref={(el) => {
                    imgBgRefs.current[i] = el;
                  }}
                  src={project.image}
                  alt=""
                  aria-hidden
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    filter: "brightness(0.18) saturate(0.35)",
                    transformOrigin: "center center",
                    willChange: "transform",
                  }}
                />

                {/* Directional color gradient */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `
                  linear-gradient(125deg, #050505 40%, ${project.color}14 100%),
                  linear-gradient(0deg,   rgba(5,5,5,0.55) 0%, transparent 60%)
                `,
                  }}
                />

                {/* ── Panel content: left info + right image ─────────────── */}
                <div className="relative z-10 h-full flex items-center pt-24 pb-12 md:py-0">
                  <div className="container mx-auto px-6 lg:px-20 md:px-12">
                    <div className="grid md:grid-cols-[42fr_58fr] gap-10 xl:gap-20 items-center">
                      {/* ── LEFT: info ────────────────────────────────────── */}
                      <div>
                        {/* Phones get the cover above the text; larger screens show it beside */}
                        <Link
                          href={caseStudyHref(project.id)}
                          aria-hidden
                          tabIndex={-1}
                          className="mb-6 block h-[24svh] max-h-[210px] overflow-hidden rounded-2xl border border-white/10 md:hidden"
                        >
                          <img
                            src={project.image}
                            alt=""
                            loading={i === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </Link>

                        {/* Number + category */}
                        <div className="flex items-center gap-3 mb-4 md:mb-10">
                          <span className="text-xs font-mono text-white/45 md:text-white/18 tracking-[0.2em]">
                            {project.num}
                          </span>
                          <span className="w-8 h-px bg-white/12" />
                          <span
                            className="text-[10px] font-bold tracking-[0.35em] uppercase"
                            style={{ color: project.color }}
                          >
                            {project.category}
                          </span>
                        </div>

                        {/* Title */}
                        <h2
                          className="font-black tracking-tighter leading-[0.95] md:leading-[0.84] mb-3 md:mb-7"
                          style={{ fontSize: "clamp(2.25rem, 6.5vw, 6.5rem)" }}
                        >
                          {project.name}
                        </h2>

                        {/* Tagline */}
                        <p className="text-white/70 md:text-white/48 text-base md:text-lg leading-relaxed font-light mb-5 md:mb-10 max-w-xs xl:max-w-sm">
                          {project.tagline}
                        </p>

                        {/* Tags */}
                        <div className="hidden md:flex flex-wrap gap-2 mb-12">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/28 font-medium tracking-wide"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        {/* CTA */}
                        <Link
                          href={caseStudyHref(project.id)}
                          className="group inline-flex items-center gap-4"
                        >
                          <span
                            className="inline-flex items-center justify-center w-11 h-11 md:w-14 md:h-14 rounded-full border-2 transition-all duration-400 group-hover:scale-110 group-hover:shadow-xl flex-shrink-0"
                            style={{
                              borderColor: `${project.color}55`,
                              background: `${project.color}10`,
                              boxShadow: `0 0 0 0 ${project.color}00`,
                            }}
                          >
                            <ArrowForward size={18} style={{ color: project.color }} />
                          </span>
                          <span
                            className="text-sm font-bold tracking-wide group-hover:opacity-70 transition-opacity"
                            style={{ color: project.color }}
                          >
                            {t.work.viewCaseStudy}
                          </span>
                        </Link>
                      </div>

                      {/* ── RIGHT: project mockup ─────────────────────────── */}
                      <div className="hidden md:block">
                        <Link
                          href={caseStudyHref(project.id)}
                          className="block group relative rounded-2xl overflow-hidden"
                          style={{
                            aspectRatio: "16/11",
                            boxShadow: `0 60px 130px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.055), 0 0 90px ${project.color}16`,
                          }}
                        >
                          <img
                            src={project.image}
                            alt={project.name}
                            data-cursor-text={project.name}
                            loading={i === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />

                          {/* Bottom gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

                          {/* Hover colour wash */}
                          <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background: `linear-gradient(135deg, ${project.color}18, transparent)`,
                            }}
                          />

                          {/* Hover bottom bar */}
                          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                            <div className="bg-black/80 backdrop-blur-md border-t border-white/10 px-6 lg:px-20 py-4 flex items-center justify-between">
                              <span className="font-bold text-sm">{project.name}</span>
                              <ArrowDiagonal size={16} className="text-white/50" />
                            </div>
                          </div>

                          {/* Top-right corner accent */}
                          <div
                            className="absolute top-4 end-4 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase backdrop-blur-sm border"
                            style={{
                              borderColor: `${project.color}40`,
                              color: project.color,
                              background: `${project.color}14`,
                            }}
                          >
                            {project.year}
                          </div>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ghost project index — watermark behind everything */}
                <div
                  className="absolute bottom-0 end-0 select-none pointer-events-none font-black leading-none"
                  style={{
                    fontSize: "30vw",
                    color: "rgba(255,255,255,0.016)",
                    fontFamily: "monospace",
                    lineHeight: 0.82,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
              </div>
            ))}

            {/* ── HUD: top bar ──────────────────────────────────────────────── */}
            <div className="work-hud absolute top-0 left-0 right-0 z-50 flex items-start justify-between px-6 lg:px-20 md:px-12 pt-8 pointer-events-none max-md:hidden">
              <div className="pointer-events-auto">
                <p className="text-[9px] font-bold tracking-[0.45em] uppercase text-white/18 mb-0.5">
                  {t.work.eyebrow}
                </p>
                <h2 className="text-xl font-black tracking-tighter">{t.work.heading}</h2>
              </div>

              <div dir="ltr" className="pointer-events-auto flex items-baseline gap-1.5">
                <span
                  ref={counterRef}
                  className="text-3xl font-black tabular-nums font-mono transition-all duration-300"
                >
                  01
                </span>
                <span className="text-white/20 text-base font-light">
                  / {String(n).padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* ── Right edge: navigation dots ──────────────────────────────── */}
            <div className="absolute end-2 md:end-5 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
              {SPHERE_PROJECT_STYLES.map((p, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  className="w-1 rounded-full transition-all duration-400"
                  style={{
                    height: i === 0 ? "32px" : "8px",
                    background: i === 0 ? p.color : "rgba(255,255,255,0.15)",
                    borderRadius: "4px",
                  }}
                />
              ))}
            </div>

            {/* ── Bottom: progress bar ─────────────────────────────────────── */}
            <div className="absolute bottom-0 left-0 right-0 z-50 h-[1.5px] bg-white/[0.05]">
              <div
                ref={progressRef}
                className="h-full origin-left rtl:origin-right"
                style={{
                  background: "linear-gradient(90deg, #713DAD, #713DAD)",
                  transform: "scaleX(0)",
                }}
              />
            </div>

            {/* View all link — bottom right */}
            <div className="absolute bottom-5 end-6 md:end-12 z-50">
              <Link
                href="/case-studies"
                className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.32em] uppercase text-white/55 md:text-white/22 hover:text-white/55 transition-colors duration-300"
              >
                {t.work.allProjects} <ArrowForward size={10} />
              </Link>
            </div>

            {/* Scroll hint — bottom center (only visible initially) */}
            <div className="work-hud absolute bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none">
              <div className="flex flex-col gap-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-px h-1.5 bg-white/[0.12] mx-auto" />
                ))}
              </div>
              <span className="text-[8px] tracking-[0.4em] uppercase text-white/15 font-medium">
                {t.work.scroll}
              </span>
            </div>
          </div>
        </section>
      </>
    );
  },
);
