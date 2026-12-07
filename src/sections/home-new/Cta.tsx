import { useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { useI18n } from "@/i18n";
import { GoMark, ORANGE, gsap, prefersReduced } from "./shared";

/**
 * The call-to-action button used across the site, in two pieces: the label in an outlined capsule and the arrow in
 * its own circle beside it. Pointing at it fills the capsule in from the reading side (GSAP) and the circle tucks in
 * close. One component, so every such button stays the same. `tone` is the colour it sits in (black, orange, or white
 * on a dark section); `accent` is the circle's colour and `accentInk` the arrow on it.
 */

type Tone = {
  /** The fill that wipes in, as a class or a style. */
  fill: string; fillStyle?: CSSProperties;
  /** The outline and the label in the tone's colour, and the label once the capsule is filled. */
  line: string; lineStyle?: CSSProperties; text: string; textStyle?: CSSProperties; hoverOn: string;
  keep?: boolean;
};
const TONES: Record<"ink" | "orange" | "paper", Tone> = {
  ink: { fill: "bg-black", line: "border-black", text: "text-black", hoverOn: "group-hover:!text-white group-focus-visible:!text-white" },
  orange: { fill: "", fillStyle: { background: ORANGE }, line: "", lineStyle: { borderColor: ORANGE }, text: "", textStyle: { color: ORANGE }, hoverOn: "group-hover:!text-white group-focus-visible:!text-white", keep: true },
  paper: { fill: "bg-white", line: "border-white", text: "text-white", hoverOn: "group-hover:!text-black group-focus-visible:!text-black" },
};

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: keyof typeof TONES;
  accent?: string;
  accentInk?: string;
  /** Taller, for the form's send button. */
  large?: boolean;
  className?: string;
  [data: `data-${string}`]: string | undefined;
};

export function Cta({ children, href, onClick, type = "button", disabled, tone = "ink", accent = ORANGE, accentInk = "#fff", large, className = "", ...data }: Props) {
  const { isRTL } = useI18n();
  const t = TONES[tone];
  const ref = useRef<HTMLElement | null>(null);
  const dir = isRTL ? -1 : 1;
  const h = large ? "h-12 md:h-14" : "h-12";

  const hover = (on: boolean) => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    gsap.to(el.querySelectorAll("[data-fill]"), { scaleX: on ? 1 : 0, duration: on ? 0.5 : 0.35, ease: on ? "power3.out" : "power2.in", overwrite: true });
    gsap.to(el.querySelectorAll("[data-dot]"), { x: on ? dir * -14 : 0, duration: 0.5, ease: on ? "back.out(2.4)" : "power3.out", overwrite: true });
  };
  const events = { onMouseEnter: () => hover(true), onMouseLeave: () => hover(false), onFocus: () => hover(true), onBlur: () => hover(false) };

  const body = (
    <>
      <span className={`relative flex ${h} items-center overflow-hidden rounded-full border-2 px-6 ${t.line} ${t.text} ${t.hoverOn} transition-colors duration-300`} style={{ ...t.lineStyle, ...t.textStyle }}>
        <span data-fill="" aria-hidden="true" className={`${t.keep ? "nc-keep " : ""}absolute inset-0 scale-x-0 ${t.fill}`} style={{ ...t.fillStyle, transformOrigin: isRTL ? "100% 50%" : "0% 50%" }} />
        <span className="relative">{children}</span>
      </span>
      <span data-dot="" className={`nc-keep relative flex ${large ? "h-12 w-12 md:h-14 md:w-14" : "h-12 w-12"} shrink-0 items-center justify-center rounded-full`} style={{ background: accent, color: accentInk }}><GoMark className="text-[18px]" /></span>
    </>
  );
  const cls = `group inline-flex cursor-pointer items-center gap-1.5 ${large ? "text-[15px]" : "text-sm"} font-semibold ${className}`;
  if (href) return <Link ref={(n: HTMLAnchorElement | null) => { ref.current = n; }} href={href} {...events} {...data} className={cls}>{body}</Link>;
  return <button ref={(n) => { ref.current = n; }} type={type} onClick={onClick} disabled={disabled} {...events} {...data} className={`${cls} !rounded-full disabled:opacity-60`}>{body}</button>;
}
