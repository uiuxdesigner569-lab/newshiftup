import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { ORANGE, gsap, prefersReduced } from "./shared";

/**
 * The call-to-action button used across the site: one filled capsule with the label alone. Pointing at it, a second
 * colour blooms out of the spot where the pointer came in and the capsule leans a little toward the pointer (GSAP);
 * leaving, the colour shrinks back to where the pointer left. One component, so every such button stays the same.
 * `tone` is the capsule's colour (black, orange, or white on a dark section); `accent` is the colour that blooms in
 * and `accentInk` the label on it. On orange the bloom is the page's ink, black or white with the theme, so it reads
 * on both.
 */

/** The capsule's colour and the label on it. Black and white follow the theme. */
const PAINT = {
  ink: { main: "var(--color-black)", on: "var(--color-white)" },
  orange: { main: ORANGE, on: "#000" },
  paper: { main: "var(--color-white)", on: "var(--color-black)" },
};

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: keyof typeof PAINT;
  accent?: string;
  accentInk?: string;
  /** Taller, for the form's send button. */
  large?: boolean;
  className?: string;
  [data: `data-${string}`]: string | undefined;
};

export function Cta({ children, href, onClick, type = "button", disabled, tone = "ink", accent = ORANGE, accentInk = "#fff", large, className = "", ...data }: Props) {
  const { main, on } = PAINT[tone];
  const bloom = tone === "orange" ? "var(--color-black)" : accent;
  const bloomInk = tone === "orange" ? "var(--color-white)" : accentInk;
  const ref = useRef<HTMLElement | null>(null);

  const parts = () => {
    const el = ref.current;
    return el ? { el, face: el.querySelector<HTMLElement>("[data-face]")!, b: el.querySelector<HTMLElement>("[data-bloom]")! } : null;
  };
  const enter = (e?: MouseEvent) => {
    const p = parts();
    if (!p) return;
    p.el.dataset.on = "";
    if (prefersReduced()) { gsap.set(p.b, { scale: 1, left: -20, top: "-150%", width: "calc(100% + 40px)", height: "400%" }); return; }
    const box = p.face.getBoundingClientRect();
    const x = e ? e.clientX - box.left : box.width / 2, y = e ? e.clientY - box.top : box.height / 2;
    const r = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    gsap.set(p.b, { left: x - r, top: y - r, width: r * 2, height: r * 2, transformOrigin: "50% 50%" });
    gsap.fromTo(p.b, { scale: 0 }, { scale: 1, duration: 0.55, ease: "power3.out", overwrite: true });
  };
  const leave = (e?: MouseEvent) => {
    const p = parts();
    if (!p) return;
    delete p.el.dataset.on;
    if (prefersReduced()) { gsap.set(p.b, { scale: 0 }); return; }
    if (e) {
      const box = p.face.getBoundingClientRect();
      gsap.set(p.b, { transformOrigin: `${e.clientX - box.left - p.b.offsetLeft}px ${e.clientY - box.top - p.b.offsetTop}px` });
    }
    gsap.to(p.b, { scale: 0, duration: 0.4, ease: "power2.in", overwrite: true });
    gsap.to(p.face, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.5)", overwrite: true });
  };
  const move = (e: MouseEvent) => {
    const p = parts();
    if (!p || prefersReduced()) return;
    const box = p.el.getBoundingClientRect();
    gsap.to(p.face, { x: (e.clientX - box.left - box.width / 2) * 0.18, y: (e.clientY - box.top - box.height / 2) * 0.3, duration: 0.4, ease: "power3.out", overwrite: true });
  };
  const events = { onMouseEnter: enter, onMouseLeave: leave, onMouseMove: move, onFocus: () => enter(), onBlur: () => leave() };

  const body = (
    <span data-face="" className={`relative flex ${large ? "h-12 px-8 md:h-14" : "h-12 px-7"} items-center overflow-hidden rounded-full text-[var(--o)] transition-colors duration-300 group-data-[on]:text-[var(--ai)]`} style={{ background: "var(--m)" }}>
      <span data-bloom="" aria-hidden="true" className="pointer-events-none absolute rounded-full" style={{ background: "var(--a)", transform: "scale(0)" }} />
      <span className="relative">{children}</span>
    </span>
  );
  const cls = `group inline-flex cursor-pointer items-center ${large ? "text-[15px]" : "text-sm"} font-semibold ${className}`;
  const vars = { "--m": main, "--o": on, "--a": bloom, "--ai": bloomInk } as CSSProperties;
  if (href) return <Link ref={(n: HTMLAnchorElement | null) => { ref.current = n; }} href={href} {...events} {...data} className={cls} style={vars}>{body}</Link>;
  return <button ref={(n) => { ref.current = n; }} type={type} onClick={onClick} disabled={disabled} {...events} {...data} className={`${cls} !rounded-full disabled:opacity-60`} style={vars}>{body}</button>;
}
