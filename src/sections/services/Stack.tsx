import { useRef, type CSSProperties } from "react";
import type { IconType } from "react-icons";
import { SiDocker, SiFigma, SiFirebase, SiKotlin, SiNextdotjs, SiNodedotjs, SiPostgresql, SiReact, SiSwift, SiTypescript } from "react-icons/si";
import { useI18n } from "@/i18n";
import { ORANGE, ScrollTrigger, SectionTag, Split, gsap, prefersReduced, useGSAP } from "@/sections/home-new/shared";

/**
 * The tools we build with: the logos of the design tool and the languages and platforms we use, as tiles floating
 * round the heading. They burst out from behind the heading when the section comes in, then keep bobbing, drift
 * with the scroll at their own depth and lean away from the pointer. Pointing at one lifts it and shows its name
 * in its own colour. On a phone they sit in a loose cluster under the heading.
 */

type Tool = { name: string; Icon: IconType; color: string; x: number; y: number; size: number; rot: number; depth: number };
const TOOLS: Tool[] = [
  { name: "Figma", Icon: SiFigma, color: "#F24E1E", x: 14, y: 20, size: 104, rot: -8, depth: 1.2 },
  { name: "React", Icon: SiReact, color: "#149ECA", x: 80, y: 18, size: 112, rot: 6, depth: 1.6 },
  { name: "TypeScript", Icon: SiTypescript, color: "#3178C6", x: 36, y: 21, size: 72, rot: -4, depth: 0.6 },
  { name: "Node.js", Icon: SiNodedotjs, color: "#5FA04E", x: 63, y: 16, size: 80, rot: 8, depth: 1 },
  { name: "Next.js", Icon: SiNextdotjs, color: "var(--color-black)", x: 6, y: 52, size: 84, rot: 4, depth: 0.8 },
  { name: "Swift", Icon: SiSwift, color: "#F05138", x: 93, y: 49, size: 88, rot: -6, depth: 1.3 },
  { name: "Kotlin", Icon: SiKotlin, color: "#7F52FF", x: 19, y: 85, size: 82, rot: 7, depth: 1.1 },
  { name: "Docker", Icon: SiDocker, color: "#1D63ED", x: 42, y: 92, size: 70, rot: 3, depth: 0.7 },
  { name: "Firebase", Icon: SiFirebase, color: "#F5A100", x: 59, y: 89, size: 76, rot: -7, depth: 0.9 },
  { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1", x: 79, y: 84, size: 96, rot: -5, depth: 1.4 },
];

const WORDS = {
  en: { tag: "Our tools", title: ["Designed and built", "with tools we trust."], note: "From the first frame in Figma to the app in your users' hands, these are the tools we work with every day.", list: "Tools we use" },
  ar: { tag: "أدواتنا", title: ["نصمّم ونبرمج", "بأدوات نثق بها."], note: "من أول شاشة في Figma حتى التطبيق في يد مستخدميك، هذه هي الأدوات التي نعمل بها كل يوم.", list: "الأدوات التي نستخدمها" },
};

export function ServicesStack({ n = 4 }: { n?: number }) {
  const { lang } = useI18n();
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]", el);
    if (prefersReduced()) { gsap.set(tiles, { autoAlpha: 1 }); return; }
    const desk = window.innerWidth >= 768;
    const head = el.querySelector<HTMLElement>("[data-head]")!;

    // Out from behind the heading, each to its own place.
    const burst = gsap.timeline({ paused: true });
    tiles.forEach((tile, i) => {
      const a = head.getBoundingClientRect(), b = tile.getBoundingClientRect();
      const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
      burst.fromTo(tile, { autoAlpha: 0, x: desk ? dx : 0, y: desk ? dy : 40, scale: 0.2, rotation: (i % 2 ? 1 : -1) * 40 },
        { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: 1.1, ease: "back.out(1.4)" }, 0.05 * i);
    });
    ScrollTrigger.create({ trigger: el, start: desk ? "top 62%" : "top 80%", once: true, onEnter: () => burst.play() });

    // A slow bob each, never in step with its neighbours.
    gsap.utils.toArray<HTMLElement>("[data-bob]", el).forEach((bob, i) => {
      gsap.to(bob, { y: i % 2 ? 9 : -9, rotation: i % 3 ? 2.5 : -2.5, duration: 2.2 + (i % 4) * 0.45, ease: "sine.inOut", repeat: -1, yoyo: true, delay: i * 0.17 });
    });
    if (!desk) return;

    // Depth: the scroll carries the nearer tiles further.
    const drifts = gsap.utils.toArray<HTMLElement>("[data-drift]", el);
    drifts.forEach((d) => {
      const k = Number(d.dataset.drift);
      gsap.fromTo(d, { y: 90 * k }, { y: -90 * k, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.7 } });
    });
    // And they lean away from the pointer, the nearer ones more.
    const lean = drifts.map((d) => ({ k: Number(d.dataset.drift), x: gsap.quickTo(d.firstElementChild, "x", { duration: 0.9, ease: "power3.out" }), y: gsap.quickTo(d.firstElementChild, "y", { duration: 0.9, ease: "power3.out" }) }));
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      lean.forEach(({ k, x, y }) => { x(-px * 46 * k); y(-py * 34 * k); });
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });

  const lift = (e: { currentTarget: HTMLElement }, on: boolean) => {
    if (prefersReduced()) return;
    gsap.to(e.currentTarget.querySelector("[data-face]"), { scale: on ? 1.14 : 1, duration: on ? 0.45 : 0.6, ease: on ? "back.out(2.6)" : "elastic.out(1,0.5)", overwrite: "auto" });
  };

  return (
    <section ref={root} className="relative z-10 overflow-hidden px-5 py-20 md:px-12 md:py-0">
      <div className="relative mx-auto max-w-[1400px] md:h-[min(100vh,900px)] md:min-h-[720px]">
        <div data-head="" className="relative z-10 mx-auto max-w-[620px] text-center md:absolute md:inset-0 md:m-auto md:h-fit">
          <div data-reveal="side"><SectionTag n={n}>{w.tag}</SectionTag></div>
          <Split className="nc-tight mt-6 text-[clamp(2.4rem,5.2vw,5rem)] font-medium leading-[1.02]">
            {w.title.map((line, i) => <span key={i} className="block" style={i ? { color: ORANGE } : undefined}>{line}</span>)}
          </Split>
          <p data-reveal="" className="mx-auto mt-5 max-w-[30rem] text-[15px] leading-relaxed text-black/65 md:text-base">{w.note}</p>
        </div>

        <ul aria-label={w.list} className="mt-12 flex flex-wrap justify-center gap-x-4 gap-y-9 md:absolute md:inset-0 md:mt-0 md:block">
          {TOOLS.map(({ name, Icon, color, x, y, size, rot, depth }) => (
            <li key={name} data-drift={depth} className="md:absolute md:left-[var(--x)] md:top-[var(--y)] md:ml-[calc(var(--s)/-2)] md:mt-[calc(var(--s)/-2)]" style={{ "--x": `${x}%`, "--y": `${y}%`, "--s": `${size}px` } as CSSProperties}>
              <div>
                <div data-tile="" style={{ visibility: "hidden" }}>
                  <div data-bob="">
                    <div onMouseEnter={(e) => lift(e, true)} onMouseLeave={(e) => lift(e, false)} className="group relative">
                      <div data-face="" className="flex h-16 w-16 items-center justify-center rounded-[20px] border border-black/10 bg-white text-black shadow-[0_26px_40px_-26px_rgba(0,0,0,.45)] transition-[rotate] duration-500 [rotate:var(--r)] group-hover:[rotate:0deg] md:h-[var(--s)] md:w-[var(--s)] md:rounded-[26px]" style={{ "--r": `${rot}deg` } as CSSProperties}>
                        <Icon aria-hidden="true" className="h-[44%] w-[44%] transition-colors duration-300 group-hover:text-[var(--c)]" style={{ "--c": color } as CSSProperties} />
                      </div>
                      <span className="nc-mono pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium uppercase text-black/55 md:mt-3 md:rounded-full md:bg-black md:px-2.5 md:py-1 md:text-[11px] md:text-white md:opacity-0 md:transition-all md:duration-300 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:-translate-y-1" dir="ltr">{name}</span>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
