import * as React from "react";
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/utils";

// Define the type for a single gallery item
export interface GalleryItem {
  common: string;
  binomial: string;
  photo: {
    url: string;
    text: string;
    pos?: string;
    by: string;
  };
  /** Optional destination — used together with `renderLink` to make a card clickable. */
  href?: string;
  /** Short project details rendered as a caption under the card. */
  details?: string[];
  /** Optional headline metric shown under the card. */
  metric?: { value: string; label: string };
}

// Define the props for the CircularGallery component
export interface CircularGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: GalleryItem[];
  /** Controls how far the items are from the center. */
  radius?: number;
  /** Controls the speed of auto-rotation when not scrolling. */
  autoRotateSpeed?: number;
  /** Optional wrapper to turn a card into a link — keeps the component router-agnostic. */
  renderLink?: (item: GalleryItem, children: ReactNode) => ReactNode;
  /**
   * Element that drives the rotation. Use this when the gallery is pinned
   * (sticky), since the gallery itself no longer moves in the viewport.
   */
  trackRef?: React.RefObject<HTMLElement | null>;
  /** Full turns performed across the track's scroll range. */
  turns?: number;
}

const CircularGallery = React.forwardRef<HTMLDivElement, CircularGalleryProps>(
  (
    {
      items,
      className,
      radius = 600,
      autoRotateSpeed = 0.02,
      renderLink,
      trackRef,
      turns = 1,
      ...props
    },
    ref,
  ) => {
    const [rotation, setRotation] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const scrollBaseRef = useRef(0);

    // Rotation driven by the gallery's own travel through the viewport, so the
    // ring turns a full revolution while the section is on screen — regardless
    // of how long the rest of the page is.
    useEffect(() => {
      const handleScroll = () => {
        const track = trackRef?.current;
        if (track) {
          const rect = track.getBoundingClientRect();
          const range = rect.height - window.innerHeight;
          if (range <= 0) return;
          const progress = Math.min(1, Math.max(0, -rect.top / range));
          setIsScrolling(true);
          if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
          setRotation(scrollBaseRef.current + progress * 360 * turns);
          scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 150);
          return;
        }
        const el = rootRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const travel = window.innerHeight + rect.height;
        if (travel <= 0) return;
        // 0 when the gallery is just below the fold, 1 when it has just left the top.
        const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / travel));
        setIsScrolling(true);
        if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
        setRotation(scrollBaseRef.current + progress * 360 * turns);
        scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 150);
      };

      handleScroll();
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleScroll);
      return () => {
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleScroll);
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
      };
    }, [trackRef, turns]);

    // Effect for auto-rotation when not scrolling
    useEffect(() => {
      const autoRotate = () => {
        if (!isScrolling) {
          scrollBaseRef.current += autoRotateSpeed;
          setRotation((prev) => prev + autoRotateSpeed);
        }
        animationFrameRef.current = requestAnimationFrame(autoRotate);
      };

      animationFrameRef.current = requestAnimationFrame(autoRotate);

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }, [isScrolling, autoRotateSpeed]);

    if (items.length === 0) return null;

    const anglePerItem = 360 / items.length;

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        className={cn("relative h-full w-full [perspective:1600px]", className)}
        {...props}
      >
        <div
          className="absolute inset-0 [transform-style:preserve-3d]"
          style={{
            // Push the ring back so the front-facing card sits at z≈0 and is
            // rendered at its true size instead of being magnified.
            transform: `translateZ(-${radius}px) rotateY(${rotation}deg)`,
            willChange: "transform",
          }}
        >
          {items.map((item, i) => {
            const itemAngle = i * anglePerItem;
            const totalRotation = rotation % 360;
            const relativeAngle = (itemAngle + totalRotation + 360) % 360;
            const normalizedAngle = Math.abs(relativeAngle > 180 ? 360 - relativeAngle : relativeAngle);
            const opacity = Math.max(0.3, 1 - normalizedAngle / 180);

            const card = (
              <div className="flex flex-col items-center">
              <div className="group relative h-[440px] w-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a] shadow-[0_40px_80px_rgba(0,0,0,0.55)] md:h-[540px] md:w-[380px]">
                <img
                  src={item.photo.url}
                  alt={item.photo.text}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  style={item.photo.pos ? { objectPosition: item.photo.pos } : undefined}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                {/* Replaced text-primary-foreground with text-white for consistent color */}
                <div className="absolute inset-x-0 bottom-0 p-5 text-start text-white md:p-6">
                  <h3 className="font-display text-xl font-bold leading-tight md:text-2xl">
                    {item.common}
                  </h3>
                  <p className="mt-1 text-sm italic text-white/60">{item.binomial}</p>
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-white/40">
                    {item.photo.by}
                  </p>
                </div>
              </div>
              {/* Project details under the card */}
              <div className="mt-4 w-[300px] text-center md:w-[380px]">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/70">
                  {item.common}
                </p>
                {item.details && item.details.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    {item.details.map((d, di) => (
                      <span
                        key={`${d}-${di}`}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-white/50"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                )}
                {item.metric && (
                  <p className="mt-2 text-xs text-white/45">
                    <span className="font-bold text-[#FF6B35]">{item.metric.value}</span>{" "}
                    {item.metric.label}
                  </p>
                )}
              </div>
              </div>
            );

            return (
              <div
                key={`${item.common}-${i}`}
                className="absolute left-1/2 top-1/2 [backface-visibility:hidden]"
                style={{
                  transform: `translate(-50%, -50%) rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                  opacity,
                }}
              >
                {renderLink ? renderLink(item, card) : card}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);

CircularGallery.displayName = "CircularGallery";

export { CircularGallery };
