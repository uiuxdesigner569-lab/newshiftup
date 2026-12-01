import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { Link } from "@/lib/router-compat";
import { ArrowForward } from "@/components/DirectionalIcon";
import { useI18n } from "@/i18n";
import { SectionHeading } from "@/components/SectionHeading";

/** Visual metadata only — names, descriptions and tags come from the dictionary. */
const SERVICE_STYLES = [
  { slug: "web", color: "#4B9CD3" },
  { slug: "mobile", color: "#7B61FF" },
  { slug: "desktop", color: "#9B6BD6" },
  { slug: "ui-ux", color: "#E0752D" },
  { slug: "testing", color: "#FF6B35" },
  { slug: "consultancy", color: "#FF4E8E" },
  { slug: "maintenance", color: "#22D3A0" },
  { slug: "ar", color: "#9B7FE8" },
  { slug: "vr", color: "#4B9CD3" },
  { slug: "ai", color: "#9B6BD6" },
];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Resting tilt of each dropped word, so the pile looks tossed rather than set. */
const TILTS = [-7, 5, -3, 8, -5, 4, -8, 3];

function ViewAll({ label, className }: { label: string; className: string }) {
  return (
    <Link
      href="/services"
      className={`group/link items-center gap-2 text-sm font-bold text-white/60 transition-colors hover:text-white ${className}`}
    >
      {label}
      <ArrowForward className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1 rtl:group-hover/link:-translate-x-1" />
    </Link>
  );
}

export function ServicesSection() {
  const { t, isRTL, lang } = useI18n();
  const SERVICES = SERVICE_STYLES.map((style, i) => ({
    ...style,
    num: String(i + 1).padStart(2, "0"),
    ...t.servicesSection.items[i],
  }));
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);

  const s = SERVICES[active];
  const words = [
    { key: "name", text: s.name, kind: "name" as const },
    ...s.tags.map((tag) => ({ key: tag, text: tag, kind: "tag" as const })),
    { key: "num", text: s.num, kind: "num" as const },
  ];

  // Light one-time reveal for the list; the words start dropping once in view.
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 70%",
        once: true,
        onEnter: () => setStarted(true),
      });
      if (reducedMotion()) return;
      gsap.from(".svc-row", {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
      });
    },
    { scope: sectionRef, dependencies: [isRTL], revertOnUpdate: true },
  );

  // Drop the hovered service's words from the top; they bounce and settle in a pile.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const els = stage.querySelectorAll<HTMLElement>(".svc-word");
    if (!started) {
      gsap.set(els, { opacity: 0 });
      return;
    }
    if (reducedMotion()) {
      gsap.set(els, { opacity: 1, y: 0 });
      return;
    }
    const tween = gsap.fromTo(
      els,
      { y: -(stage.offsetHeight + 80), opacity: 1 },
      { y: 0, duration: 1, ease: "bounce.out", stagger: { each: 0.09, from: "end" } },
    );
    return () => {
      tween.kill();
    };
  }, [active, started, lang]);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative overflow-hidden bg-[#050505] py-24 md:py-28"
      data-testid="section-services"
    >
      <div className="container relative z-10 mx-auto px-6 md:px-12 lg:px-20">
        {/* ── Header ── */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={t.headings.services.eyebrow}
            lead={t.headings.services.lead}
            accent={t.headings.services.accent}
          />
          <p className="max-w-xs text-sm leading-relaxed text-white/45 md:text-end">
            {t.servicesSection.subtext}
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          {/* ── Service list: hover (or tap) to drop its words ── */}
          <div>
            <div className="grid grid-cols-2 gap-x-4 lg:grid-cols-1">
              {SERVICES.map((x, i) => {
                const on = i === active;
                return (
                  <button
                    key={x.slug}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className={`svc-row flex items-center gap-3 !rounded-none border-b border-white/[0.06] py-3 text-start outline-none transition-colors ${
                      on ? "text-white" : "text-white/40 hover:text-white/75"
                    }`}
                  >
                    <span
                      className="w-8 shrink-0 font-mono text-xs"
                      style={{ color: on ? x.color : undefined }}
                      dir="ltr"
                    >
                      {on ? ">" : " "} {x.num}
                    </span>
                    <span className="text-sm font-bold md:text-base">{x.name}</span>
                  </button>
                );
              })}
            </div>
            <ViewAll label={t.servicesSection.viewAll} className="mt-8 hidden lg:inline-flex" />
          </div>

          {/* ── Stage: the service's name, stack and number fall and pile up ── */}
          <div
            ref={stageRef}
            className="relative h-[250px] overflow-hidden border-b border-white/20 lg:h-auto lg:min-h-[420px]"
            aria-live="polite"
          >
            <p className="sr-only">
              {s.name}. {s.desc}
            </p>
            <div
              key={`${lang}-${active}`}
              className="absolute inset-x-0 bottom-0 flex flex-wrap-reverse items-end justify-center gap-x-1 px-4 pb-3 md:pb-4"
              aria-hidden
            >
              {words.map((w, i) => (
                <span key={w.key} className="svc-word inline-block max-w-full">
                  <span
                    className={`inline-block max-w-full transition-[translate] duration-200 hover:-translate-y-1.5 ${
                      w.kind === "name"
                        ? "rounded-[28px] px-7 py-4 text-center text-[clamp(1.5rem,3.1vw,3rem)] font-black leading-tight text-black md:px-10 md:py-5 xl:rounded-full xl:py-6 xl:whitespace-nowrap"
                        : w.kind === "tag"
                          ? "whitespace-nowrap rounded-full border-2 border-white/80 px-5 py-2.5 text-[clamp(1rem,1.9vw,1.75rem)] font-bold text-white md:px-8 md:py-4"
                          : "whitespace-nowrap rounded-full bg-white px-5 py-3 font-mono text-[clamp(1.25rem,2.2vw,2.25rem)] font-black text-black md:px-6 md:py-4"
                    }`}
                    style={{
                      background: w.kind === "name" ? s.color : undefined,
                      transform: `rotate(${TILTS[(i + active) % TILTS.length] * (w.kind === "name" ? 0.4 : 1)}deg)`,
                    }}
                    dir={w.kind === "num" ? "ltr" : undefined}
                  >
                    {w.text}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <ViewAll label={t.servicesSection.viewAll} className="mt-8 inline-flex lg:hidden" />
      </div>
    </section>
  );
}
