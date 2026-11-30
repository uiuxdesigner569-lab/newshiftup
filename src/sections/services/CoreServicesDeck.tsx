import { useRef, type ComponentType } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

type Item = { icon: ComponentType<{ className?: string }>; name: string; desc: string };
type Copy = { eyebrow: string; headingTop: string; headingBottom: string; lede: string };

const GRAD = "linear-gradient(135deg, #FF6B35, #713DAD)";
const n2 = (i: number) => String(i + 1).padStart(2, "0");

/**
 * "Our Core Services" — the cards start as one stacked deck in the middle of
 * the pinned section and deal out into a 5 × 2 grid as the page scrolls.
 * Small screens skip the pin and just reveal the grid.
 */
export function CoreServicesDeck({ copy, items }: { copy: Copy; items: Item[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const grid = root.current!.querySelector(".deck-grid") as HTMLElement;
        const cards = gsap.utils.toArray<HTMLElement>(".deck-card");
        cards.forEach((c, i) => (c.style.zIndex = String(items.length - i)));
        const delta = (el: HTMLElement) => {
          const g = grid.getBoundingClientRect();
          const r = el.getBoundingClientRect();
          return {
            x: g.left + g.width / 2 - (r.left + r.width / 2),
            y: g.top + g.height / 2 - (r.top + r.height / 2),
          };
        };

        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "+=160%",
              pin: true,
              scrub: 0.8,
              refreshPriority: 1,
              invalidateOnRefresh: true,
            },
          })
          .from(cards, {
            x: (_i, el) => delta(el).x,
            y: (_i, el) => delta(el).y,
            rotate: (i) => (i - items.length / 2) * 3.2,
            scale: 0.92,
            ease: "power2.inOut",
            stagger: { each: 0.04, from: "end" },
            duration: 1,
          })
          .from(".deck-desc", { opacity: 0, duration: 0.3 }, 0.75);

        return () => cards.forEach((c) => (c.style.zIndex = ""));
      });

      mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
        gsap.from(".deck-card", {
          y: 40,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.06,
          scrollTrigger: { trigger: ".deck-grid", start: "top 85%" },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative overflow-hidden border-y border-border bg-card/20 py-24 md:flex md:h-[100svh] md:flex-col md:justify-center md:py-0"
    >
      <div className="container mx-auto px-6 lg:px-20">
        <header className="mx-auto mb-10 text-center md:mb-[clamp(1.5rem,4vh,3rem)]">
          <div className="mb-6 flex items-center justify-center gap-3 text-accent">
            <span className="h-px w-10 bg-current" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.4em]">{copy.eyebrow}</span>
            <span className="h-px w-10 bg-current" aria-hidden="true" />
          </div>
          <h2 className="text-5xl font-black leading-[0.92] tracking-tighter md:text-[clamp(3rem,7vh,4.5rem)]">
            <span className="block">{copy.headingTop}</span>
            <span className="text-gradient block">{copy.headingBottom}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground [@media(max-height:760px)]:md:hidden">
            {copy.lede}
          </p>
        </header>

        <ol className="deck-grid grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5 md:gap-4">
          {items.map((it, i) => {
            const Icon = it.icon;
            return (
              <li
                key={i}
                className="deck-card relative flex min-h-[160px] flex-col justify-between rounded-[22px] border border-white/10 bg-[#0d0d0d] p-5 shadow-[0_20px_50px_rgba(0,0,0,.6)] md:min-h-[clamp(160px,24vh,225px)]"
              >
                <div className="flex items-start justify-between">
                  <span
                    className="inline-flex size-10 items-center justify-center rounded-full"
                    style={{ background: GRAD }}
                  >
                    <Icon className="size-4 text-white" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-white/40" dir="ltr">
                    {n2(i)}
                  </span>
                </div>
                <div>
                  <h3 className="mt-4 text-base font-bold leading-tight tracking-tight md:text-lg">
                    {it.name}
                  </h3>
                  <p className="deck-desc mt-1.5 text-xs leading-relaxed text-white/55">
                    {it.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
