import * as React from "react";

export interface LoopSliderItem {
  title: string;
  image: string;
  category: string;
  year: string;
  description: string;
  href?: string;
}

const CONFIG = {
  LERP_FACTOR: 0.075,
  BUFFER_SIZE: 4,
  SNAP_DURATION: 500,
  MINIMAP_HEIGHT: 250,
};

const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;

const wrap = (index: number, length: number) => ((index % length) + length) % length;

export function ArgentLoopInfiniteSlider({
  items,
  onActiveChange,
  renderLink,
  loop = true,
}: {
  items: LoopSliderItem[];
  onActiveChange?: (index: number) => void;
  renderLink?: (item: LoopSliderItem, children: React.ReactNode) => React.ReactNode;
  /** When false the stage stops at the first/last project instead of wrapping. */
  loop?: boolean;
}) {
  const [range, setRange] = React.useState({ min: -CONFIG.BUFFER_SIZE, max: CONFIG.BUFFER_SIZE });
  const containerRef = React.useRef<HTMLDivElement>(null);
  const projectsRef = React.useRef(new Map<number, HTMLDivElement>());
  const minimapRef = React.useRef(new Map<number, HTMLDivElement>());
  const infoRef = React.useRef(new Map<number, HTMLDivElement>());
  const activeRef = React.useRef(0);

  const state = React.useRef({
    currentY: 0,
    targetY: 0,
    isDragging: false,
    isSnapping: false,
    snapStart: { time: 0, y: 0, target: 0 },
    lastScrollTime: 0,
    dragStart: { y: 0, scrollY: 0 },
    projectHeight: 600,
  });

  React.useEffect(() => {
    const s = state.current;
    let frame = 0;
    const maxIndex = items.length - 1;
    const clamp = (y: number) =>
      loop ? y : Math.min(0, Math.max(-maxIndex * s.projectHeight, y));

    const measure = () => {
      const el = containerRef.current;
      if (el) s.projectHeight = el.clientHeight || 600;
    };
    measure();
    window.addEventListener("resize", measure);

    const parallax = (el: HTMLElement, scroll: number, index: number, height: number) => {
      const img = el.querySelector("img");
      if (!img) return;
      const current = parseFloat(img.dataset["parallax"] ?? "0");
      const target = (-scroll - index * height) * 0.2;
      const next = lerp(current, target, 0.1);
      img.dataset["parallax"] = String(next);
      img.style.transform = `translateY(${next}px) scale(1.35)`;
    };

    const snapToProject = () => {
      let current = Math.round(-s.targetY / s.projectHeight);
      if (!loop) current = Math.min(maxIndex, Math.max(0, current));
      s.isSnapping = true;
      s.snapStart = { time: Date.now(), y: s.targetY, target: -current * s.projectHeight };
    };

    const animate = () => {
      const now = Date.now();

      if (!s.isSnapping && !s.isDragging && now - s.lastScrollTime > 120) {
        const snapPoint = -Math.round(-s.targetY / s.projectHeight) * s.projectHeight;
        if (Math.abs(s.targetY - snapPoint) > 1) snapToProject();
      }

      if (s.isSnapping) {
        const progress = Math.min((now - s.snapStart.time) / CONFIG.SNAP_DURATION, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        s.targetY = s.snapStart.y + (s.snapStart.target - s.snapStart.y) * eased;
        if (progress >= 1) s.isSnapping = false;
      } else {
        s.targetY = clamp(s.targetY);
      }

      s.currentY += (s.targetY - s.currentY) * CONFIG.LERP_FACTOR;

      const minimapY = (s.currentY * CONFIG.MINIMAP_HEIGHT) / s.projectHeight;

      projectsRef.current.forEach((el, index) => {
        el.style.transform = `translateY(${index * s.projectHeight + s.currentY}px)`;
        parallax(el, s.currentY, index, s.projectHeight);
      });
      minimapRef.current.forEach((el, index) => {
        el.style.transform = `translateY(${index * CONFIG.MINIMAP_HEIGHT + minimapY}px)`;
        parallax(el, minimapY, index, CONFIG.MINIMAP_HEIGHT);
      });
      infoRef.current.forEach((el, index) => {
        el.style.transform = `translateY(${index * CONFIG.MINIMAP_HEIGHT + minimapY}px)`;
      });

      let currentIndex = Math.round(-s.targetY / s.projectHeight);
      if (!loop) currentIndex = Math.min(maxIndex, Math.max(0, currentIndex));
      if (currentIndex !== activeRef.current) {
        activeRef.current = currentIndex;
        onActiveChange?.(wrap(currentIndex, items.length));
        setRange({ min: currentIndex - CONFIG.BUFFER_SIZE, max: currentIndex + CONFIG.BUFFER_SIZE });
      }

      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);

    const el = containerRef.current;
    const onWheel = (e: WheelEvent) => {
      const atFirst = s.targetY >= -1;
      const atLast = s.targetY <= -maxIndex * s.projectHeight + 1;
      const leavingStage = !loop && ((atFirst && e.deltaY < 0) || (atLast && e.deltaY > 0));
      if (leavingStage) return;

      e.preventDefault();
      s.isSnapping = false;
      s.lastScrollTime = Date.now();
      s.targetY = clamp(s.targetY - e.deltaY * 0.75);
    };
    const onDown = (e: PointerEvent) => {
      s.isDragging = true;
      s.isSnapping = false;
      s.dragStart = { y: e.clientY, scrollY: s.targetY };
    };
    const onMove = (e: PointerEvent) => {
      if (!s.isDragging) return;
      s.lastScrollTime = Date.now();
      s.targetY = clamp(s.dragStart.scrollY + (e.clientY - s.dragStart.y) * 1.4);
    };
    const onUp = () => { s.isDragging = false; };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      s.lastScrollTime = Date.now();
      s.targetY = clamp(s.targetY + (e.key === "ArrowDown" ? -1 : 1) * s.projectHeight);
    };

    el?.addEventListener("wheel", onWheel, { passive: false });
    el?.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      el?.removeEventListener("wheel", onWheel);
      el?.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, [items.length, onActiveChange, loop]);

  const indices = React.useMemo(() => {
    const out: number[] = [];
    if (!loop) {
      for (let i = 0; i < items.length; i++) out.push(i);
      return out;
    }
    for (let i = range.min; i <= range.max; i++) out.push(i);
    return out;
  }, [range, loop, items.length]);

  if (items.length === 0) return null;

  return (
    <div className="relative h-[100svh] w-full overflow-hidden">
      {/* main stage */}
      <div
        ref={containerRef}
        className="relative h-full cursor-grab touch-pan-y overflow-hidden active:cursor-grabbing"
      >
        {indices.map((index) => {
          const item = items[wrap(index, items.length)]!;
          const card = (
            <div className="relative h-full w-full overflow-hidden">
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full scale-125 object-cover brightness-[0.8] saturate-[1.2] will-change-transform"
                draggable={false}
              />
              <div className="absolute inset-0 bg-black/20" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 md:p-12">
                <div className="grid w-full max-w-[1000px] grid-cols-3 items-stretch gap-6 rounded-2xl border border-white/10 bg-black/60 p-5 text-white shadow-2xl backdrop-blur-xl md:p-8">
                  <div className="flex h-full flex-col justify-between py-2 text-[10px] font-semibold uppercase tracking-[0.25em] md:text-xs">
                    <span dir="ltr" className="tabular-nums">
                      {String(wrap(index, items.length) + 1).padStart(2, "0")}
                    </span>
                    <span className="max-w-[10ch] leading-relaxed">{item.category}</span>
                    <span className="max-w-[12ch] leading-relaxed text-white/60">{item.description}</span>
                  </div>
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-xl">
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover" draggable={false} />
                  </div>
                  <div className="flex h-full flex-col justify-between py-2 text-end text-[10px] font-semibold uppercase tracking-[0.25em] md:text-xs">
                    <span className="max-w-[12ch] leading-relaxed">{item.title}</span>
                    <span dir="ltr" className="tabular-nums">{item.year}</span>
                    <span />
                  </div>
                </div>
              </div>
            </div>
          );
          return (
            <div
              key={index}
              ref={(node) => {
                if (node) projectsRef.current.set(index, node);
                else projectsRef.current.delete(index);
              }}
              className="absolute inset-0 will-change-transform"
            >
              {renderLink ? renderLink(item, card) : card}
            </div>
          );
        })}
      </div>
    </div>
  );
}
