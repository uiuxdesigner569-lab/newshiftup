import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const LINK_SELECTOR = 'a, button, [role="button"], [data-cursor-grow]';
const LABEL_SELECTOR = "[data-cursor-view], [data-cursor-text], [data-cursor-drag]";
const MAGNETIC_SELECTOR = "[data-cursor-grow]";

/**
 * Global premium cursor: instant center dot + spring-following thin ring that
 * turns into a gradient outline on interactive elements and into a small
 * "VIEW / DRAG" bubble over projects and draggable areas.
 * Movement is driven entirely by GSAP quickTo — no React state per mousemove.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const bubbleTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const bubble = bubbleRef.current;
    if (!dot || !ring || !bubble) return;

    const grad = ring.querySelector(".cursor-ring-grad") as HTMLElement;
    const line = ring.querySelector(".cursor-ring-line") as HTMLElement;

    gsap.set([dot, ring, bubble], { opacity: 0, xPercent: -50, yPercent: -50 });

    const fast = reduced ? 0 : 0.05;
    const slow = reduced ? 0 : 0.45;
    const xDot = gsap.quickTo(dot, "x", { duration: fast });
    const yDot = gsap.quickTo(dot, "y", { duration: fast });
    const xRing = gsap.quickTo(ring, "x", { duration: slow, ease: "power3.out" });
    const yRing = gsap.quickTo(ring, "y", { duration: slow, ease: "power3.out" });
    const xBubble = gsap.quickTo(bubble, "x", { duration: slow, ease: "power3.out" });
    const yBubble = gsap.quickTo(bubble, "y", { duration: slow, ease: "power3.out" });

    let revealed = false;
    let pointerX = 0;
    let pointerY = 0;

    // ─── magnetic CTA buttons ───
    type Magnet = { el: HTMLElement; x: (v: number) => void; y: (v: number) => void };
    const magnets: Magnet[] = reduced
      ? []
      : Array.from(document.querySelectorAll<HTMLElement>(MAGNETIC_SELECTOR)).map((el) => ({
          el,
          x: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" }),
        }));

    const applyMagnets = () => {
      for (const m of magnets) {
        const r = m.el.getBoundingClientRect();
        if (!r.width) continue;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = pointerX - cx;
        const dy = pointerY - cy;
        const radius = Math.max(r.width, r.height) / 2 + 90;
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          const pull = (1 - dist / radius) * 10;
          m.x((dx / (dist || 1)) * pull);
          m.y((dy / (dist || 1)) * pull);
        } else {
          m.x(0);
          m.y(0);
        }
      }
    };

    const onMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!revealed) {
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
        revealed = true;
      }
      xDot(pointerX);
      yDot(pointerY);
      xRing(pointerX);
      yRing(pointerY);
      xBubble(pointerX);
      yBubble(pointerY);
      applyMagnets();
    };

    const dur = reduced ? 0 : 0.3;

    const toDefault = () => {
      gsap.to(ring, { scale: 1, opacity: 1, duration: dur, ease: "power2.out" });
      gsap.to(line, { opacity: 1, duration: dur });
      gsap.to(grad, { opacity: 0, duration: dur });
      gsap.to(dot, { scale: 1, opacity: 1, duration: dur * 0.6, ease: "power2.out" });
      gsap.to(bubble, { scale: 0.6, opacity: 0, duration: dur * 0.7, ease: "power2.out" });
    };

    const toLink = () => {
      gsap.to(ring, { scale: 1.5, opacity: 1, duration: dur, ease: "power2.out" });
      gsap.to(line, { opacity: 0, duration: dur });
      gsap.to(grad, { opacity: 1, duration: dur });
      gsap.to(dot, { scale: 1.4, opacity: 1, duration: dur * 0.7, ease: "power2.out" });
      gsap.to(bubble, { scale: 0.6, opacity: 0, duration: dur * 0.6 });
    };

    const toBubble = (text: string) => {
      if (bubbleTextRef.current) bubbleTextRef.current.textContent = text;
      gsap.to(ring, { scale: 0.4, opacity: 0, duration: dur, ease: "power2.out" });
      gsap.to(dot, { scale: 0, opacity: 0, duration: dur * 0.6 });
      gsap.to(bubble, { scale: 1, opacity: 1, duration: dur + 0.05, ease: "power2.out" });
    };

    const labelFor = (el: HTMLElement) => {
      const d = el.dataset;
      if (d.cursorDrag !== undefined) return d.cursorDrag || "Drag ↔";
      if (d.cursorView !== undefined) return d.cursorView || "View ↗";
      const t = (d.cursorText || "").trim().toLowerCase();
      if (t === "drag") return "Drag ↔";
      return "View ↗";
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el?.closest) return;
      const label = el.closest(LABEL_SELECTOR) as HTMLElement | null;
      if (label) {
        toBubble(labelFor(label));
        return;
      }
      if (el.closest(LINK_SELECTOR)) toLink();
      else toDefault();
    };

    const onDown = () => {
      gsap.to([ring, bubble], { scale: (i, target) => gsap.getProperty(target, "scale") as number * 0.75, duration: 0.12, overwrite: "auto" });
    };
    const onUp = () => {
      const el = document.elementFromPoint(pointerX, pointerY) as HTMLElement | null;
      if (el?.closest(LABEL_SELECTOR)) toBubble(labelFor(el.closest(LABEL_SELECTOR) as HTMLElement));
      else if (el?.closest(LINK_SELECTOR)) toLink();
      else toDefault();
    };

    const onLeave = () => gsap.to([dot, ring, bubble], { opacity: 0, duration: 0.25 });
    const onEnter = () => gsap.to([dot, ring], { opacity: 1, duration: 0.25 });

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      for (const m of magnets) gsap.set(m.el, { x: 0, y: 0 });
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span className="cursor-ring-line" />
        <span className="cursor-ring-grad" />
      </div>
      <div ref={bubbleRef} className="cursor-bubble" aria-hidden="true">
        <span ref={bubbleTextRef} className="cursor-bubble-text" />
      </div>
    </>
  );
}
