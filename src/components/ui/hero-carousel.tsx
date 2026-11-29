import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";

export interface HeroCarouselItem {
  id?: string | number;
  title: string;
  image: string;
  credit?: string;
  meta?: string[];
  accent?: string;
  href?: string;
  ctaLabel?: string;
}

export interface HeroCarouselProps {
  items: HeroCarouselItem[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  brand?: React.ReactNode;
  autoplay?: boolean;
  autoplayDelay?: number;
  scrollControlled?: boolean;
  className?: string;
}

const CARD_H = 0.34;
const CARD_AR = 1.02;
const GAP = 0.02;
const STRIP_TOP = 0.64;
const TITLE = 0.067;
const LABEL = 0.0103;
const PAD = 0.017;
const RAIL = 0.2;
const WHEEL_THRESHOLD = 60;
const WHEEL_COOLDOWN = 420;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function HeroCarousel({
  items,
  index: controlled,
  defaultIndex = 0,
  onIndexChange,
  brand,
  autoplay = false,
  autoplayDelay = 4000,
  scrollControlled = false,
  className = "",
}: HeroCarouselProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const [uncontrolled, setUncontrolled] = React.useState(defaultIndex);
  const [dragging, setDragging] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const reduced = useReducedMotion();
  const last = items.length - 1;
  const activeIndex = clamp(controlled ?? uncontrolled, 0, Math.max(0, last));

  const go = React.useCallback(
    (next: number) => {
      const target = clamp(next, 0, Math.max(0, last));
      if (controlled === undefined) setUncontrolled(target);
      if (target !== activeIndex) onIndexChange?.(target);
    },
    [activeIndex, controlled, last, onIndexChange],
  );

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const read = () => setBox({ w: stage.clientWidth, h: stage.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const fullH = clamp(box.h * CARD_H, 112, 460);
  const halfH = Math.max(52, fullH * 0.3);
  const cardW = fullH * CARD_AR;
  const gap = Math.max(4, Math.round(cardW * GAP));
  const step = cardW + gap;
  const pad = Math.max(16, Math.round(box.w * PAD));
  const label = Math.max(9, Math.round(box.h * LABEL));
  const xFor = React.useCallback(
    (itemIndex: number) => box.w / 2 - (itemIndex * step + cardW / 2),
    [box.w, cardW, step],
  );
  const x = useMotionValue(0);
  const target = xFor(activeIndex);
  const spring = React.useMemo(
    () =>
      reduced
        ? { duration: 0 }
        : { type: "spring" as const, stiffness: 260, damping: 34, mass: 0.9 },
    [reduced],
  );

  React.useEffect(() => {
    if (dragging) return;
    const control = animate(x, target, spring);
    return () => control.stop();
  }, [dragging, reduced, spring, target, x]);

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage || items.length < 2 || scrollControlled) return;
    let accumulator = 0;
    let until = 0;
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const stuck = (delta > 0 && activeIndex === last) || (delta < 0 && activeIndex === 0);
      if (stuck) {
        accumulator = 0;
        return;
      }
      event.preventDefault();
      if (event.timeStamp < until) return;
      accumulator += delta;
      if (Math.abs(accumulator) < WHEEL_THRESHOLD) return;
      go(activeIndex + Math.sign(accumulator));
      accumulator = 0;
      until = event.timeStamp + WHEEL_COOLDOWN;
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [activeIndex, go, items.length, last, scrollControlled]);

  React.useEffect(() => {
    if (!autoplay || paused || dragging || items.length < 2) return;
    const timeout = window.setTimeout(
      () => go(activeIndex === last ? 0 : activeIndex + 1),
      autoplayDelay,
    );
    return () => window.clearTimeout(timeout);
  }, [activeIndex, autoplay, autoplayDelay, dragging, go, items.length, last, paused]);

  const active = items[activeIndex];
  if (!active) return null;

  const lines = active.title.split("\n");
  return (
    <div
      ref={stageRef}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Selected work projects"
      onKeyDown={(event) => {
        const keys: Record<string, number> = {
          ArrowLeft: activeIndex - 1,
          ArrowRight: activeIndex + 1,
          Home: 0,
          End: last,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        go(keys[event.key]!);
      }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative h-full min-h-[42rem] w-full overflow-hidden bg-black text-white select-none outline-none focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:ring-inset ${className}`}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={activeIndex}
          className="absolute inset-y-0 left-0 right-0 md:left-[4%] md:right-[8%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.7, ease: "easeOut" }}
        >
          <motion.img
            src={active.image}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 h-full w-full bg-[#080808] object-contain object-center"
            initial={{ scale: reduced ? 1 : 1.03 }}
            animate={{ scale: 1 }}
            transition={reduced ? { duration: 0 } : { duration: 6, ease: "linear" }}
          />
        </motion.div>
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.42)_0%,rgba(0,0,0,0.12)_42%,transparent_72%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-overlay"
        style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }}
      />

      <div
        className="absolute inset-x-0 flex items-center justify-center"
        style={{ top: Math.max(16, box.h * 0.029), gap: `${Math.max(20, box.w * 0.06)}px` }}
      >
        {brand ? (
          <div className="font-semibold tracking-[0.06em]" style={{ fontSize: label * 1.35 }}>
            {brand}
          </div>
        ) : null}
      </div>

      <div
        className="absolute inset-x-0 top-0 flex flex-col justify-end"
        style={{
          height: `${STRIP_TOP * 100}%`,
          paddingLeft: pad,
          paddingRight: pad,
          paddingBottom: Math.round(box.h * 0.028),
        }}
      >
        <div className="flex w-full flex-wrap items-end gap-x-[6vw] gap-y-4">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={activeIndex}
              className="max-w-[54%]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.h2
                className="font-semibold leading-[0.88] tracking-[-0.03em]"
                style={{ fontSize: Math.max(30, Math.round(box.h * TITLE)) }}
              >
                {lines.map((line) => (
                  <span key={line} className="block overflow-hidden">
                    <motion.span
                      className="block"
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={
                        reduced ? { duration: 0 } : { duration: 0.62, ease: [0.22, 1, 0.36, 1] }
                      }
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </motion.h2>
              {active.credit ? (
                <p
                  className="mt-3 font-mono uppercase tracking-[0.14em] opacity-75"
                  style={{ fontSize: label }}
                >
                  {active.credit}
                </p>
              ) : null}
              {active.href && active.ctaLabel ? (
                <a
                  href={active.href}
                  className="cta-button mt-6 inline-flex px-5 py-3 text-[10px] font-bold uppercase tracking-[0.16em]"
                >
                  {active.ctaLabel}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {active.meta?.length ? (
            <div className="ml-auto flex max-w-[42%] flex-wrap items-end justify-end gap-x-6 gap-y-2">
              {active.meta.map((fact) => (
                <motion.span
                  key={`${activeIndex}-${fact}`}
                  className="font-mono whitespace-nowrap uppercase tracking-[0.14em] opacity-80"
                  style={{ fontSize: label }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.8, y: 0 }}
                >
                  {fact}
                </motion.span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="absolute inset-x-0" style={{ top: `${STRIP_TOP * 100}%`, height: fullH }}>
        <motion.div
          className="flex items-start"
          style={{ gap, x, cursor: dragging ? "grabbing" : "grab", direction: "ltr" }}
          drag="x"
          dragMomentum={false}
          dragElastic={0.08}
          dragConstraints={{ left: xFor(last), right: xFor(0) }}
          onDragStart={() => setDragging(true)}
          onDragEnd={(_, info) => {
            setDragging(false);
            const thrown = x.get() + info.velocity.x * 0.12;
            go(Math.round((box.w / 2 - thrown - cardW / 2) / step));
          }}
        >
          {items.map((item, itemIndex) => (
            <motion.button
              key={item.id ?? itemIndex}
              type="button"
              aria-label={item.title.replace(/\n/g, " ")}
              aria-current={itemIndex === activeIndex}
              onClick={() => go(itemIndex)}
              className="relative shrink-0 overflow-hidden rounded-none bg-white/5"
              style={{ width: cardW }}
              animate={{ height: itemIndex === activeIndex ? fullH : halfH }}
              transition={spring}
            >
              <img
                src={item.image}
                alt=""
                draggable={false}
                className="h-full w-full bg-[#080808] object-contain"
              />
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 bg-black"
                animate={{ opacity: itemIndex === activeIndex ? 0 : 0.12 }}
                transition={spring}
              />
            </motion.button>
          ))}
        </motion.div>
      </div>

      <div
        className="absolute"
        style={{ left: pad, bottom: Math.max(14, box.h * 0.022), width: box.w * RAIL, direction: "ltr" }}
      >
        <div
          className="flex justify-between font-mono tabular-nums opacity-80"
          style={{ fontSize: label }}
        >
          <span>{String(activeIndex + 1).padStart(2, "0")}</span>
          <span>{String(items.length).padStart(2, "0")}</span>
        </div>
        <div className="relative mt-2 h-px w-full bg-white/25">
          <motion.div
            className="absolute inset-y-0 bg-white"
            style={{ width: `${100 / items.length}%` }}
            animate={{ left: `${(activeIndex / items.length) * 100}%` }}
            transition={spring}
          />
        </div>
      </div>
    </div>
  );
}
