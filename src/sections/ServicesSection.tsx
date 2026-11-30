import { useRef, useState, useEffect, useCallback, forwardRef, type MutableRefObject } from "react";
import { gsap } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { Globe, Smartphone, Monitor, Wand2, TestTube2, Lightbulb, Wrench, Glasses, Boxes, Brain } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import type { LucideIcon } from "lucide-react";
import { ArrowForward } from "@/components/DirectionalIcon";
import { useI18n, interpolate } from "@/i18n";
import { useDirSign, startOrigin, mirrorX } from "@/lib/rtl";
import { SectionHeading } from "@/components/SectionHeading";


interface Service {
  icon: LucideIcon;
  name: string;
  shortName: string;
  desc: string;
  num: string;
  color: string;
  tags: string[];
}

/** Visual metadata only — names, descriptions and tags come from the dictionary. */
const SERVICE_STYLES = [
  { icon: Globe,      num: "01", color: "#4B9CD3" },
  { icon: Smartphone, num: "02", color: "#7B61FF" },
  { icon: Monitor,    num: "03", color: "#713DAD" },
  { icon: Wand2,      num: "04", color: "#713DAD" },
  { icon: TestTube2,  num: "05", color: "#713DAD" },
  { icon: Lightbulb,  num: "06", color: "#FF4E8E" },
  { icon: Wrench,     num: "07", color: "#22D3A0" },
  { icon: Glasses,    num: "08", color: "#9B7FE8" },
  { icon: Boxes,      num: "09", color: "#4B9CD3" },
  { icon: Brain,      num: "10", color: "#713DAD" },
];

export const ServicesSection = forwardRef<HTMLElement, {}>(function ServicesSection(props, ref) {
  const { t, isRTL } = useI18n();
  const dirSign = useDirSign();
  const SERVICES: Service[] = SERVICE_STYLES.map((style, i) => ({
    ...style,
    ...t.servicesSection.items[i],
  }));
  const sectionRef    = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  // Mobile-only accordion: tapping a row opens its content below it.
  const [expanded, setExpanded] = useState<number | null>(0);
  const isAnimating   = useRef(false);
  const isInit        = useRef(false);

  // Merge internal ref with forwarded ref
  const setSectionRef = useCallback((node: HTMLElement | null) => {
    sectionRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      (ref as MutableRefObject<HTMLElement | null>).current = node;
    }
  }, [ref]);

  // Preview panel content refs
  const previewWrapRef  = useRef<HTMLDivElement>(null);
  const previewBgRef    = useRef<HTMLDivElement>(null);
  const previewNumRef   = useRef<HTMLDivElement>(null);
  const previewIconRef  = useRef<HTMLDivElement>(null);
  const previewTitleRef = useRef<HTMLDivElement>(null);
  const previewDescRef  = useRef<HTMLDivElement>(null);
  const previewTagsRef  = useRef<HTMLDivElement>(null);

  // Row refs (for hover + indicator)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  // ── Animate preview in when `active` changes ──────────────────────────
  useEffect(() => {
    if (!isInit.current) { isInit.current = true; return; }
    const els = [previewNumRef.current, previewIconRef.current, previewTitleRef.current, previewDescRef.current, previewTagsRef.current];
    gsap.fromTo(els,
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity" },
    );
  }, [active]);

  // ── Row hover — GSAP-driven for elastic returns ────────────────────────
  const onRowEnter = useCallback((i: number) => {
    const row = rowRefs.current[i];
    if (!row) return;
    gsap.to(row.querySelector(".svc-row-num"),    { color: SERVICES[i].color, duration: 0.25 });
    gsap.to(row.querySelector(".svc-row-name"),   { x: 6 * dirSign, duration: 0.3, ease: "power2.out" });
    gsap.to(row.querySelector(".svc-row-line"),   { scaleX: 1, duration: 0.5, ease: "power3.out" });
    gsap.to(row.querySelector(".svc-row-arrow"),  { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" });
  }, []);

  const onRowLeave = useCallback((i: number) => {
    const row = rowRefs.current[i];
    if (!row) return;
    const isActive = i === active;
    gsap.to(row.querySelector(".svc-row-num"),   { color: isActive ? SERVICES[i].color : "rgba(255,255,255,0.2)", duration: 0.35 });
    gsap.to(row.querySelector(".svc-row-name"),  { x: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
    gsap.to(row.querySelector(".svc-row-line"),  { scaleX: 0, duration: 0.4, ease: "power2.in" });
    gsap.to(row.querySelector(".svc-row-arrow"), { opacity: 0, x: -6 * dirSign, duration: 0.25 });
  }, [active]);

  // ── Activate a service (with preview panel transition) ─────────────────
  const activateService = useCallback((i: number) => {
    if (i === active || isAnimating.current) return;
    isAnimating.current = true;

    const svc = SERVICES[i];
    const prevColor = SERVICES[active].color;

    // Morph bg bloom immediately
    if (previewBgRef.current) {
      gsap.to(previewBgRef.current, {
        background: `radial-gradient(ellipse 90% 90% at ${mirrorX(40, isRTL)}% 50%, ${svc.color}1a 0%, transparent 70%)`,
        duration: 0.7, ease: "power2.out",
      });
      void prevColor; // suppress unused warning
    }

    // Fade-out old content
    const els = [previewNumRef.current, previewIconRef.current, previewTitleRef.current, previewDescRef.current, previewTagsRef.current];
    gsap.to(els, {
      y: -18, opacity: 0, duration: 0.2, stagger: 0.025, ease: "power2.in",
      onComplete: () => {
        setActive(i); // triggers re-render + useEffect fade-in
        isAnimating.current = false;
      },
    });

    // Row color resets for previous active
    const prevRow = rowRefs.current[active];
    if (prevRow) {
      gsap.to(prevRow.querySelector(".svc-row-num"), { color: "rgba(255,255,255,0.2)", duration: 0.3 });
    }
  }, [active]);

  // ── Scroll-driven entry animations ────────────────────────────────────
  useGSAP(() => {
    if (!sectionRef.current) return;

    // Header
    gsap.from(".svc-eyebrow, .svc-heading, .svc-subtext", {
      y: 36, opacity: 0, duration: 0.9, ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: { trigger: sectionRef.current, start: "top 82%" },
    });

    // Row entries — clip-path wipe (fromTo so initial state is always set by GSAP)
    gsap.fromTo(".svc-row",
      { clipPath: "inset(0 0 100% 0)", y: 10, opacity: 0 },
      {
        clipPath: "inset(0 0 0% 0)", y: 0, opacity: 1,
        duration: 0.55,
        stagger: { each: 0.07, from: "start" },
        ease: "power3.out",
        scrollTrigger: { trigger: ".svc-list", start: "top 84%" },
      },
    );

    // Preview panel entrance — slides in from the reading-end edge
    gsap.from(previewWrapRef.current, {
      opacity: 0, x: 40 * dirSign, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: ".svc-list", start: "top 80%" },
      delay: 0.2,
    });

    // CTA
    gsap.from(".svc-cta", {
      opacity: 0, y: 18, duration: 0.6, ease: "power2.out",
      scrollTrigger: { trigger: ".svc-cta", start: "top 92%" },
    });

  }, { scope: sectionRef });

  const s = SERVICES[active];

  return (
    <section
      ref={setSectionRef}
      id="services"
      className="py-28 bg-[#050505] relative overflow-hidden"
      data-testid="section-services"
    >
      {/* Ambient bloom */}
      <div className="absolute top-0 end-0 w-[700px] h-[700px] rounded-full blur-[280px] opacity-[0.04] pointer-events-none"
        style={{ background: "radial-gradient(circle, #713DAD 0%, #713DAD 50%, transparent 80%)" }} />

      <div className="container mx-auto px-6 lg:px-20 md:px-12 relative z-10">

        {/* ── Header ── */}
        <div className="mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow={t.headings.services.eyebrow} lead={t.headings.services.lead} accent={t.headings.services.accent} />
          <p className="svc-subtext text-white/35 max-w-[260px] text-sm leading-relaxed md:pb-4">
            {t.servicesSection.subtext}
          </p>
        </div>

        {/* ── Body: list + preview ── */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-stretch">

          {/* LEFT — interactive service list */}
          <div className="svc-list lg:w-[46%] flex flex-col relative">
            {SERVICES.map((svc, i) => (
              <div
                key={i}
                ref={el => { rowRefs.current[i] = el; }}
                className="svc-row group relative py-5 cursor-pointer select-none border-b border-white/[0.06] last:border-b-0"
                onMouseEnter={() => { onRowEnter(i); activateService(i); }}
                onMouseLeave={() => onRowLeave(i)}
                onClick={() => {
                  activateService(i);
                  setExpanded(prev => (prev === i ? null : i));
                }}
              >
                {/* Active accent on the reading-start edge */}
                {i === active && (
                  <div
                    className="absolute start-0 top-0 bottom-0 w-[2px] rounded-full"
                    style={{ background: `linear-gradient(to bottom, transparent, ${svc.color}, transparent)` }}
                  />
                )}

                <div className="flex items-center gap-5 ps-5">
                  {/* Number */}
                  <span
                    className="svc-row-num text-xs font-black tracking-widest tabular-nums flex-shrink-0 transition-colors duration-300"
                    style={{ color: i === active ? svc.color : "rgba(255,255,255,0.2)" }}
                  >
                    {svc.num}
                  </span>

                  {/* Name */}
                  <span
                    className="svc-row-name flex-1 font-bold text-white leading-none"
                    style={{ fontSize: "clamp(1rem, 2vw, 1.3rem)" }}
                  >
                    {svc.name}
                  </span>

                  {/* Tag (hidden on small mobile) */}
                  <span
                    className="hidden sm:block text-[10px] font-medium tracking-widest uppercase flex-shrink-0"
                    style={{ color: i === active ? svc.color + "cc" : "rgba(255,255,255,0.15)" }}
                  >
                    {svc.tags[0]}
                  </span>

                  {/* Arrow */}
                  <div className="svc-row-arrow opacity-0 -translate-x-1.5 rtl:translate-x-1.5 flex-shrink-0">
                    <ArrowForward size={14} style={{ color: svc.color }} />
                  </div>
                </div>

                {/* Bottom line reveal — grows from the reading-start edge */}
                <div
                  className="svc-row-line absolute bottom-0 start-0 end-0 h-[1px] origin-left rtl:origin-right scale-x-0"
                  style={{
                    background: `linear-gradient(${isRTL ? "270deg" : "90deg"}, ${svc.color}, transparent)`,
                  }}
                />

                {/* Mobile accordion content — expands under the tapped row */}
                <div
                  className={`lg:hidden overflow-hidden transition-all duration-500 ease-out ${
                    expanded === i ? "max-h-[520px] opacity-100 mt-4" : "max-h-0 opacity-0"
                  }`}
                >
                  <div
                    className="rounded-2xl border p-5 ms-5"
                    style={{ borderColor: `${svc.color}26`, background: `${svc.color}0a` }}
                  >
                    <div className="mb-4 inline-flex rounded-xl border p-2.5"
                      style={{ borderColor: `${svc.color}30`, background: `${svc.color}12` }}>
                      <svc.icon className="h-5 w-5" style={{ color: svc.color }} />
                    </div>
                    <p className="text-sm font-light leading-relaxed text-white/55">{svc.desc}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {svc.tags.map(tag => (
                        <span
                          key={tag}
                          className="rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide"
                          style={{ borderColor: `${svc.color}30`, color: `${svc.color}cc`, background: `${svc.color}0e` }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <Link
                      href="/services"
                      onClick={e => e.stopPropagation()}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold"
                      style={{ color: svc.color }}
                    >
                      {interpolate(t.servicesSection.explore, { name: svc.shortName })}
                      <ArrowForward size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* CTA below list */}
            <div className="svc-cta mt-10 ps-5">
              <Link
                href="/services"
                className="inline-flex items-center gap-2.5 text-sm font-bold text-white/40 hover:text-white/80 transition-colors duration-300 group/link"
              >
                {t.servicesSection.viewAll}
                <ArrowForward size={13} className="group-hover/link:translate-x-1.5 rtl:group-hover/link:-translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>

          {/* RIGHT — animated preview panel */}
          <div
            ref={previewWrapRef}
            className="lg:w-[54%] hidden lg:flex"
          >
            <div
              className="w-full rounded-3xl border border-white/[0.07] relative overflow-hidden flex flex-col justify-between"
              style={{
                background: "rgba(6,6,6,0.72)",
                backdropFilter: "blur(12px)",
                minHeight: 480,
              }}
            >
              {/* Morphing bg bloom */}
              <div
                ref={previewBgRef}
                className="absolute inset-0 pointer-events-none transition-none"
                style={{ background: `radial-gradient(ellipse 90% 90% at 40% 50%, ${s.color}1a 0%, transparent 70%)` }}
              />

              {/* Top color line */}
              <div className="absolute top-0 inset-x-0 h-[1.5px]"
                style={{ background: `linear-gradient(90deg, transparent, ${s.color}80, transparent)` }} />

              {/* Content */}
              <div className="relative z-10 p-10 flex-1 flex flex-col">

                {/* Ghost number */}
                <div
                  ref={previewNumRef}
                  className="absolute top-6 end-8 font-black leading-none select-none pointer-events-none"
                  style={{
                    fontSize: "9rem",
                    color: "transparent",
                    WebkitTextStroke: `1px ${s.color}18`,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.04em",
                  }}
                >
                  {s.num}
                </div>

                {/* Icon */}
                <div
                  ref={previewIconRef}
                  className="mb-8 inline-flex"
                >
                  <div
                    className="p-4 rounded-2xl border"
                    style={{ borderColor: `${s.color}30`, background: `${s.color}12` }}
                  >
                    <s.icon className="w-7 h-7" style={{ color: s.color }} />
                  </div>
                </div>

                {/* Title */}
                <h3
                  ref={previewTitleRef}
                  className="font-black tracking-tighter leading-[1.0] text-white mb-5"
                  style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)" }}
                >
                  {s.name}
                </h3>

                {/* Description */}
                <p
                  ref={previewDescRef}
                  className="text-white/50 text-base leading-relaxed font-light max-w-md mb-8"
                >
                  {s.desc}
                </p>

                {/* Tags */}
                <div ref={previewTagsRef} className="flex flex-wrap gap-2 mt-auto">
                  {s.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-xs font-bold tracking-wide border"
                      style={{ borderColor: `${s.color}30`, color: `${s.color}cc`, background: `${s.color}0e` }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom CTA */}
              <div className="relative z-10 px-10 pb-8">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 text-sm font-bold group/link"
                  style={{ color: s.color }}
                >
                  {interpolate(t.servicesSection.explore, { name: s.shortName })}
                  <ArrowForward size={13} className="group-hover/link:translate-x-1.5 rtl:group-hover/link:-translate-x-1.5 transition-transform duration-300" />
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
});
