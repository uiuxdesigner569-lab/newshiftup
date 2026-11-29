/**
 * SelectedWorkSection — "Selected Work" circular 3D gallery.
 *
 * Shows five curated case studies on a rotating ring (CircularGallery).
 * The ring turns with page scroll and drifts slowly when idle; the
 * section header and stage reveal with GSAP on scroll.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { ArrowDiagonal } from "@/components/DirectionalIcon";
import { Button } from "@/components/ui/button";
import { CircularGallery, type GalleryItem } from "@/components/ui/circular-gallery";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";

const SELECTED_COUNT = 5;

export function SelectedWorkSection() {
  const { t } = useI18n();
  const projects = useCaseStudies().slice(0, SELECTED_COUNT);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [radius, setRadius] = useState(600);

  // Responsive ring radius — smaller viewports pull the cards toward center.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => setRadius(Math.max(240, Math.min(600, stage.clientWidth * 0.42)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const items = useMemo<GalleryItem[]>(
    () =>
      projects.map((p) => ({
        common: p.title,
        binomial: p.tagline,
        photo: {
          url: p.image,
          text: p.title,
          by: `${p.services[0] ?? ""} · ${p.year}`,
        },
        href: `/case-studies/${p.slug}`,
      })),
    [projects],
  );

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".sw-reveal",
        { y: 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.12,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 78%" },
        },
      );
      gsap.fromTo(
        stageRef.current,
        { opacity: 0, scale: 0.92, y: 90 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.5,
          ease: "power3.out",
          scrollTrigger: { trigger: stageRef.current, start: "top 88%" },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="selected-work"
      className="relative overflow-hidden bg-[#050505] py-24 md:py-32"
    >
      {/* Ambient brand glows */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/4 top-1/3 h-96 w-96 animate-pulse rounded-full bg-[#713DAD] opacity-10 blur-[140px]"
          style={{ animationDuration: "5s" }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 h-96 w-96 animate-pulse rounded-full bg-[#FF6B35] opacity-10 blur-[140px]"
          style={{ animationDuration: "7s" }}
        />
      </div>

      {/* Header */}
      <div className="container relative z-10 mx-auto max-w-5xl px-6 lg:px-20 text-center">
        <div className="sw-reveal mb-8 inline-flex items-center gap-3 rounded-full border border-[#713DAD]/40 bg-[#713DAD]/10 px-5 py-2 backdrop-blur-sm">
          <div className="h-2 w-2 animate-pulse rounded-full bg-[#713DAD]" />
          <span className="text-sm font-bold uppercase tracking-widest text-[#713DAD]">
            {t.selectedWork.eyebrow}
          </span>
        </div>
        <h2
          className="sw-reveal ar-display-clamp-lg mb-6 font-black uppercase leading-[0.9] tracking-tighter"
          style={{ fontSize: "clamp(2.75rem, 8vw, 7rem)" }}
        >
          {t.selectedWork.heading}{" "}
          <span className="text-gradient">{t.selectedWork.headingAccent}</span>
        </h2>
        <p className="sw-reveal mx-auto max-w-2xl text-lg font-light leading-relaxed text-white/60">
          {t.selectedWork.description}
        </p>
      </div>

      {/* 3D ring */}
      <div
        ref={stageRef}
        className="relative z-10 mx-auto mt-6 h-[70vh] min-h-[540px] w-full max-w-7xl"
      >
        <CircularGallery
          items={items}
          radius={radius}
          autoRotateSpeed={0.05}
          renderLink={(item, children) =>
            item.href ? (
              <Link href={item.href} data-cursor-text={item.common} className="block">
                {children}
              </Link>
            ) : (
              children
            )
          }
        />
      </div>

      {/* CTA */}
      <div className="sw-reveal relative z-10 mt-4 text-center">
        <Button asChild className="px-6 text-sm font-bold">
          <Link href="/case-studies" className="group inline-flex items-center gap-3">
            {t.selectedWork.viewAll} <ArrowDiagonal />
          </Link>
        </Button>
      </div>
    </section>
  );
}
