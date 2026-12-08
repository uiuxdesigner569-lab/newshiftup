import type { CSSProperties, ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { ORANGE } from "./shared";

/**
 * The call-to-action button used across the site: a plain filled capsule with the label. Pointing at it, it rises
 * a hair and takes its second colour; pressing sinks it back. One component, so every such button stays the same.
 * `tone` is the capsule's colour (black, orange, or white on a dark section); `accent` is its colour on hover and
 * `accentInk` the label then. On orange the hover colour is the page's ink, black or white with the theme, so it
 * reads on both.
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
  const vars = { "--m": main, "--o": on, "--a": tone === "orange" ? "var(--color-black)" : accent, "--ai": tone === "orange" ? "var(--color-white)" : accentInk } as CSSProperties;
  const cls = `inline-flex cursor-pointer items-center justify-center !rounded-full ${large ? "h-12 px-8 text-[15px] md:h-14" : "h-12 px-7 text-sm"} bg-[var(--m)] font-semibold text-[var(--o)] transition-[background-color,color,translate,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[var(--a)] hover:text-[var(--ai)] hover:shadow-[0_14px_26px_-14px_rgba(0,0,0,.55)] focus-visible:bg-[var(--a)] focus-visible:text-[var(--ai)] active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-60 ${className}`;
  if (href) return <Link href={href} {...data} className={cls} style={vars}>{children}</Link>;
  return <button type={type} onClick={onClick} disabled={disabled} {...data} className={cls} style={vars}>{children}</button>;
}
