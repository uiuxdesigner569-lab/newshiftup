import { useRef, type CSSProperties } from "react";
import type { IconType } from "react-icons";
import { SiDocker, SiFirebase, SiKotlin, SiNextdotjs, SiNodedotjs, SiPostgresql, SiReact, SiSwift, SiTypescript } from "react-icons/si";
import { ScrollTrigger, gsap, prefersReduced, useGSAP } from "@/sections/home-new/shared";

/**
 * The tools we build with, as logo tiles in their own colours, floating on the dark get-in-touch table of the
 * Services page in place of the topic tags. Each tile drifts with the scroll at its own depth (the section's
 * data-par), pops in when the table comes into view, bobs gently, and lifts with its name when pointed at.
 * On a phone they sit in a row under the heading.
 */

/** Figma's mark in its five colours (the icon set only has it in one). */
function FigmaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 38 57" aria-hidden="true" className={className}>
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0Z" fill="#1ABCFE" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0Z" fill="#0ACF83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF" />
    </svg>
  );
}

type Tool = { name: string; Icon: IconType | typeof FigmaMark; color?: string; pos: string; size: number; par: number; rot: number };
const TOOLS: Tool[] = [
  { name: "Figma", Icon: FigmaMark, pos: "start-[22%] top-[0%]", size: 80, par: 70, rot: -8 },
  { name: "React", Icon: SiReact, color: "#61DAFB", pos: "start-[36%] top-[6%]", size: 70, par: 120, rot: 6 },
  { name: "TypeScript", Icon: SiTypescript, color: "#3178C6", pos: "start-[2%] top-[0%]", size: 58, par: 50, rot: -4 },
  { name: "Node.js", Icon: SiNodedotjs, color: "#5FA04E", pos: "start-[49%] top-[1%]", size: 64, par: 100, rot: 7 },
  { name: "Next.js", Icon: SiNextdotjs, color: "#ffffff", pos: "end-[40%] top-[47%]", size: 60, par: 140, rot: -6 },
  { name: "Swift", Icon: SiSwift, color: "#F05138", pos: "end-[2%] top-[62%]", size: 70, par: 90, rot: 8 },
  { name: "Kotlin", Icon: SiKotlin, color: "#A97BFF", pos: "end-[5%] bottom-[16%]", size: 64, par: 80, rot: 6 },
  { name: "Docker", Icon: SiDocker, color: "#2496ED", pos: "start-[60%] bottom-[0%]", size: 68, par: 130, rot: -9 },
  { name: "Firebase", Icon: SiFirebase, color: "#FFCA28", pos: "end-[24%] bottom-[0%]", size: 64, par: 60, rot: 5 },
  { name: "PostgreSQL", Icon: SiPostgresql, color: "#6C8EEF", pos: "end-[16%] top-[64%]", size: 74, par: 110, rot: -5 },
];

function Tile({ tool, small }: { tool: Tool; small?: boolean }) {
  const { name, Icon, color, size, rot } = tool;
  const lift = (e: { currentTarget: HTMLElement }, on: boolean) => {
    if (prefersReduced()) return;
    gsap.to(e.currentTarget.querySelector("[data-face]"), { scale: on ? 1.15 : 1, duration: on ? 0.45 : 0.6, ease: on ? "back.out(2.6)" : "elastic.out(1,0.5)", overwrite: "auto" });
  };
  return (
    <div onMouseEnter={(e) => lift(e, true)} onMouseLeave={(e) => lift(e, false)} className="group relative">
      <div data-face="" className={`flex items-center justify-center border border-white/[0.12] bg-[#161616] shadow-[0_22px_36px_-18px_rgba(0,0,0,.95)] transition-[rotate] duration-500 [rotate:var(--r)] group-hover:[rotate:0deg] ${small ? "h-11 w-11 rounded-[14px]" : "h-[var(--s)] w-[var(--s)] rounded-[22px]"}`} style={{ "--r": `${rot}deg`, "--s": `${size}px` } as CSSProperties}>
        <Icon aria-hidden="true" className="h-[46%] w-[46%]" style={color ? { color } : undefined} />
      </div>
      {!small && <span dir="ltr" className="nc-mono pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[11px] font-medium uppercase text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">{name}</span>}
    </div>
  );
}

/** The tiles for the table: placed absolutely in its positioned box on wide screens, a row on a phone. */
export function ReachTools() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const pops = gsap.utils.toArray<HTMLElement>("[data-pop]", el.parentElement ?? el).filter((n) => n.offsetParent !== null);
    gsap.set(pops, { autoAlpha: 0, scale: 0.2 });
    const tl = gsap.timeline({ paused: true }).to(pops, { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(1.8)", stagger: { each: 0.07, from: "random" } });
    ScrollTrigger.create({ trigger: el.parentElement ?? el, start: "top 70%", once: true, onEnter: () => tl.play() });
    gsap.utils.toArray<HTMLElement>("[data-bob]", el.parentElement ?? el).forEach((bob, i) => {
      gsap.to(bob, { y: i % 2 ? 8 : -8, rotation: i % 3 ? 2.5 : -2.5, duration: 2.1 + (i % 4) * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true, delay: i * 0.15 });
    });
  }, { scope: root });

  return (
    <>
      <span ref={root} hidden />
      {TOOLS.map((tool) => (
        <div key={tool.name} data-par={tool.par} data-rot={tool.rot / 2} aria-hidden="true" className={`absolute z-10 max-md:hidden ${tool.pos}`}>
          <div data-pop=""><div data-bob=""><Tile tool={tool} /></div></div>
        </div>
      ))}
    </>
  );
}

/** The same tools as a row under the heading: what a phone shows, and the list a screen reader reads. */
export function ReachToolsRow({ label }: { label: string }) {
  return (
    <ul aria-label={label} className="relative z-20 mt-7 flex flex-wrap gap-2.5 md:sr-only">
      {TOOLS.map((tool) => <li key={tool.name} aria-label={tool.name} data-pop=""><Tile tool={tool} small /></li>)}
    </ul>
  );
}
