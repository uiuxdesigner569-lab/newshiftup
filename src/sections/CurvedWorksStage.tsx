import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";
import { ProjectCoverMockup } from "@/components/ProjectCoverMockup";

/**
 * CurvedWorksStage — a dark 3D stage where projects sit on a curved
 * horizontal arc (like panels on the inside of a cylinder). Drag, scroll or
 * arrow keys spin the arc; GSAP smooths every transform and the panel nearest
 * the centre is brought forward and lit.
 */
export function CurvedWorksStage() {
  const projects = useCaseStudies();
  const total = projects.length;

  const stageRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement[]>([]);
  const posRef = useRef(0); // fractional index position
  const targetRef = useRef(0);
  const [active, setActive] = useState(0);

  // Layout constants for the arc
  const STEP_ROT = 26; // degrees of Y rotation per step away from centre
  const DEPTH = 190; // z push-back per step

  useEffect(() => {
    const clamp = (v: number) => Math.max(0, Math.min(total - 1, v));

    const stepPx = () => (panelsRef.current[0]?.offsetWidth || 600) * 1.08;

    const render = () => {
      const pos = posRef.current;
      const step = stepPx();
      panelsRef.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos; // signed distance from centre in steps
        const ad = Math.abs(d);
        gsap.set(el, {
          x: d * step,
          z: -Math.min(ad, 4) * DEPTH,
          rotateY: -d * STEP_ROT,
          opacity: ad > 3.2 ? 0 : 1 - Math.min(ad, 3) * 0.22,
          filter: `brightness(${1 - Math.min(ad, 3) * 0.22})`,
          zIndex: 100 - Math.round(ad * 10),
          pointerEvents: ad < 0.6 ? "auto" : "none",
        });
      });
    };

    // Smooth follow loop
    const tick = () => {
      const next = posRef.current + (targetRef.current - posRef.current) * 0.09;
      if (Math.abs(next - posRef.current) > 0.0002) {
        posRef.current = next;
        render();
      }
      const idx = clamp(Math.round(posRef.current));
      setActive((prev) => (prev === idx ? prev : idx));
    };
    gsap.ticker.add(tick);
    render();

    // Wheel spins the arc; once the arc hits either end the page scrolls on
    const stage = stageRef.current;
    const onWheel = (e: WheelEvent) => {
      const delta = e.deltaY + e.deltaX;
      const atEnd = targetRef.current >= total - 1 - 0.001 && delta > 0;
      const atStart = targetRef.current <= 0.001 && delta < 0;
      if (atEnd || atStart) return; // let the page scroll to the next/prev section
      e.preventDefault();
      targetRef.current = clamp(targetRef.current + delta * 0.0022);
    };
    stage?.addEventListener("wheel", onWheel, { passive: false });

    // Pointer drag
    let dragging = false;
    let startX = 0;
    let base = 0;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      dragging = true;
      moved = false;
      startX = e.clientX;
      base = targetRef.current;
      // custom cursor handles drag affordance
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      targetRef.current = clamp(base - dx / stepPx());
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      // custom cursor handles drag affordance
      targetRef.current = clamp(Math.round(targetRef.current));
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") targetRef.current = clamp(Math.round(targetRef.current) + 1);
      if (e.key === "ArrowLeft") targetRef.current = clamp(Math.round(targetRef.current) - 1);
    };

    const onDragStart = (e: Event) => e.preventDefault();
    stage?.addEventListener("dragstart", onDragStart);
    stage?.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    stage?.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    if (stage) {
      // custom cursor handles drag affordance
      stage.style.touchAction = "pan-y";
    }

    // Intro: panels fly in from the depth
    gsap.from(panelsRef.current.filter(Boolean), {
      y: 80,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.06,
    });

    return () => {
      gsap.ticker.remove(tick);
      stage?.removeEventListener("wheel", onWheel);
      stage?.removeEventListener("dragstart", onDragStart);
      stage?.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      stage?.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [total]);

  const current = projects[active];

  return (
    <section
      className="relative h-screen w-full overflow-hidden bg-[#050505] text-white"
      data-testid="curved-works-stage"
    >
      {/* perspective grid floor */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[45vh]">
        <div
          className="absolute inset-0 origin-bottom"
          style={{
            transform: "perspective(600px) rotateX(72deg)",
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px)",
            backgroundSize: "70px 70px",
            maskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
            WebkitMaskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
          }}
        />
      </div>

      {/* top bar */}
      <div className="absolute inset-x-0 top-28 z-30 flex items-center justify-between px-8 text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 md:px-14">
        <span>Shift_Up / Works</span>
        <span>{String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      </div>

      {/* the arc */}
      <div
        ref={stageRef}
        data-cursor-text="Drag"
        className="absolute inset-0 flex items-center justify-center"
        style={{ perspective: "1400px" }}
      >
        <div className="relative aspect-[16/10] w-[46vw] min-w-[340px] max-h-[64vh]" style={{ transformStyle: "preserve-3d" }}>
          {projects.map((p, i) => (
            <div
              key={p.slug}
              ref={(el) => {
                if (el) panelsRef.current[i] = el;
              }}
              className="absolute inset-0 will-change-transform"
              style={{ transformStyle: "preserve-3d", backfaceVisibility: "hidden" }}
            >
              <Link href={`/case-studies/${p.slug}`} className="group block h-full w-full">
                <div className="relative h-full w-full overflow-hidden bg-black transition-transform duration-[900ms] ease-out group-hover:scale-[1.02]">
                  <ProjectCoverMockup image={p.image} title={p.title} label={p.year} />
                  <span className="absolute bottom-4 left-4 text-[11px] font-semibold tracking-wide text-white/90">
                    {p.tagline}
                  </span>
                </div>
              </Link>

              {/* mirror reflection */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-full h-[55%] overflow-hidden opacity-30"
                style={{
                  transform: "scaleY(-1)",
                  transformOrigin: "top",
                  maskImage: "linear-gradient(to top, transparent 8%, #000 92%)",
                  WebkitMaskImage: "linear-gradient(to top, transparent 8%, #000 92%)",
                }}
              >
                <div className="absolute inset-x-0 bottom-0 h-[182%]">
                  <ProjectCoverMockup image={p.image} title={p.title} label={p.year} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* bottom meta */}
      <div className="absolute inset-x-0 bottom-8 z-30 flex items-end justify-between px-8 text-[10px] font-bold uppercase tracking-[0.3em] text-white/45 md:px-14">
        <span>Featured / Full</span>
        <span className="hidden md:inline">{current?.tagline}</span>
        <span>Drag · Scroll</span>
      </div>
    </section>
  );
}
