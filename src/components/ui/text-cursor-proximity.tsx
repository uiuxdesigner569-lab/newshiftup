import React, { forwardRef, useRef, type CSSProperties } from "react";
import { useMousePositionRef } from "@/hooks/use-mouse-position-ref";

type CSSPropertiesWithValues = {
  [K in keyof CSSProperties]: string | number;
};

interface StyleValue<T extends keyof CSSPropertiesWithValues> {
  from: CSSPropertiesWithValues[T];
  to: CSSPropertiesWithValues[T];
}

interface TextProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: string;
  styles: Partial<{
    [K in keyof CSSPropertiesWithValues]: StyleValue<K>;
  }>;
  containerRef: React.RefObject<HTMLElement | null>;
  radius?: number;
  falloff?: "linear" | "exponential" | "gaussian";
}

/* ---------- value interpolation helpers (no hooks, rAF-driven) ---------- */

const hexToRgb = (hex: string): [number, number, number] | null => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const numberUnit = (v: string | number): { n: number; unit: string } | null => {
  if (typeof v === "number") return { n: v, unit: "" };
  const m = /^(-?[\d.]+)([a-z%]*)$/i.exec(v.trim());
  return m ? { n: parseFloat(m[1]), unit: m[2] } : null;
};

const interpolate = (
  from: string | number,
  to: string | number,
  t: number,
): string | number => {
  if (typeof from === "string" && typeof to === "string") {
    const a = hexToRgb(from);
    const b = hexToRgb(to);
    if (a && b) {
      const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
      return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    }
  }
  const a = numberUnit(from);
  const b = numberUnit(to);
  if (a && b) {
    const value = a.n + (b.n - a.n) * t;
    return a.unit || b.unit ? `${value}${a.unit || b.unit}` : value;
  }
  return t > 0.5 ? to : from;
};

const TextCursorProximity = forwardRef<HTMLSpanElement, TextProps>(
  (
    { label, styles, containerRef, radius = 50, falloff = "linear", className, onClick, ...props },
    ref,
  ) => {
    const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const mousePositionRef = useMousePositionRef(containerRef);
    const frameRef = useRef<number | undefined>(undefined);
    const stylesRef = useRef(styles);
    stylesRef.current = styles;

    const calculateFalloff = (distance: number): number => {
      const normalized = Math.min(Math.max(1 - distance / radius, 0), 1);
      switch (falloff) {
        case "exponential":
          return Math.pow(normalized, 2);
        case "gaussian":
          return Math.exp(-Math.pow(distance / (radius / 2), 2) / 2);
        default:
          return normalized;
      }
    };

    React.useEffect(() => {
      if (typeof window === "undefined") return;
      if (window.matchMedia("(hover: none)").matches) return;

      const tick = () => {
        frameRef.current = requestAnimationFrame(tick);
        const container = containerRef.current;
        if (!container) return;
        const containerRect = container.getBoundingClientRect();

        letterRefs.current.forEach((letter) => {
          if (!letter) return;
          const rect = letter.getBoundingClientRect();
          const cx = rect.left + rect.width / 2 - containerRect.left;
          const cy = rect.top + rect.height / 2 - containerRect.top;
          const dx = mousePositionRef.current.x - cx;
          const dy = mousePositionRef.current.y - cy;
          const t = calculateFalloff(Math.sqrt(dx * dx + dy * dy));

          Object.entries(stylesRef.current).forEach(([key, value]) => {
            if (!value || value.from === undefined || value.to === undefined) return;
            const next = interpolate(value.from, value.to, t);
            (letter.style as unknown as Record<string, string>)[key] = String(next);
          });
        });
      };

      frameRef.current = requestAnimationFrame(tick);
      return () => {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [containerRef, radius, falloff, label]);

    const words = label.split(" ");
    let letterIndex = 0;

    return (
      <span ref={ref} className={`${className ?? ""} inline`} onClick={onClick} {...props}>
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className="inline-block whitespace-nowrap">
            {word.split("").map((letter) => {
              const i = letterIndex++;
              return (
                <span
                  key={i}
                  ref={(el) => {
                    letterRefs.current[i] = el;
                  }}
                  className="inline-block"
                  aria-hidden="true"
                  style={{ willChange: "transform, opacity, color" }}
                >
                  {letter}
                </span>
              );
            })}
            {wordIndex < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
        <span className="sr-only">{label}</span>
      </span>
    );
  },
);

TextCursorProximity.displayName = "TextCursorProximity";
export default TextCursorProximity;
