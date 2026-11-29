import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useWillChange,
} from "framer-motion";

import { cn } from "@/lib/utils";

export interface RevealImageMaskProps extends React.HTMLAttributes<HTMLDivElement> {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  shape?: "circle" | "rounded";
  showCopy?: boolean;
}

export const RevealImageMask = React.forwardRef<HTMLDivElement, RevealImageMaskProps>(
  function RevealImageMask(
    { className, src, alt, title, caption, shape = "rounded", showCopy = false, ...props },
    ref,
  ) {
    const localRef = React.useRef<HTMLDivElement | null>(null);
    const shouldReduceMotion = useReducedMotion();
    const willChange = useWillChange();
    const { scrollYProgress } = useScroll({
      target: localRef,
      offset: ["start 95%", "end 60%"],
    });
    const progress = useSpring(scrollYProgress, {
      stiffness: 420,
      damping: 30,
      mass: 0.25,
    });
    const radius = useTransform(
      progress,
      [0, 1],
      shape === "circle" ? ["16%", "75%"] : ["10%", "0%"],
    );
    const inset = useTransform(progress, [0, 1], ["8%", "0%"]);
    const circleClipPath = useTransform(radius, (latest) => `circle(${latest} at 50% 50%)`);
    const roundedClipPath = useTransform(
      [radius, inset],
      ([latestRadius, latestInset]) => `inset(${latestInset} round ${latestRadius})`,
    );
    const clipPath = shape === "circle" ? circleClipPath : roundedClipPath;

    return (
      <div
        ref={(node) => {
          localRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("rounded-[1.75rem] bg-[#090909] p-2 md:p-3", className)}
        {...props}
      >
        {showCopy ? (
          <div className="mb-5 space-y-2 px-2 pt-1">
            <p className="text-[0.62rem] uppercase tracking-[0.4em] text-white/40">
              Reveal image mask
            </p>
            {title ? (
              <h3 className="max-w-3xl text-3xl font-semibold tracking-[-0.05em] text-white md:text-4xl">
                {title}
              </h3>
            ) : null}
            {caption ? (
              <p className="max-w-2xl text-sm leading-7 text-white/55">{caption}</p>
            ) : null}
          </div>
        ) : null}
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : {
                  clipPath,
                  willChange,
                }
          }
          className="aspect-[16/10] overflow-hidden rounded-[1.35rem] bg-[#050505]"
        >
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </motion.div>
      </div>
    );
  },
);

RevealImageMask.displayName = "RevealImageMask";
