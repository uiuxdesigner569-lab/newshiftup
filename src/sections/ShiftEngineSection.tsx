import { SectionHeading } from "@/components/SectionHeading";
import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { ArrowForward } from "@/components/DirectionalIcon";
import { useI18n } from "@/i18n";
import { scrambleCharsFor } from "@/lib/textSplit";
import { mirrorX } from "@/lib/rtl";

/** Visual metadata only — stage copy is index-matched from the dictionary. */
const STAGE_STYLES = [
  { num: "01", color: "#9B5DE5", glow: "rgba(155,93,229,0.18)", symbol: "✦" },
  { num: "02", color: "#4B9CD3", glow: "rgba(75,156,211,0.16)", symbol: "◎" },
  { num: "03", color: "#7B61FF", glow: "rgba(123,97,255,0.16)", symbol: "⊞" },
  { num: "04", color: "#713DAD", glow: "rgba(255,107,53,0.16)", symbol: "◈" },
  { num: "05", color: "#713DAD", glow: "rgba(255,177,0,0.16)", symbol: "⚙" },
  { num: "06", color: "#FF4E8E", glow: "rgba(255,78,142,0.16)", symbol: "◉" },
  { num: "07", color: "#22D3A0", glow: "rgba(34,211,160,0.16)", symbol: "∞" },
];

// ── Text scramble ─────────────────────────────────────────────────────────
/**
 * Scrambles toward `target` one glyph at a time. `chars` is passed in so the
 * intermediate frames use an Arabic glyph set in Arabic — a Latin A–Z scramble
 * under Arabic copy reads as mojibake, not as an effect.
 */
function scrambleText(el: HTMLElement | null, target: string, chars: string, durationMs = 550) {
  if (!el) return;
  let startTime: number | null = null;

  const tick = (ts: number) => {
    if (!startTime) startTime = ts;
    const progress = Math.min((ts - startTime) / durationMs, 1);
    el.textContent = [...target]
      .map((ch, i) => {
        if (ch === "\n" || ch === " ") return ch;
        if (i / target.length < progress) return ch;
        return chars[Math.floor(Math.random() * chars.length)];
      })
      .join("");
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  requestAnimationFrame(tick);
}

// ── Slot-machine number ───────────────────────────────────────────────────
function slotNumber(el: HTMLElement | null, target: string, steps = 14) {
  if (!el) return;
  let count = 0;
  const id = setInterval(() => {
    count++;
    if (count >= steps) {
      el.textContent = target;
      clearInterval(id);
    } else {
      el.textContent = String(Math.floor(Math.random() * 99)).padStart(2, "0");
    }
  }, 28);
}

export function ShiftEngineSection() {
  const { t, isRTL } = useI18n();
  const scrambleChars = scrambleCharsFor(isRTL);
  const STAGES = STAGE_STYLES.map((style, i) => ({ ...style, ...t.engine.stages[i] }));
  const sectionRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const glowBgRef = useRef<HTMLDivElement>(null);

  // Left panel content refs
  const tagRef = useRef<HTMLDivElement>(null);
  const stageMetaRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);

  // Right panel visual refs
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const ghostNumRef = useRef<HTMLDivElement>(null);
  const scrambleNameRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const stageRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const s = STAGES[activeStage];

  // ── Stage transition ──────────────────────────────────────────────────
  const transitionStage = (newIdx: number) => {
    if (newIdx === stageRef.current) return;
    stageRef.current = newIdx;
    const ns = STAGES[newIdx];

    const tl = gsap.timeline();

    // ─ Left panel: blur-fade out then in ─
    tl.to([tagRef.current, stageMetaRef.current, titleRef.current, descRef.current], {
      y: -16,
      opacity: 0,
      filter: "blur(6px)",
      duration: 0.22,
      stagger: 0.03,
      ease: "power2.in",
    });

    // ─ Right panel: flash out ─
    tl.to(
      rightPanelRef.current,
      { opacity: 0.3, scale: 0.97, duration: 0.18, ease: "power2.in" },
      0,
    );

    // ─ Global glow morph (tracks the visual panel, which swaps sides in RTL) ─
    tl.to(
      glowBgRef.current,
      {
        background: `radial-gradient(ellipse 80% 70% at ${mirrorX(65, isRTL)}% 50%, ${ns.glow} 0%, transparent 70%)`,
        duration: 0.8,
        ease: "power2.out",
      },
      0.05,
    );

    // ─ Swap state → React re-render ─
    tl.call(() => setActiveStage(newIdx));

    // ─ Right panel: stage-specific grid color ─
    tl.to(
      gridRef.current,
      {
        backgroundImage: `linear-gradient(${ns.color}07 1px, transparent 1px), linear-gradient(90deg, ${ns.color}07 1px, transparent 1px)`,
        duration: 0.6,
      },
      0.05,
    );

    // ─ Ghost number slot machine ─
    tl.call(() => slotNumber(ghostNumRef.current, ns.num), undefined, 0.1);

    // ─ Scramble the stage name ─
    tl.call(
      () => scrambleText(scrambleNameRef.current, ns.name, scrambleChars, 480),
      undefined,
      0.12,
    );

    // ─ Right panel flash back ─
    tl.to(
      rightPanelRef.current,
      { opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" },
      0.18,
    );

    // ─ Left panel: blur-fade in ─
    tl.from(
      [tagRef.current, stageMetaRef.current, titleRef.current, descRef.current],
      {
        y: 20,
        opacity: 0,
        filter: "blur(6px)",
        duration: 0.45,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "all",
      },
      "-=0.3",
    );

    // ─ Keep the active stage in view: past ~4 stages the strip overflows on
    //   phones, so the highlighted item would otherwise sit off-screen ─
    const activeItem = stripRef.current?.children[newIdx] as HTMLElement | undefined;
    activeItem?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });

    // ─ Stage name strip color updates ─
    gsap.utils.toArray<HTMLElement>(".stage-name-item").forEach((item, i) => {
      const isActive = i === newIdx;
      const isPast = i < newIdx;
      gsap.to(item, {
        opacity: isActive ? 1 : isPast ? 0.4 : 0.18,
        color: isActive ? ns.color : "rgba(255,255,255,0.35)",
        duration: 0.3,
      });
      const pill = item.querySelector(".stage-pill") as HTMLElement | null;
      if (pill)
        gsap.to(pill, {
          width: isActive ? 18 : 3,
          backgroundColor: isActive ? ns.color : "rgba(255,255,255,0.12)",
          duration: 0.3,
        });
    });
  };

  // ── GSAP setup ───────────────────────────────────────────────────────
  useGSAP(
    () => {
      if (!sectionRef.current) return;
      // Heading entrance is handled inside SectionHeading.
      // Initial glow bloom
      gsap.set(glowBgRef.current, {
        background: `radial-gradient(ellipse 80% 70% at ${mirrorX(65, isRTL)}% 50%, ${STAGES[0].glow} 0%, transparent 70%)`,
      });

      // Initial grid color
      gsap.set(gridRef.current, {
        backgroundImage: `linear-gradient(${STAGES[0].color}07 1px, transparent 1px), linear-gradient(90deg, ${STAGES[0].color}07 1px, transparent 1px)`,
      });

      // Ghost number entrance
      gsap.from(ghostNumRef.current, {
        opacity: 0,
        scale: 0.92,
        duration: 1.4,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
      });

      // Scramble name entrance
      gsap.from(scrambleNameRef.current, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
      });

      // ── Scroll-driven stage progression ──
      const isMobile = !window.matchMedia("(min-width: 768px)").matches;
      const scrollH = window.innerHeight * STAGES.length * (isMobile ? 0.5 : 0.7);
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${scrollH}`,
        pin: true,
        scrub: 1.5,
        anticipatePin: 1,
        onUpdate(self) {
          if (progressFillRef.current) {
            gsap.set(progressFillRef.current, { scaleX: self.progress });
          }
          const newStage = Math.min(STAGES.length - 1, Math.floor(self.progress * STAGES.length));
          transitionStage(newStage);
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="shift-engine"
      className="relative h-[100dvh] overflow-hidden"
      style={{ background: "#030305" }}
      data-testid="section-shift-engine"
    >
      {/* Rainbow progress bar */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/[0.04] z-30 overflow-hidden">
        <div
          ref={progressFillRef}
          className="h-full origin-left rtl:origin-right"
          style={{
            transform: "scaleX(0)",
            background:
              "linear-gradient(90deg,#9B5DE5,#4B9CD3,#7B61FF,#713DAD,#713DAD,#FF4E8E,#22D3A0)",
          }}
        />
      </div>

      {/* Ambient glow (morphs per stage) */}
      <div ref={glowBgRef} className="absolute inset-0 pointer-events-none" />

      {/* Grid background (right side) */}
      <div
        ref={gridRef}
        className="absolute top-0 end-0 bottom-0 w-[62%] pointer-events-none"
        style={{ backgroundSize: "56px 56px" }}
      />

      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          backgroundSize: "200px 200px",
        }}
      />

      {/* ── Flow column: header → stage strip → content ── */}
      <div className="relative z-20 flex h-full flex-col pt-20 md:pt-28 pb-8 md:pb-10">
        {/* ── Header bar ── */}
        <div className="container mx-auto px-6 lg:px-20 md:px-14 flex items-end justify-between gap-6">
          <SectionHeading
            eyebrow={t.headings.engine.eyebrow}
            lead={t.headings.engine.lead}
            accent={t.headings.engine.accent}
            size="sm"
            className="min-w-0"
          />
          <Link
            href="/services"
            className="hidden md:inline-flex items-center gap-2 text-[11px] font-bold tracking-wide text-white/25 hover:text-white/60 transition-colors duration-300"
          >
            {t.engine.allServices} <ArrowForward size={11} />
          </Link>
        </div>

        {/* ── Stage strip ── */}
        <div className="mt-4 container mx-auto px-6 lg:px-20 md:px-14 min-w-0">
          <div ref={stripRef} className="flex items-center gap-0 overflow-x-auto scrollbar-none">
            {STAGES.map((st, i) => (
              <div
                key={i}
                className="stage-name-item flex items-center gap-1.5 pe-4 md:pe-5 select-none shrink-0"
                style={{
                  opacity: i === 0 ? 1 : 0.18,
                  color: i === 0 ? STAGES[0].color : "rgba(255,255,255,0.35)",
                }}
              >
                <div
                  className="stage-pill h-[3px] rounded-full flex-shrink-0"
                  style={{
                    width: i === 0 ? 18 : 3,
                    backgroundColor: i === 0 ? STAGES[0].color : "rgba(255,255,255,0.12)",
                  }}
                />
                <span className="text-[8px] md:text-[9px] font-black tracking-[0.3em] uppercase whitespace-nowrap">
                  {st.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Main layout ── */}
        <div className="relative z-10 flex-1 min-h-0 container mx-auto px-6 md:px-14 lg:px-20 flex items-center md:items-start pt-6 md:pt-10">
          {/* LEFT — stage info */}
          <div className="relative z-10 w-full md:w-[44%] min-w-0 flex flex-col gap-4 md:gap-6">
            {/* Tag */}
            <div ref={tagRef}>
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[9px] font-black tracking-[0.4em] uppercase"
                style={{ borderColor: `${s.color}45`, color: s.color, background: `${s.color}10` }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ background: s.color }}
                />
                {s.tag}
              </div>
            </div>

            {/* Stage meta */}
            <div ref={stageMetaRef} className="flex items-center gap-3">
              <span className="text-[10px] font-black tracking-[0.4em] text-white/25 uppercase tabular-nums">
                {s.num}
              </span>
              <div className="w-5 h-px" style={{ background: `${s.color}50` }} />
              <span className="text-[10px] font-black tracking-[0.35em] text-white/25 uppercase">
                {s.name}
              </span>
            </div>

            {/* Title */}
            <div ref={titleRef}>
              <h3
                className="font-black tracking-tighter leading-[0.95] text-white whitespace-pre-line"
                style={{ fontSize: "clamp(2.2rem, 4.8vw, 4.5rem)" }}
              >
                {s.title}
              </h3>
            </div>

            {/* Description */}
            <div ref={descRef}>
              <p
                className="text-white/45 leading-relaxed font-light"
                style={{ fontSize: "clamp(0.88rem, 1.1vw, 1.05rem)", maxWidth: "34ch" }}
              >
                {s.desc}
              </p>
            </div>

            {/* Progress dots */}
            <div className="flex flex-wrap items-center gap-2">
              {STAGES.map((_, i) => (
                <div
                  key={i}
                  className="h-1 rounded-full transition-all duration-500"
                  style={{
                    width: i === activeStage ? 28 : 4,
                    background:
                      i === activeStage
                        ? s.color
                        : i < activeStage
                          ? "rgba(255,255,255,0.22)"
                          : "rgba(255,255,255,0.08)",
                  }}
                />
              ))}
              <span
                dir="ltr"
                className="ms-1.5 text-[9px] font-bold text-white/18 tracking-wider tabular-nums"
              >
                {s.num}/{String(STAGES.length).padStart(2, "0")}
              </span>
            </div>

            {/* Scroll cue — only on first stage */}
            <div
              className="flex items-center gap-2.5 transition-opacity duration-500"
              style={{ opacity: activeStage === 0 ? 1 : 0 }}
            >
              <div className="flex flex-col items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-px rounded-full"
                    style={{
                      height: 5,
                      background: `rgba(255,255,255,${0.06 + i * 0.04})`,
                    }}
                  />
                ))}
              </div>
              <span className="text-[9px] tracking-[0.35em] uppercase text-white/18 font-medium">
                {t.engine.scroll}
              </span>
            </div>
          </div>

          {/* RIGHT — editorial typographic visual */}
          <div
            ref={rightPanelRef}
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden opacity-40 md:pointer-events-auto md:relative md:inset-auto md:z-auto md:w-[56%] md:h-full md:opacity-100"
          >
            {/* ── Giant ghost number watermark ── */}
            <div
              ref={ghostNumRef}
              className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
              style={{
                fontSize: "clamp(10rem, 38vw, 38vw)",
                fontWeight: 900,
                letterSpacing: "-0.08em",
                lineHeight: 1,
                color: "transparent",
                WebkitTextStroke: `1px ${s.color}12`,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {s.num}
            </div>

            {/* ── Horizontal rule ── */}
            <div
              className="absolute left-0 right-0 hidden pointer-events-none md:block"
              style={{
                top: "50%",
                height: 1,
                background: `linear-gradient(90deg, transparent 0%, ${s.color}15 40%, ${s.color}15 60%, transparent 100%)`,
              }}
            />

            {/* ── Central scramble stage name ── */}
            <div className="relative z-10 hidden w-full max-w-full flex-col items-center gap-6 px-8 md:flex">
              {/* Thin accent line above */}
              <div
                className="w-12 h-px"
                style={{
                  background: `linear-gradient(90deg, transparent, ${s.color}60, transparent)`,
                }}
              />

              {/* Scramble stage name — large, tracking, color-tinted */}
              <div
                ref={scrambleNameRef}
                className="font-black select-none text-center max-w-full whitespace-nowrap"
                style={{
                  fontSize: "clamp(1.05rem, 6vw, 3.6rem)",
                  letterSpacing: "0.16em",
                  paddingInlineStart: "0.16em",
                  color: `${s.color}50`,
                  lineHeight: 1.1,
                }}
              >
                {s.name}
              </div>

              {/* Thin accent line below */}
              <div
                className="w-12 h-px"
                style={{
                  background: `linear-gradient(90deg, transparent, ${s.color}60, transparent)`,
                }}
              />
            </div>

            {/* ── Corner accent lines ── */}
            {/* Reading-start corner: the SVG is drawn from its own origin, so the
              two lines swap arms rather than the whole graphic being flipped. */}
            <svg
              className="absolute top-12 start-0 hidden pointer-events-none md:block"
              width="60"
              height="60"
              viewBox="0 0 60 60"
              fill="none"
            >
              {isRTL ? (
                <>
                  <line x1="60" y1="0" x2="0" y2="0" stroke={`${s.color}25`} strokeWidth="1" />
                  <line x1="60" y1="0" x2="60" y2="60" stroke={`${s.color}25`} strokeWidth="1" />
                </>
              ) : (
                <>
                  <line x1="0" y1="0" x2="60" y2="0" stroke={`${s.color}25`} strokeWidth="1" />
                  <line x1="0" y1="0" x2="0" y2="60" stroke={`${s.color}25`} strokeWidth="1" />
                </>
              )}
            </svg>
            {/* Reading-end corner */}
            <svg
              className="absolute bottom-12 end-8 hidden pointer-events-none md:block"
              width="60"
              height="60"
              viewBox="0 0 60 60"
              fill="none"
            >
              {isRTL ? (
                <>
                  <line x1="0" y1="60" x2="60" y2="60" stroke={`${s.color}25`} strokeWidth="1" />
                  <line x1="0" y1="60" x2="0" y2="0" stroke={`${s.color}25`} strokeWidth="1" />
                </>
              ) : (
                <>
                  <line x1="60" y1="60" x2="0" y2="60" stroke={`${s.color}25`} strokeWidth="1" />
                  <line x1="60" y1="60" x2="60" y2="0" stroke={`${s.color}25`} strokeWidth="1" />
                </>
              )}
            </svg>

            {/* ── Stage count (reading-end corner) ── */}
            <div className="absolute bottom-10 end-10 hidden text-end pointer-events-none md:block">
              <div className="text-[9px] font-black tracking-[0.35em] uppercase text-white/15 mb-1">
                {t.engine.stageLabel}
              </div>
              <div
                className="font-black tabular-nums"
                style={{
                  fontSize: "2.5rem",
                  letterSpacing: "-0.04em",
                  color: `${s.color}30`,
                  lineHeight: 1,
                }}
              >
                {s.num}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
