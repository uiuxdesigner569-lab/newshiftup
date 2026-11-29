import { forwardRef, useCallback, useRef, type MutableRefObject } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { useDirSign } from "@/lib/rtl";

interface MarqueeProps {
  items: string[];
  direction?: "left" | "right";
  speed?: number;
  className?: string;
  itemClassName?: string;
  separator?: React.ReactNode;
}

export const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(function Marquee({
  items,
  direction = "left",
  speed = 60,
  className = "",
  itemClassName = "",
  separator,
}, forwardedRef) {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dirSign = useDirSign();
  const setContainerRef = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) (forwardedRef as MutableRefObject<HTMLDivElement | null>).current = node;
  }, [forwardedRef]);

  useGSAP(() => {
    const track = trackRef.current;
    if (!track) return;
    const itemWidth = track.scrollWidth / 2;
    const duration = itemWidth / speed;
    // `direction` is expressed relative to the reading flow: "left" means
    // "toward the reading-end edge", which is physically rightward in RTL.
    const travel = itemWidth * dirSign;
    const startX = direction === "left" ? 0 : -travel;
    const endX = direction === "left" ? -travel : 0;
    gsap.set(track, { x: startX });
    gsap.to(track, {
      x: endX,
      duration,
      ease: "none",
      repeat: -1,
    });
  }, { scope: containerRef });

  const doubled = [...items, ...items];

  return (
    <div ref={setContainerRef} className={`overflow-hidden select-none ${className}`}>
      <div ref={trackRef} className="inline-flex items-center whitespace-nowrap will-change-transform">
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center">
            <span className={`px-8 ${itemClassName}`}>{item}</span>
            {separator ?? <span className="text-[#713DAD]/60 text-lg">◆</span>}
          </span>
        ))}
      </div>
    </div>
  );
});
