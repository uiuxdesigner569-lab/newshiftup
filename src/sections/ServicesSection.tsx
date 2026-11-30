import { useEffect, useRef, useState } from "react";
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

const PROMPT_COLOR = "#22D3A0";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Caret() {
  return <span className="ms-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-white/70" />;
}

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
  const { t, isRTL } = useI18n();
  const SERVICES = SERVICE_STYLES.map((style, i) => ({
    ...style,
    num: String(i + 1).padStart(2, "0"),
    ...t.servicesSection.items[i],
  }));
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(0);
  const [started, setStarted] = useState(false);

  const s = SERVICES[active];
  const cmd = `shiftup build --service ${s.slug}`;
  const total = cmd.length + s.desc.length;

  // Light one-time reveal, and start typing once the section is in view.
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
      gsap.from(".svc-term", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
      });
    },
    { scope: sectionRef, dependencies: [isRTL], revertOnUpdate: true },
  );

  // Typewriter: restarts whenever the hovered service changes.
  useEffect(() => {
    if (!started) return;
    if (reducedMotion()) {
      setTyped(total);
      return;
    }
    setTyped(0);
    const id = setInterval(() => {
      setTyped((n) => {
        if (n >= total) {
          clearInterval(id);
          return n;
        }
        return n + 2;
      });
    }, 16);
    return () => clearInterval(id);
  }, [active, started, total]);

  const cmdShown = cmd.slice(0, Math.min(typed, cmd.length));
  const descShown = s.desc.slice(0, Math.max(0, typed - cmd.length));
  const done = typed >= total;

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
          {/* ── Service list: hover (or tap) to run ── */}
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
                    className={`svc-row flex items-center gap-3 !rounded-none border-b border-white/[0.06] py-3 text-start outline-none transition-colors focus-visible:bg-white/[0.04] ${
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

          {/* ── Terminal ── */}
          <div className="svc-term overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0d] shadow-[0_40px_120px_-40px_rgba(113,61,173,.45)]">
            <div
              className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3"
              dir="ltr"
            >
              <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
              <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
              <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              <span className="ms-3 font-mono text-xs text-white/35">shiftup — zsh</span>
            </div>
            <div
              className="min-h-[360px] p-6 font-mono text-sm leading-7 md:p-8"
              aria-live="polite"
            >
              <p dir="ltr" className="text-white/80">
                <span style={{ color: PROMPT_COLOR }}>~/shiftup</span>{" "}
                <span className="text-white/40">$</span> {cmdShown}
                {typed < cmd.length && <Caret />}
              </p>
              {typed >= cmd.length && (
                <>
                  <p className="mt-2 font-sans font-bold" style={{ color: s.color }}>
                    <span dir="ltr">✓</span> {s.name}
                  </p>
                  <p className="mt-1 font-sans text-[15px] leading-7 text-white/65">
                    {descShown}
                    {!done && <Caret />}
                  </p>
                </>
              )}
              {done && (
                <>
                  <p dir="ltr" className="mt-4 text-white/35">
                    stack:{" "}
                    <span className="text-white/70" dir="auto">
                      [{s.tags.join(", ")}]
                    </span>
                  </p>
                  <p dir="ltr" className="mt-1 text-white/35">
                    status: <span style={{ color: PROMPT_COLOR }}>ready to ship</span>
                  </p>
                  <p dir="ltr" className="mt-4 text-white/80">
                    <span style={{ color: PROMPT_COLOR }}>~/shiftup</span>{" "}
                    <span className="text-white/40">$</span> <Caret />
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
        <ViewAll label={t.servicesSection.viewAll} className="mt-8 inline-flex lg:hidden" />
      </div>
    </section>
  );
}
