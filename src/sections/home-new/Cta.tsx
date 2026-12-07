import { useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { useI18n } from "@/i18n";
import { Go, GoMark, INK, ORANGE, gsap, prefersReduced } from "./shared";

/**
 * The call-to-action button used across the site: a label and the arrow. One component, so every such button changes
 * together. `tone` is the colour it sits in (black, orange, or white on a dark section); `accent` is the colour of the
 * arrow's piece. PREVIEW ONLY: `look` comes from the preview's options panel until one is chosen.
 */

export type CtaLook = "a" | "b" | "c" | "d" | "e";
const LOOKS: CtaLook[] = ["a", "b", "c", "d", "e"];
export function readCtaLook(): CtaLook {
  const picked = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.btn;
  return picked && (LOOKS as string[]).includes(picked) ? (picked as CtaLook) : "a";
}

type Tone = {
  /** Filled: background class or style, and the text on it. */
  fill: string; fillStyle?: CSSProperties; on: string;
  /** Outlined: the line and the text in the tone's colour, and the text once it is filled on hover. */
  line: string; lineStyle?: CSSProperties; text: string; textStyle?: CSSProperties; hoverOn: string; hoverSelf: string;
  keep?: boolean;
};
const TONES: Record<"ink" | "orange" | "paper", Tone> = {
  ink: { fill: "bg-black", on: "text-white", line: "border-black", text: "text-black", hoverOn: "group-hover:!text-white group-focus-visible:!text-white", hoverSelf: "hover:!text-white focus-visible:!text-white" },
  orange: { fill: "", fillStyle: { background: ORANGE }, on: "text-white", line: "", lineStyle: { borderColor: ORANGE }, text: "", textStyle: { color: ORANGE }, hoverOn: "group-hover:!text-white group-focus-visible:!text-white", hoverSelf: "hover:!text-white focus-visible:!text-white", keep: true },
  paper: { fill: "bg-white", on: "text-black", line: "border-white", text: "text-white", hoverOn: "group-hover:!text-black group-focus-visible:!text-black", hoverSelf: "hover:!text-black focus-visible:!text-black" },
};

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: keyof typeof TONES;
  /** The arrow piece's colour and the arrow on it. */
  accent?: string;
  accentInk?: string;
  /** Bigger, for the form's send button. */
  large?: boolean;
  className?: string;
  [data: `data-${string}`]: string | undefined;
};

export function Cta({ children, href, onClick, type = "button", disabled, tone = "ink", accent = ORANGE, accentInk = "#fff", large, className = "", ...data }: Props) {
  const { isRTL } = useI18n();
  const look = readCtaLook();
  const t = TONES[tone];
  const ref = useRef<HTMLElement | null>(null);
  const dir = isRTL ? -1 : 1;
  // The sticker's hard shadow: the accent, unless the accent is white on an orange button.
  const shade = tone === "orange" ? INK : accent;
  const h = large ? "h-12 md:h-14" : "h-12";
  const size = large ? "text-[15px]" : "text-sm";

  const hover = (on: boolean) => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const q = (sel: string) => el.querySelectorAll(sel);
    if (look === "b") {
      gsap.to(q("[data-fill]"), { scaleX: on ? 1 : 0, duration: on ? 0.5 : 0.35, ease: on ? "power3.out" : "power2.in", overwrite: true });
      gsap.to(q("[data-dot]"), { x: on ? dir * -14 : 0, duration: 0.5, ease: on ? "back.out(2.4)" : "power3.out", overwrite: true });
    }
    if (look === "c") gsap.to(q("[data-roll]"), { yPercent: on ? -100 : 0, duration: 0.5, ease: "power4.inOut", overwrite: true, stagger: 0.03 });
    if (look === "d") gsap.to(el, { rotation: on ? 0 : dir * -2, x: on ? dir * 3 : 0, y: on ? 3 : 0, boxShadow: on ? `${dir}px 1px 0 0 ${shade}` : `${dir * 4}px 4px 0 0 ${shade}`, duration: on ? 0.2 : 0.45, ease: on ? "power3.out" : "back.out(2.5)", overwrite: true });
    if (look === "e") gsap.to(q("[data-fill]"), { scaleX: on ? 1 : 0, duration: on ? 0.55 : 0.4, ease: on ? "power3.out" : "power2.in", overwrite: true });
  };
  const events = { onMouseEnter: () => hover(true), onMouseLeave: () => hover(false), onFocus: () => hover(true), onBlur: () => hover(false) };
  const origin = isRTL ? "100% 50%" : "0% 50%";
  const keep = t.keep ? "nc-keep " : "";

  let cls = "";
  let style: CSSProperties | undefined;
  let body: ReactNode;
  if (look === "a") {
    // The pill: the label on the tone, the arrow in a round piece at the end.
    cls = `${keep}inline-flex ${h} items-center gap-3 rounded-full pe-1.5 ps-5 ${size} font-medium ${t.fill} ${t.on}`;
    style = t.fillStyle;
    body = <>{children}<Go className={large ? "h-9 w-9 md:h-10 md:w-10" : "h-9 w-9"} style={{ background: accent, color: accentInk }} /></>;
  } else if (look === "b") {
    // Two pieces: the label in an outlined capsule, the arrow in its own circle beside it. Pointing at it fills the
    // capsule in from the reading side and the circle tucks in close.
    cls = `inline-flex items-center gap-1.5 ${size} font-semibold`;
    body = (
      <>
        <span className={`relative flex ${h} items-center overflow-hidden rounded-full border-2 px-6 ${t.line} ${t.text} ${t.hoverOn} transition-colors duration-300`} style={{ ...t.lineStyle, ...t.textStyle }}>
          <span data-fill="" aria-hidden="true" className={`${keep}absolute inset-0 scale-x-0 ${t.fill}`} style={{ ...t.fillStyle, transformOrigin: origin }} />
          <span className="relative">{children}</span>
        </span>
        <span data-dot="" className={`nc-keep relative flex ${large ? "h-12 w-12 md:h-14 md:w-14" : "h-12 w-12"} items-center justify-center rounded-full`} style={{ background: accent, color: accentInk }}><GoMark className="text-[18px]" /></span>
      </>
    );
  } else if (look === "c") {
    // A solid block with soft corners; pointing at it rolls the label up and the same words come in from below in the
    // accent colour, and the square arrow tile turns over.
    cls = `${keep}inline-flex ${h} items-center gap-4 overflow-hidden rounded-[14px] pe-1.5 ps-5 ${size} font-semibold ${t.fill} ${t.on}`;
    style = t.fillStyle;
    body = (
      <>
        <span className="relative block h-[1.5em] overflow-hidden leading-[1.5]">
          <span data-roll="" className="block">{children}</span>
          <span data-roll="" aria-hidden="true" className="block" style={{ color: tone === "orange" ? INK : accent }}>{children}</span>
        </span>
        <span className={`relative ${large ? "h-9 w-9 md:h-11 md:w-11" : "h-9 w-9"} overflow-hidden rounded-[10px]`} style={{ background: accent, color: accentInk }}>
          <span data-roll="" className="flex h-full w-full items-center justify-center"><GoMark className="text-[16px]" /></span>
          <span data-roll="" aria-hidden="true" className="flex h-full w-full items-center justify-center" style={{ background: accentInk, color: accent }}><GoMark className="text-[16px]" /></span>
        </span>
      </>
    );
  } else if (look === "d") {
    // A sticker: the tone with a hard shadow in the accent colour and a slight tilt. Pointing at it presses it flat.
    cls = `${keep}inline-flex ${h} items-center gap-2.5 rounded-[14px] px-6 ${size} font-semibold ${t.fill} ${t.on}`;
    style = { ...t.fillStyle, boxShadow: `${dir * 4}px 4px 0 0 ${shade}`, rotate: `${dir * -2}deg` };
    body = <>{children}<GoMark className="text-[17px]" /></>;
  } else {
    // An outline that fills: the line and label in the tone's colour, the arrow circle inside; the tone wipes in from
    // the reading side when you point at it.
    cls = `relative inline-flex ${h} items-center gap-4 overflow-hidden rounded-full border-2 pe-1 ps-5 ${size} font-semibold ${t.line} ${t.text} ${t.hoverSelf} transition-colors duration-300`;
    style = { ...t.lineStyle, ...t.textStyle };
    body = (
      <>
        <span data-fill="" aria-hidden="true" className={`${keep}absolute inset-0 scale-x-0 ${t.fill}`} style={{ ...t.fillStyle, transformOrigin: origin }} />
        <span className="relative">{children}</span>
        <Go className={`relative ${large ? "h-9 w-9 md:h-11 md:w-11" : "h-9 w-9"}`} style={{ background: accent, color: accentInk }} />
      </>
    );
  }

  const all = `group cursor-pointer ${cls} ${className}`;
  const mark = { "data-ncta": look };
  if (href) return <Link ref={(n: HTMLAnchorElement | null) => { ref.current = n; }} href={href} {...events} {...data} {...mark} className={all} style={style}>{body}</Link>;
  return <button ref={(n) => { ref.current = n; }} type={type} onClick={onClick} disabled={disabled} {...events} {...data} {...mark} className={`${all} ${{ a: "!rounded-full", b: "!rounded-full", c: "!rounded-[14px]", d: "!rounded-[14px]", e: "!rounded-full" }[look]} disabled:opacity-60`} style={style}>{body}</button>;
}
