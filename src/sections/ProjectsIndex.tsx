import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";

/**
 * Kinetic typographic index of every case study.
 * GSAP ScrollTrigger staggers the rows in; hover reveals a floating preview
 * image that follows the pointer.
 */
export function ProjectsIndex() {
  const { t } = useI18n();
  const projects = useCaseStudies();
  const rootRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.from(".pi-head > *", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".pi-head", start: "top 85%" },
      });

      gsap.utils.toArray<HTMLElement>(".pi-row").forEach((row, i) => {
        gsap.from(row, {
          y: 60,
          opacity: 0,
          skewY: i % 2 === 0 ? 2 : -2,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 92%" },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [projects.length]);

  // Pointer-following hover preview
  useEffect(() => {
    const root = rootRef.current;
    const preview = previewRef.current;
    if (!root || !preview) return;

    const xTo = gsap.quickTo(preview, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(preview, "y", { duration: 0.5, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      xTo(e.clientX - rect.left - 140);
      yTo(e.clientY - rect.top - 100);
    };

    root.addEventListener("pointermove", onMove);
    return () => root.removeEventListener("pointermove", onMove);
  }, []);

  const showPreview = (src: string) => {
    const img = previewImgRef.current;
    if (img) img.src = src;
    gsap.to(previewRef.current, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power3.out" });
  };

  const hidePreview = () => {
    gsap.to(previewRef.current, { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: "power2.out" });
  };

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-background px-6 lg:px-20 py-28 text-foreground md:px-12 md:py-40"
    >
      {/* Header */}
      <div className="pi-head mx-auto mb-20 flex max-w-7xl flex-col justify-between gap-8 border-b border-border pb-12 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="mb-6 text-[10px] font-black uppercase tracking-[0.5em] text-primary md:text-xs">
            {t.caseStudies.selectedProjects}
          </p>
          <h2 className="font-display text-5xl font-black uppercase leading-[0.85] tracking-tighter md:text-8xl">
            {t.caseStudies.heroTitleTop}
            <br />
            {t.caseStudies.heroTitleBottom}
          </h2>
        </div>
        <p className="max-w-xs text-start text-sm leading-relaxed text-foreground/40 md:text-end">
          {t.caseStudies.heroP2}
        </p>
      </div>

      {/* Floating hover preview */}
      <div
        ref={previewRef}
        className="pointer-events-none absolute left-0 top-0 z-20 hidden h-[200px] w-[280px] overflow-hidden opacity-0 md:block"
      >
        <img ref={previewImgRef} alt="" className="h-full w-full object-cover" />
      </div>

      {/* Index */}
      <div className="mx-auto flex max-w-7xl flex-col">
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/case-studies/${p.slug}`}
            data-cursor-text={p.title}
            onMouseEnter={() => showPreview(p.image)}
            onMouseLeave={hidePreview}
            className="pi-row group relative flex flex-col items-start border-b border-border/60 py-10 transition-colors duration-500 hover:border-accent/40 md:flex-row md:items-center md:py-12"
          >
            <div className="z-10 flex flex-1 items-center gap-6 md:gap-16">
              <span dir="ltr" className="font-mono text-sm font-bold text-primary tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-3xl font-black uppercase tracking-tighter transition-all duration-500 group-hover:ps-4 group-hover:italic md:text-6xl">
                  {p.title}
                </h3>
                <div className="mt-3 h-0 overflow-hidden transition-all duration-500 group-hover:h-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent">
                    {p.tagline}
                  </p>
                </div>
              </div>
            </div>

            <div className="z-10 mt-4 flex flex-col text-start md:mt-0 md:text-end">
              <span className="text-xs font-bold uppercase tracking-widest text-foreground/30 transition-colors group-hover:text-foreground">
                {p.services[0]}
              </span>
              <span dir="ltr" className="mt-1 text-[10px] text-foreground/20">
                {p.year}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer flourish */}
      <div className="mt-24 flex flex-col items-center gap-10">
        <div className="h-24 w-px bg-gradient-to-b from-primary to-transparent" />
        <div dir="ltr" className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/40 tabular-nums">
          {String(projects.length).padStart(2, "0")} {t.caseStudies.selectedProjects}
        </div>
      </div>
    </section>
  );
}
