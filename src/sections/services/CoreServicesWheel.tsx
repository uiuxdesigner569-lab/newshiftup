import { useRef, useState, type ComponentType } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type Item = { icon: ComponentType<{ className?: string }>; name: string; desc: string };
type Copy = { eyebrow: string; headingTop: string; headingBottom: string; lede: string };

const ORANGE = "#FF6B35";
const PURPLE = "#713DAD";
const GRAD = `linear-gradient(135deg, ${ORANGE}, ${PURPLE})`;
const n2 = (i: number) => String(i).padStart(2, "0");

/**
 * "Our Core Services" — the service names sit on a 3D picker wheel that turns
 * with the scroll while the section is pinned. The service in the middle is
 * described on a detail card beside the wheel.
 */
export function CoreServicesWheel({ copy, items }: { copy: Copy; items: Item[] }) {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>(".wh-row");
      const rowH = () => rows[0]?.offsetHeight || 80;
      const paint = (off: number) => {
        const h = rowH();
        rows.forEach((r, i) => {
          const d = i - off;
          const ad = Math.abs(d);
          gsap.set(r, {
            y: d * h,
            rotateX: -d * 20,
            opacity: Math.max(0, 1 - ad * 0.24),
            scale: 1 - Math.min(ad, 4) * 0.06,
            color: ad < 0.5 ? "#fff" : "rgba(255,255,255,.5)",
          });
        });
      };
      paint(0);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${items.length * window.innerHeight * 0.3}`,
        pin: true,
        scrub: reduced ? true : 0.5,
        refreshPriority: 1,
        onRefresh: (s) => paint(s.progress * (items.length - 1)),
        onUpdate: (s) => {
          const off = s.progress * (items.length - 1);
          paint(off);
          const i = Math.round(off);
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i);
          }
        },
      });
      return () => st.kill();
    },
    { scope: root },
  );

  // Detail card: swap its content in, fill the segment bar, turn the watermark.
  useGSAP(
    () => {
      const c = card.current!;
      gsap.fromTo(
        c.querySelectorAll(".wc-in"),
        { y: 22, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
        },
      );
      gsap.fromTo(
        c.querySelector(".wc-icon"),
        { scale: 0.5, rotate: -45 },
        { scale: 1, rotate: 0, duration: 0.7, ease: "back.out(1.8)" },
      );
      gsap.fromTo(
        c.querySelector(".wc-mark"),
        { rotate: -25, scale: 0.85, opacity: 0 },
        { rotate: -12, scale: 1, opacity: 1, duration: 1, ease: "power3.out" },
      );
    },
    { scope: card, dependencies: [active], revertOnUpdate: true },
  );

  const A = items[active];
  const Icon = A.icon;

  return (
    <section
      ref={root}
      className="relative h-[100svh] overflow-hidden border-y border-border bg-card/20"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] blur-[140px]"
        style={{ background: GRAD }}
        aria-hidden="true"
      />
      <div className="container relative mx-auto flex h-full flex-col justify-center gap-6 px-6 py-20 lg:grid lg:grid-cols-[0.75fr_1.4fr_0.95fr] lg:items-center lg:gap-10 lg:px-20 lg:py-0">
        <header>
          <div className="mb-5 flex items-center gap-3 text-accent">
            <span className="h-px w-10 bg-current" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.4em]">{copy.eyebrow}</span>
          </div>
          <h2 className="text-4xl font-black leading-[0.92] tracking-tighter md:text-6xl xl:text-7xl">
            <span className="block">{copy.headingTop}</span>
            <span className="text-gradient block">{copy.headingBottom}</span>
          </h2>
          <p className="mt-6 hidden max-w-xs text-base leading-relaxed text-muted-foreground xl:block">
            {copy.lede}
          </p>
        </header>

        {/* Wheel */}
        <div
          className="relative h-[34vh] lg:h-[70vh]"
          style={{
            perspective: "900px",
            maskImage: "linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)",
            WebkitMaskImage:
              "linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent)",
          }}
          aria-hidden="true"
        >
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-16 -translate-y-1/2 rounded-2xl border border-white/10 bg-white/[0.03] md:h-20" />
          {items.map((it, i) => (
            <div
              key={i}
              className="wh-row absolute inset-x-0 top-1/2 -mt-8 flex h-16 items-center justify-center whitespace-nowrap text-center font-black tracking-tight md:-mt-10 md:h-20"
              style={{ fontSize: "clamp(1.2rem, 2.1vw, 2.3rem)", transformStyle: "preserve-3d" }}
            >
              {it.name}
            </div>
          ))}
        </div>

        {/* Detail card */}
        <div
          className="rounded-[30px] p-px"
          style={{
            background: `linear-gradient(160deg, ${ORANGE}66, rgba(255,255,255,.08) 40%, ${PURPLE}66)`,
          }}
        >
          <div
            ref={card}
            className="relative overflow-hidden rounded-[29px] bg-[#0c0c0c] p-6 md:p-8"
            aria-live="polite"
          >
            <div
              className="pointer-events-none absolute -top-24 end-[-4rem] h-56 w-56 rounded-full opacity-30 blur-[70px]"
              style={{ background: active % 2 ? PURPLE : ORANGE }}
              aria-hidden="true"
            />
            <Icon
              className="wc-mark pointer-events-none absolute -bottom-10 end-[-2.5rem] size-52 text-white/[0.04]"
              aria-hidden="true"
            />

            <div className="relative flex items-start justify-between">
              <span
                className="wc-icon inline-flex size-14 items-center justify-center rounded-2xl shadow-[0_10px_30px_rgba(113,61,173,.45)] md:size-16"
                style={{ background: GRAD }}
              >
                <Icon className="size-6 text-white md:size-7" aria-hidden="true" />
              </span>
              <span className="wc-in flex items-baseline gap-1 font-black leading-none" dir="ltr">
                <span
                  className="text-4xl md:text-5xl"
                  style={{
                    backgroundImage: GRAD,
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {n2(active + 1)}
                </span>
                <span className="text-sm text-white/35">/ {n2(items.length)}</span>
              </span>
            </div>

            <h3 className="wc-in relative mt-7 text-2xl font-black leading-tight tracking-tight md:text-3xl">
              {A.name}
            </h3>
            <p className="wc-in relative mt-3 min-h-[4.5rem] text-sm leading-relaxed text-white/65 md:text-base">
              {A.desc}
            </p>

            <div className="relative mt-7 flex gap-1.5" aria-hidden="true">
              {items.map((_, i) => (
                <span
                  key={i}
                  className="h-1 rounded-full transition-all duration-500"
                  style={{
                    flex: i === active ? 3 : 1,
                    background: i <= active ? GRAD : "rgba(255,255,255,.12)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Screen readers get the plain list */}
      <ol className="sr-only">
        {items.map((it, i) => (
          <li key={i}>
            {it.name}: {it.desc}
          </li>
        ))}
      </ol>
    </section>
  );
}
