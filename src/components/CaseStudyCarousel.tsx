import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, MoveHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

import type { CaseStudy } from "@/data/caseStudies";

export type CarouselProject = CaseStudy;

interface CaseStudyCarouselProps {
  projects: CarouselProject[];
}

const wrap = (value: number, length: number) => (value % length + length) % length;

const relativeIndex = (index: number, active: number, length: number) => {
  let distance = index - active;
  if (distance > length / 2) distance -= length;
  if (distance < -length / 2) distance += length;
  return distance;
};

const ProjectCard = memo(function ProjectCard({
  project,
  distance,
  onSelect,
}: {
  project: CarouselProject;
  distance: number;
  onSelect: () => void;
}) {
  const abs = Math.abs(distance);
  const isActive = distance === 0;
  const visible = abs <= 3;
  const x = distance * (isActive ? 0 : 245) + (distance > 0 ? 70 : distance < 0 ? -70 : 0);
  const z = isActive ? 180 : -140 - abs * 145;
  const rotate = distance === 0 ? 0 : distance > 0 ? -30 - abs * 4 : 30 + abs * 4;
  const y = abs === 2 ? 28 : abs === 3 ? 62 : 0;

  return (
    <button
      type="button"
      className="case-card group absolute left-1/2 top-1/2 overflow-visible text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      style={{
        opacity: visible ? (isActive ? 1 : Math.max(0.2, 0.68 - abs * 0.16)) : 0,
        pointerEvents: visible ? "auto" : "none",
        zIndex: 20 - abs,
        transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotate}deg) scale(${isActive ? 1 : 0.92 - abs * 0.04})`,
      }}
      onClick={onSelect}
      aria-label={`${isActive ? "Current project" : "Show project"}: ${project.title}`}
      data-cursor="view"
      data-cursor-text={project.title}
    >
      <span className="case-card-frame relative block h-full w-full overflow-hidden rounded-md border border-foreground/10 bg-card">
        <img
          src={project.image}
          alt=""
          width="680"
          height="900"
          loading={isActive ? "eager" : "lazy"}
          className="h-full w-full scale-105 object-cover blur-sm transition-[transform,filter] duration-700 group-hover:scale-[1.08] group-hover:blur-none"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 block p-6 md:p-8">
          <span className="mb-2 block text-[10px] font-semibold uppercase text-accent">{project.tagline}</span>
          <span className="block font-display text-2xl font-semibold text-foreground md:text-3xl">{project.title}</span>
        </span>
      </span>
      <span className="case-reflection absolute left-0 top-[calc(100%+12px)] block h-1/3 w-full overflow-hidden rounded-md opacity-20" aria-hidden="true">
        <img src={project.image} alt="" className="h-[300%] w-full origin-top -scale-y-100 object-cover object-bottom" />
      </span>
    </button>
  );
});

export function CaseStudyCarousel({ projects }: CaseStudyCarouselProps) {
  const [active, setActive] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const lastWheel = useRef(0);
  const project = projects[active];

  const goTo = useCallback((index: number) => setActive(wrap(index, projects.length)), [projects.length]);
  const previous = useCallback(() => goTo(active - 1), [active, goTo]);
  const next = useCallback(() => goTo(active + 1), [active, goTo]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") previous();
      if (event.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, previous]);

  const rendered = useMemo(
    () => projects.map((item, index) => ({ item, index, distance: relativeIndex(index, active, projects.length) })),
    [active, projects],
  );

  if (!project) return null;

  return (
    <div className="grid min-h-[720px] grid-cols-1 items-center gap-8 xl:grid-cols-[minmax(260px,0.7fr)_minmax(680px,1.8fr)]">
      <div className="relative z-30 order-2 max-w-lg px-6 lg:px-20 pb-8 md:px-12 xl:order-1 xl:pb-0">
        <div className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase text-muted-foreground">
          <span className="h-px w-8 bg-muted-foreground/60" />
          Project {project.num} / {String(projects.length).padStart(2, "0")}
        </div>
        <p className="mb-3 text-xs font-semibold uppercase text-accent">{project.tagline}</p>
        <h2 className="mb-6 font-display text-4xl font-semibold leading-[0.95] text-foreground md:text-6xl">{project.title}</h2>
        <p className="mb-6 max-w-md text-sm leading-7 text-muted-foreground md:text-base">{project.built}</p>
        <div className="mb-8 flex flex-wrap gap-2">
          {project.services.map((service) => (
            <span key={service} className="rounded-sm border border-foreground/10 bg-card/80 px-3 py-1.5 text-[10px] font-semibold uppercase text-foreground/60">
              {service}
            </span>
          ))}
        </div>
        <Button asChild variant="outline" className="border-foreground/20 px-0 text-foreground hover:text-accent">
          <Link href={`/case-studies/${project.slug}`} className="group inline-flex items-center gap-3">
            View project <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </div>

      <div
        ref={stageRef}
        className="case-stage relative order-1 h-[520px] touch-pan-y overflow-hidden md:h-[650px] xl:order-2 xl:overflow-visible"
        onWheel={(event) => {
          const now = performance.now();
          if (Math.abs(event.deltaY) < 16 || now - lastWheel.current < 420) return;
          lastWheel.current = now;
          event.deltaY > 0 ? next() : previous();
        }}
        onPointerDown={(event) => {
          dragStart.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (dragStart.current === null) return;
          const distance = event.clientX - dragStart.current;
          if (Math.abs(distance) > 42) distance < 0 ? next() : previous();
          dragStart.current = null;
        }}
        aria-label="Case study carousel"
      >
        <div className="absolute inset-0 [perspective:1900px] [transform-style:preserve-3d]">
          {rendered.map(({ item, index, distance }) => (
            <ProjectCard key={item.num} project={item} distance={distance} onSelect={() => goTo(index)} />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-[10%] bottom-4 h-px bg-foreground/10" />
      </div>

      <div className="order-3 col-span-full flex items-center justify-between border-t border-foreground/10 px-6 lg:px-20 pt-6 md:px-12">
        <div className="flex items-center gap-4">
          <div className="flex gap-1" aria-hidden="true">
            {projects.map((item, index) => (
              <span key={item.num} className={`h-0.5 transition-all duration-500 ${index === active ? "w-9 bg-accent" : "w-3 bg-foreground/15"}`} />
            ))}
          </div>
          <span className="hidden items-center gap-2 text-[10px] uppercase text-muted-foreground md:flex"><MoveHorizontal size={14} /> Drag or scroll</span>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="icon" onClick={previous} aria-label="Previous project" className="border-foreground/10 text-foreground"><ArrowLeft /></Button>
          <Button type="button" variant="ghost" size="icon" onClick={next} aria-label="Next project" className="border-foreground/10 text-foreground"><ArrowRight /></Button>
        </div>
      </div>
    </div>
  );
}