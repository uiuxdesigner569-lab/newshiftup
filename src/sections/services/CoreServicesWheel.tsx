import { useRef, useState, type ComponentType } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { ArrowForward } from "@/components/DirectionalIcon";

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
export function CoreServicesWheel({
  copy,
  items,
  ctaLabel,
}: {
  copy: Copy;
  items: Item[];
  ctaLabel: string;
}) {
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
        // Phones: the section is nearly a full screen tall, so pin it just below the
        // fixed navbar instead of centring it (which pushed the heading under the bar).
        start: () => (window.innerWidth < 768 ? "top 88px" : "center center"),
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

  // Detail: swap the text in on every change.
  useGSAP(
    () => {
      gsap.fromTo(
        card.current!.querySelectorAll(".wc-in"),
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
    },
    { scope: card, dependencies: [active], revertOnUpdate: true },
  );

  const A = items[active];

  return (
    <section
      ref={root}
      className="relative overflow-hidden border-y border-border bg-card/20 py-8 md:py-20"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] blur-[140px]"
        style={{ background: GRAD }}
        aria-hidden="true"
      />
      <div className="container relative mx-auto flex flex-col justify-center gap-4 px-6 md:gap-6 lg:grid lg:grid-cols-[0.75fr_1.4fr_0.95fr] lg:items-center lg:gap-10 lg:px-20">
        <header>
          <div className="mb-5 hidden items-center gap-3 text-accent md:flex">
            <span className="h-px w-10 bg-current" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.4em]">{copy.eyebrow}</span>
          </div>
          <h2 className="text-3xl font-black leading-[0.92] tracking-tighter md:text-6xl xl:text-7xl">
            <span className="md:block">{copy.headingTop}</span>{" "}
            <span className="text-gradient md:block">{copy.headingBottom}</span>
          </h2>
          <p className="mt-6 hidden max-w-xs text-base leading-relaxed text-muted-foreground xl:block">
            {copy.lede}
          </p>
        </header>

        {/* Wheel */}
        <div
          className="relative h-[26vh] md:h-[34vh] lg:h-[54vh]"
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

        {/* Detail — editorial, no box */}
        <div ref={card} className="relative" aria-live="polite">
          <div className="flex items-center gap-4">
            <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
            <span className="wc-in font-mono text-sm text-white/50" dir="ltr">
              {n2(active + 1)}
              <span className="text-white/25"> / {n2(items.length)}</span>
            </span>
          </div>
          <h3 className="wc-in mt-4 text-2xl font-black leading-[1.05] tracking-tight md:mt-6 md:text-4xl">
            {A.name}
          </h3>
          <p className="wc-in mt-3 min-h-[4.5rem] max-w-sm text-base leading-relaxed text-white/60 md:mt-4 md:min-h-[5.5rem] md:text-lg">
            {A.desc}
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex items-center gap-2 border-b border-[#FF6B35] pb-1 text-sm font-bold text-[#FF6B35] md:mt-6"
          >
            {ctaLabel}
            <ArrowForward className="size-4" />
          </Link>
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
