import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";

const CIRCLE_SIZE = 16;

/**
 * Global cursor bubble. Shows a label that follows the pointer whenever the
 * user hovers an element carrying `data-cursor-text="..."`.
 */
export default function CursorFollow() {
  const [cursorText, setCursorText] = useState<string | null>(null);
  const [textWidth, setTextWidth] = useState(0);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 350, damping: 40 });
  const springY = useSpring(y, { stiffness: 350, damping: 40 });

  const bubbleWidth = cursorText ? Math.max(textWidth + 32, 40) : CIRCLE_SIZE;
  const bubbleHeight = cursorText ? 40 : CIRCLE_SIZE;

  useLayoutEffect(() => {
    if (measureRef.current) setTextWidth(measureRef.current.offsetWidth);
  }, [cursorText]);

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX - bubbleWidth / 2);
      y.set(e.clientY - bubbleHeight / 2);
      const el = (e.target as HTMLElement | null)?.closest?.("[data-cursor-text]") as HTMLElement | null;
      const text = el?.getAttribute("data-cursor-text") ?? null;
      setCursorText(text);
      setEnabled(Boolean(text));
    };
    const onLeave = () => setCursorText(null);

    window.addEventListener("mousemove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [bubbleWidth, bubbleHeight, x, y]);

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block"
        style={{ x: springX, y: springY }}
      >
        <AnimatePresence>
          {enabled && cursorText && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="flex items-center justify-center whitespace-nowrap rounded-full border border-white/15 bg-white px-4 text-[11px] font-bold uppercase tracking-[0.18em] text-black shadow-2xl"
              style={{ height: bubbleHeight, minWidth: bubbleWidth }}
            >
              {cursorText}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Hidden measurer */}
      <span
        ref={measureRef}
        aria-hidden
        className="pointer-events-none invisible fixed -left-[9999px] top-0 whitespace-nowrap px-0 text-[11px] font-bold uppercase tracking-[0.18em]"
      >
        {cursorText}
      </span>
    </>
  );
}
