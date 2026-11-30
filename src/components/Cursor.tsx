import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const LINK_SELECTOR = 'a, button, [role="button"], [data-cursor-grow], label, select, summary';
const LABEL_SELECTOR = "[data-cursor-view], [data-cursor-text], [data-cursor-drag]";
const MAGNETIC_SELECTOR = "[data-cursor-grow]";
// Where people type, the native text caret is more useful than an arrow.
const TEXT_SELECTOR = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

/**
 * Global brand cursor: an orange Shift Up arrow with a purple outline that
 * replaces the system pointer. It tilts with horizontal speed, grows a little
 * over anything clickable, and shows a small purple pill ("View ↗" / "Drag ↔")
 * next to it over projects and draggable areas.
 * Movement is written straight to transforms in one rAF loop — no React state.
 */
export function Cursor() {
  const arrowRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pillTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const arrow = arrowRef.current;
    const pill = pillRef.current;
    if (!arrow || !pill) return;
    const svg = arrow.querySelector("svg") as SVGSVGElement;

    const root = document.documentElement;
    root.classList.add("has-brand-cursor");

    gsap.set(arrow, { opacity: 0 });
    gsap.set(pill, { opacity: 0, scale: 0.6, transformOrigin: "0% 50%" });

    let pointerX = -100;
    let pointerY = -100;
    let lastX = pointerX;
    let tilt = 0;
    let revealed = false;
    let hiddenForText = false;
    let raf = 0;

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
        const dx = pointerX - (r.left + r.width / 2);
        const dy = pointerY - (r.top + r.height / 2);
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

    const loop = () => {
      const vx = pointerX - lastX;
      lastX = pointerX;
      const goal = reduced ? 0 : Math.max(-12, Math.min(12, vx * 1.2));
      tilt += (goal - tilt) * 0.25;
      arrow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      pill.style.translate = `${pointerX + 26}px ${pointerY + 14}px`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const dur = reduced ? 0 : 0.25;
    const setScale = (s: number) => gsap.to(svg, { scale: s, duration: dur, ease: "power2.out", overwrite: "auto" });
    const showPill = (text: string | null) => {
      if (text && pillTextRef.current) pillTextRef.current.textContent = text;
      gsap.to(pill, {
        opacity: text ? 1 : 0,
        scale: text ? 1 : 0.6,
        duration: dur,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const labelFor = (el: HTMLElement) => {
      const d = el.dataset;
      if (d.cursorDrag !== undefined) return d.cursorDrag || "Drag ↔";
      if (d.cursorView !== undefined) return d.cursorView || "View ↗";
      const t = (d.cursorText || "").trim().toLowerCase();
      if (t === "drag") return "Drag ↔";
      return "View ↗";
    };

    const stateFor = (el: HTMLElement | null) => {
      if (!el?.closest) return;
      const typing = !!el.closest(TEXT_SELECTOR);
      if (typing !== hiddenForText) {
        hiddenForText = typing;
        gsap.to(arrow, { opacity: typing ? 0 : 1, duration: 0.15 });
      }
      const label = el.closest(LABEL_SELECTOR) as HTMLElement | null;
      showPill(label ? labelFor(label) : null);
      setScale(label || el.closest(LINK_SELECTOR) ? 1.25 : 1);
    };

    const onMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!revealed) {
        lastX = pointerX;
        revealed = true;
        gsap.to(arrow, { opacity: 1, duration: 0.2 });
      }
      applyMagnets();
    };
    const onOver = (e: MouseEvent) => stateFor(e.target as HTMLElement | null);
    const onDown = () => setScale(0.85);
    const onUp = () => stateFor(document.elementFromPoint(pointerX, pointerY) as HTMLElement | null);
    const onLeave = () => gsap.to([arrow, pill], { opacity: 0, duration: 0.2 });
    const onEnter = () => {
      if (!hiddenForText) gsap.to(arrow, { opacity: 1, duration: 0.2 });
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    root.addEventListener("mouseleave", onLeave);
    root.addEventListener("mouseenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-brand-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      root.removeEventListener("mouseleave", onLeave);
      root.removeEventListener("mouseenter", onEnter);
      for (const m of magnets) gsap.set(m.el, { x: 0, y: 0 });
    };
  }, []);

  return (
    <>
      <div ref={arrowRef} className="cursor-arrow" aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 30 30">
          <path
            d="M3 3 L25 12 L15 15 L12 25 Z"
            fill="#FF6B35"
            stroke="#713DAD"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div ref={pillRef} className="cursor-pill" aria-hidden="true">
        <span ref={pillTextRef} />
      </div>
    </>
  );
}
