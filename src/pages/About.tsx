import { useRef, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { CTASection } from "@/sections/CTASection";
import { Marquee } from "@/components/Marquee";
import { useI18n } from "@/i18n";
import { scrambleCharsFor } from "@/lib/textSplit";
import { useDirSign } from "@/lib/rtl";


/** Non-translated step metadata; labels and copy come from the dictionary. */
const PROCESS_META = [
  { num: "01", side: "right" as const },
  { num: "02", side: "left" as const },
  { num: "03", side: "left" as const },
  { num: "04", side: "right" as const },
];

function useScramble(
  ref: React.RefObject<HTMLElement | null>,
  text: string,
  chars: string,
  delay = 0,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let raf: number;
    const t = setTimeout(() => {
      // Iterate by code point, and reveal whole words in cursive scripts so
      // Arabic never renders as disconnected letterforms mid-animation.
      const units = [...text];
      const run = () => {
        const p = frame / 55;
        const revealed = Math.floor(p * units.length);
        el.textContent = units.map((c, i) => {
          if (c === " ") return " ";
          if (i < revealed) return c;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join("");
        frame++;
        if (frame <= 55) raf = requestAnimationFrame(run);
        else el.textContent = text;
      };
      raf = requestAnimationFrame(run);
    }, delay);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [text, chars, delay, ref]);
}

export default function About() {
  const { t, isRTL } = useI18n();
  const dirSign = useDirSign();
  const PROCESS = PROCESS_META.map((meta, i) => ({ ...meta, ...t.about.process.steps[i] }));
  const VALUES = t.about.values.items;
  const WHO_WE_WORK_WITH = t.about.workWith.items;
  const CHALLENGES_SOLVED = t.about.challenges.items;
  const containerRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const processPathRef = useRef<SVGPathElement>(null);
  const processSectionRef = useRef<HTMLDivElement>(null);

  useScramble(wordmarkRef, t.about.wordmark, scrambleCharsFor(isRTL), 300);

  useGSAP(() => {
    // Hero photo cards
    gsap.from(".photo-card", {
      y: 80, opacity: 0, scale: 0.88, duration: 1.4,
      stagger: 0.15, ease: "power3.out", delay: 0.15,
    });
    gsap.utils.toArray<HTMLElement>(".photo-card").forEach((c, i) => {
      gsap.to(c, {
        y: (i % 2 === 0 ? -12 : 12),
        rotation: i % 3 === 0 ? 1.2 : i % 3 === 1 ? -1.5 : 0.8,
        duration: 3.5 + i * 0.5, repeat: -1, yoyo: true,
        ease: "sine.inOut", delay: i * 0.35,
      });
    });

    gsap.from(".about-wordmark", { y: 140, opacity: 0, duration: 1.8, ease: "power4.out", delay: 0.1 });
    gsap.from(".hero-meta", { opacity: 0, y: 16, duration: 1, stagger: 0.1, delay: 0.8 });

    // Manifesto clip reveal
    gsap.utils.toArray<HTMLElement>(".manifesto-line").forEach(line => {
      gsap.fromTo(line,
        { clipPath: "inset(0 0 100% 0)", y: 28 },
        { clipPath: "inset(0 0 0% 0)", y: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: line, start: "top 88%" } }
      );
    });

    // Stat counters
    gsap.utils.toArray<HTMLElement>(".stat-counter").forEach(el => {
      const target = parseFloat(el.dataset.target || "0");
      const suffix = el.dataset.suffix || "";
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 2, ease: "power2.out", snap: { val: 1 },
        scrollTrigger: { trigger: el, start: "top 85%" },
        onUpdate: () => { el.textContent = Math.round(obj.val) + suffix; }
      });
    });

    // Winding SVG path draw-on-scroll
    const path = processPathRef.current;
    if (path) {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: processSectionRef.current,
          start: "top 70%",
          end: "bottom 30%",
          scrub: 1.2,
        },
      });
    }

    // Process step reveals
    gsap.utils.toArray<HTMLElement>(".process-step").forEach((step) => {
      const side = step.dataset.side ?? "right";
      gsap.fromTo(step,
        { x: (side === "right" ? -40 : 40) * dirSign, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: step, start: "top 80%" },
        }
      );
      // dot pop
      const dot = step.querySelector(".process-dot");
      if (dot) {
        gsap.fromTo(dot,
          { scale: 0 },
          { scale: 1, duration: 0.5, ease: "back.out(2)", scrollTrigger: { trigger: step, start: "top 80%" } }
        );
      }
    });

    // Number floats
    gsap.utils.toArray<HTMLElement>(".process-num-float").forEach((el, i) => {
      gsap.fromTo(el,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 82%" }, delay: 0.2 }
      );
    });

    // Who we work with — row reveal
    gsap.utils.toArray<HTMLElement>(".work-row").forEach((row, i) => {
      gsap.fromTo(row,
        { y: 50, opacity: 0, clipPath: "inset(0 0 100% 0)" },
        {
          y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)",
          duration: 1, ease: "power3.out", delay: i * 0.08,
          scrollTrigger: { trigger: row, start: "top 90%" },
        }
      );
    });

    // Who we are — headline, rule, copy
    gsap.fromTo(".whoweare-title",
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: ".whoweare-title", start: "top 85%" } }
    );
    gsap.fromTo(".whoweare-rule",
      { scaleX: 0 },
      { scaleX: 1, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".whoweare-rule", start: "top 92%" } }
    );
    gsap.fromTo(".whoweare-copy",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".whoweare-copy", start: "top 88%" } }
    );
    gsap.utils.toArray<HTMLElement>(".challenge-card").forEach((card, i) => {
      gsap.fromTo(card,
        { y: 70, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: i * 0.1, scrollTrigger: { trigger: card, start: "top 90%" } }
      );
    });

    // Core values — sticky title, progress bar, staggered rows
    gsap.fromTo(".values-title",
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: ".values-title", start: "top 88%" } }
    );
    gsap.to(".values-progress-bar", {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: "[data-testid='section-values']", start: "top 60%", end: "bottom 80%", scrub: 0.8 },
    });
    gsap.utils.toArray<HTMLElement>(".value-row").forEach((row, i) => {
      gsap.fromTo(row,
        { x: 60 * dirSign, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: i * 0.06, scrollTrigger: { trigger: row, start: "top 90%" } }
      );
      const ghost = row.querySelector(".value-ghost");
      if (ghost) {
        gsap.fromTo(ghost,
          { scale: 0.7, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.8)", scrollTrigger: { trigger: row, start: "top 90%" } }
        );
      }
    });

    // Mission/vision
    gsap.utils.toArray<HTMLElement>(".mv-card").forEach((card, i) => {
      gsap.fromTo(card,
        { x: (i === 0 ? -80 : 80) * dirSign, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 85%" } }
      );
    });

    // Why Shift Up — kinetic typographic focus
    gsap.fromTo(".why-mark",
      { y: 60, opacity: 0, scale: 0.9 },
      { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".why-panel", start: "top 85%" } }
    );
    gsap.fromTo(".why-rule",
      { scaleX: 0 },
      { scaleX: 1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".why-panel", start: "top 85%" } }
    );
    gsap.fromTo(".why-statement",
      { y: 60, opacity: 0, clipPath: "inset(0 0 100% 0)" },
      { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "power3.out", delay: 0.15, scrollTrigger: { trigger: ".why-panel", start: "top 85%" } }
    );
    gsap.fromTo(".why-tail",
      { scaleY: 0, opacity: 0 },
      { scaleY: 1, opacity: 1, duration: 1, ease: "power3.out", delay: 0.5, scrollTrigger: { trigger: ".why-panel", start: "top 85%" } }
    );
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="bg-[#050505] text-white min-h-screen overflow-x-hidden">
      <Navigation />

      {/* ─── HERO ─── */}
      <section
        className={`relative ${isRTL ? "min-h-[560px]" : "min-h-[660px]"} md:min-h-[100dvh] flex flex-col justify-end overflow-hidden`}
        data-testid="section-about-hero"
      >
        {/* Floating photo cards — overlapping the wordmark */}
        <div className="absolute inset-0 pointer-events-none z-10">

          {/* Card TL — small portrait */}
          <div
            className="photo-card absolute left-[5%] top-[172px] h-[124px] w-[94px] md:top-[13%] md:h-[170px] md:w-[130px]"
          >
            <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative"
              style={{ background: "linear-gradient(145deg, #1a0a2e 0%, #3D136C 40%, #050505 100%)" }}>
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <div className="w-16 h-16 rounded-full border-2 border-white/30" />
              </div>
              <div className="absolute inset-0" style={{
                background: "repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.015) 4px, rgba(255,255,255,0.015) 8px)"
              }} />
              <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-3 start-3 text-[10px] text-white/50 font-medium tracking-widest uppercase">{t.about.cards.studio}</div>
              <div className="absolute top-3 end-3 w-2 h-2 rounded-full bg-white/20" />
            </div>
          </div>

          {/* Card Center — tall portrait, behind title */}
          <div
            className="photo-card absolute left-1/2 top-[150px] h-[216px] w-[150px] md:top-[6%] md:h-[300px] md:w-[200px]"
            style={{ transform: "translateX(-50%)" }}
          >
            <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative"
              style={{ background: "linear-gradient(160deg, #713DAD 0%, #3D136C 45%, #050505 100%)" }}>
              <div className="absolute inset-0" style={{
                background: "repeating-linear-gradient(-45deg, transparent, transparent 6px, rgba(255,255,255,0.02) 6px, rgba(255,255,255,0.02) 12px)"
              }} />
              {/* Abstract face/figure shape */}
              <div className="absolute top-8 md:top-12 left-1/2 -translate-x-1/2 w-12 h-12 md:w-16 md:h-16 rounded-full border border-white/10"
                style={{ background: "radial-gradient(circle, rgba(113,61,173,0.4) 0%, transparent 70%)" }} />
              <div className="absolute top-[88px] md:top-[calc(48px+64px+8px)] left-1/2 -translate-x-1/2 w-16 h-24 md:w-20 md:h-28 rounded-t-full border border-white/10"
                style={{ background: "linear-gradient(180deg, rgba(113,61,173,0.2) 0%, transparent 100%)" }} />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70" />
              <div className="absolute bottom-3 inset-x-3">
                <div className="text-[10px] text-white/40 tracking-widest uppercase">{t.about.cards.digitalStudio}</div>
                <div className="text-xs text-white/70 font-bold mt-0.5">{t.about.cards.since}</div>
              </div>
              <div className="absolute top-3 start-3 text-[9px] text-white/30 tracking-widest uppercase">{t.about.cards.breadcrumb}</div>
            </div>
          </div>

          {/* Card TR — landscape */}
          <div
            className="photo-card absolute right-[5%] top-[158px] h-[88px] w-[124px] md:top-[10%] md:h-[120px] md:w-[170px]"
          >
            <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative"
              style={{ background: "linear-gradient(125deg, #FF6B35 0%, #FFB100 50%, #050505 100%)" }}>
              <div className="absolute inset-0" style={{
                background: "repeating-linear-gradient(0deg, transparent, transparent 8px, rgba(0,0,0,0.06) 8px, rgba(0,0,0,0.06) 9px)"
              }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-black text-white/20">100+</div>
                  <div className="text-[10px] text-white/40 tracking-widest mt-1">{t.about.cards.products}</div>
                </div>
              </div>
              <div className="absolute top-2 end-2 text-[9px] text-white/30 font-mono">✦</div>
            </div>
          </div>

          {/* Card MR — small square */}
          <div
            className="photo-card absolute hidden md:block"
            style={{ top: "38%", right: "3%", width: 130, height: 130 }}
          >
            <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative"
              style={{ background: "linear-gradient(135deg, #FFB100 0%, #FF6B35 60%, #050505 100%)" }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-3">
                  <div className="text-xl font-black text-white/25 mb-1">{t.about.cards.aiLabel}</div>
                  <div className="text-[9px] text-white/40 leading-tight tracking-wide">{t.about.cards.aiSub}</div>
                </div>
              </div>
              <div className="absolute bottom-2 end-2 w-6 h-6 rounded-full border border-white/10" />
            </div>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="hero-meta absolute top-28 left-0 right-0 container mx-auto px-6 lg:px-20 md:px-12 z-20">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
            <span className="text-xs text-white/30 font-medium tracking-widest uppercase">
              {t.about.breadcrumb}
            </span>
          </div>
        </div>

        {/* Wordmark — big and low */}
        <div className="about-wordmark w-full pb-6 md:pb-0 select-none relative z-0">
          <h1
            className="ar-wordmark px-6 md:px-0 text-[26vw] md:text-[22vw] font-black leading-[0.85] md:leading-none tracking-tighter whitespace-normal md:whitespace-nowrap w-full"
            style={{ letterSpacing: "-0.04em", color: "rgba(255,255,255,0.1)", WebkitTextStroke: "1px rgba(255,255,255,0.1)" }}
          >
            <span ref={wordmarkRef}>{t.about.wordmark}</span>
          </h1>
        </div>
        {/* Gradient echo */}
        <div className="absolute bottom-0 left-0 right-0 pb-6 md:pb-0 select-none pointer-events-none z-0">
          <h1
            className="ar-wordmark opacity-70 md:opacity-[0.18] px-6 md:px-0 text-[26vw] md:text-[22vw] font-black leading-[0.85] md:leading-none tracking-tighter whitespace-normal md:whitespace-nowrap w-full"
            style={{
              letterSpacing: "-0.04em",
              WebkitTextFillColor: "transparent",
              background: "linear-gradient(90deg, #3D136C, #713DAD 40%, #FF6B35 70%, #FFB100)",
              WebkitBackgroundClip: "text",
            }}
            aria-hidden
          >
            {t.about.wordmark}
          </h1>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-10 md:h-48 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none z-10" />
      </section>

      {/* ─── MARQUEE ─── */}
      <div className="py-6 border-y border-white/5">
        <Marquee
          items={t.about.marquee}
          speed={55}
          className="text-white/20 text-sm font-medium tracking-widest uppercase"
          itemClassName="py-2"
        />
      </div>

      {/* ─── MANIFESTO ─── */}
      <section className="py-24 container mx-auto px-6 lg:px-20 md:px-12" data-testid="section-manifesto">
        <div className="flex items-center gap-3 mb-16">
          <div className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
          <span className="text-sm text-white/40 font-medium">{t.about.manifesto.badge}</span>
        </div>
        <div className="grid md:grid-cols-2 gap-12 md:gap-24 items-start">
          <div>
            <p
              className={`manifesto-line text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white ${isRTL ? "leading-[1.5] pb-1" : "leading-[1.15]"}`}
              style={{ clipPath: "inset(0 0 100% 0)" }}
            >
              {t.about.manifesto.lead}
            </p>
            <p
              className={`manifesto-line text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mt-4 ${isRTL ? "leading-[1.5] pb-2" : "leading-[1.15]"}`}
              style={{
                WebkitTextFillColor: "transparent",
                background: "linear-gradient(135deg, #713DAD, #FF6B35, #FFB100)",
                WebkitBackgroundClip: "text",
                clipPath: "inset(0 0 100% 0)",
              }}
            >
              {t.about.manifesto.leadAccent}
            </p>
          </div>
          <div className="space-y-6 pt-2">
            <p className="manifesto-line text-white/60 leading-relaxed" style={{ clipPath: "inset(0 0 100% 0)" }}>
              {t.about.manifesto.copy}
            </p>
            <div
              className="manifesto-line grid grid-cols-3 gap-6 pt-4 border-t border-white/5"
              style={{ clipPath: "inset(0 0 100% 0)" }}
            >
              {[["100", "+"], ["15", "+"], ["10", "+"]].map(([n, suffix], si) => (
                <div key={t.about.manifesto.stats[si]} className="text-start">
                  <div className="text-2xl font-black text-gradient w-fit leading-tight">
                    <span
                      dir="ltr"
                      className="stat-counter inline-block"
                      data-target={n}
                      data-suffix={suffix}
                    >
                      0{suffix}
                    </span>
                  </div>
                  <div className="text-xs text-white/40 mt-1">{t.about.manifesto.stats[si]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>


      </section>

      {/* ─── WHO WE WORK WITH ─── */}
      <section className="relative py-28 bg-white/[0.015] border-y border-white/5 overflow-hidden" data-testid="section-who-we-work-with">
        <div
          className="pointer-events-none absolute -top-48 end-[-10rem] w-[42rem] h-[42rem] rounded-full blur-[150px] opacity-[0.20]"
          style={{ background: "radial-gradient(circle, #FF6B35 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute bottom-[-16rem] start-[-8rem] w-[34rem] h-[34rem] rounded-full blur-[150px] opacity-[0.16]"
          style={{ background: "radial-gradient(circle, #713DAD 0%, transparent 70%)" }}
        />
        <div className="container mx-auto px-6 lg:px-20 md:px-12 relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#FF6B35]" />
            <span className="text-xs font-bold tracking-[0.4em] uppercase text-[#FF6B35]">{t.about.workWith.eyebrow}</span>
          </div>
          <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-[0.95] mb-16 max-w-4xl">
            {t.about.workWith.headingParts[0]}{" "}
            <span className="bg-gradient-to-r from-[#FF6B35] to-[#713DAD] bg-clip-text text-transparent">{t.about.workWith.headingParts[1]}</span>{" "}
            {t.about.workWith.headingParts[2]}
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {WHO_WE_WORK_WITH.map((w, i) => (
              <div
                key={i}
                className="work-row group relative rounded-3xl p-[1px]"
                style={{ background: "linear-gradient(160deg, rgba(255,107,53,0.35), rgba(113,61,173,0.25) 45%, rgba(255,255,255,0.05) 100%)" }}
              >
                <div className="relative h-full rounded-3xl bg-[#080808] p-8 md:p-10 overflow-hidden flex flex-col transition-transform duration-500 group-hover:-translate-y-2">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `radial-gradient(120% 80% at ${isRTL ? "100%" : "0%"} 0%, rgba(255,107,53,0.12), transparent 60%)` }}
                  />
                  <div className="relative flex items-center justify-between mb-10">
                    <span className="text-xs font-bold tracking-[0.35em] text-[#FF6B35]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/30 text-sm transition-all duration-500 group-hover:border-[#FF6B35]/60 group-hover:text-[#FF6B35] group-hover:rotate-45">
                      ↗
                    </span>
                  </div>
                  <h3 className="relative text-2xl md:text-3xl font-black tracking-tight leading-tight mb-4">
                    {w.title}
                  </h3>
                  <p className="relative text-white/50 text-sm leading-relaxed">{w.desc}</p>
                  <div className="relative mt-8 h-px w-full bg-white/10 overflow-hidden">
                    <div className="h-full w-full origin-left rtl:origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-700 ease-out bg-gradient-to-r from-[#FF6B35] to-[#713DAD]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHO WE ARE / CHALLENGES SOLVED ─── */}
      <section className="relative py-28 overflow-hidden" data-testid="section-who-we-are">
        <div className="container mx-auto px-6 lg:px-20 md:px-12">
          <div className="grid md:grid-cols-12 gap-10 md:gap-16 items-start mb-24">
            <div className="md:col-span-5 md:sticky md:top-28">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-px bg-[#FF6B35]" />
                <span className="text-xs font-bold tracking-[0.4em] uppercase text-[#FF6B35]">{t.about.whoWeAre.eyebrow}</span>
              </div>
              <h2 className="whoweare-title text-4xl md:text-6xl font-black tracking-tighter leading-[0.95]">
                {t.about.whoWeAre.title}
              </h2>
              <div className="whoweare-rule mt-8 h-px w-full origin-left rtl:origin-right bg-gradient-to-r rtl:bg-gradient-to-l from-[#FF6B35] via-[#713DAD] to-transparent" />
            </div>

            <div className="md:col-span-7 md:pt-4">
              <p className="whoweare-copy text-xl md:text-2xl font-light text-white/70 leading-relaxed">
                {t.about.whoWeAre.copy1}
              </p>
              <p className="whoweare-copy mt-6 text-white/45 leading-relaxed">
                {t.about.whoWeAre.copy2}
              </p>
              <div className="whoweare-copy mt-10 flex flex-wrap gap-2">
                {t.about.whoWeAre.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-2 rounded-full border border-white/10 text-xs tracking-widest uppercase text-white/50 hover:border-[#FF6B35]/50 hover:text-white transition-colors duration-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <h3 className="text-xs font-bold tracking-[0.4em] uppercase text-white/40 mb-10">{t.about.challenges.heading}</h3>
          <div className="grid md:grid-cols-3 gap-px bg-white/10 rounded-2xl overflow-hidden">
            {CHALLENGES_SOLVED.map((c, i) => (
              <div
                key={i}
                className="challenge-card group relative bg-[#050505] p-10 transition-colors duration-500 hover:bg-white/[0.03]"
              >
                <div className="absolute start-0 top-0 h-full w-px scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-500 bg-gradient-to-b from-[#FF6B35] to-[#713DAD]" />
                <div className="text-5xl font-black text-white/[0.06] mb-8 leading-none select-none group-hover:text-white/[0.12] transition-colors duration-500">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h4 className="text-xl font-bold mb-3">{c.title}</h4>
                <p className="text-white/50 text-sm leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WINDING PROCESS SECTION ─── */}
      <section
        ref={processSectionRef}
        className="relative py-16 overflow-hidden"
        data-testid="section-process"
      >
        <div className="container mx-auto px-6 lg:px-20 md:px-12 mb-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-px bg-[#713DAD]" />
            <span className="text-xs font-bold tracking-[0.4em] uppercase text-[#713DAD]">{t.about.process.eyebrow}</span>
          </div>
        </div>

        {/* Desktop: winding path layout, inside the same container as the other
            sections so the steps line up with the page's side margins. */}
        <div className="hidden md:block container mx-auto px-6 md:px-12 lg:px-20">
        <div className="relative" style={{ minHeight: 900 }}>
          {/* SVG winding path */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1000 900"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden
          >
            <defs>
              {/* Vertical gradient — unaffected by direction */}
              <linearGradient id="pathGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#713DAD" stopOpacity="0.8" />
                <stop offset="35%" stopColor="#4B9CD3" stopOpacity="0.8" />
                <stop offset="65%" stopColor="#FF6B35" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FFB100" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            {/* The winding path is a layout guide that must keep meeting the
                step markers, so its geometry mirrors with the steps in RTL. */}
            <g transform={isRTL ? "translate(1000, 0) scale(-1, 1)" : undefined}>
            {/* Background faint path */}
            <path
              d="M 500 40 C 480 120, 200 150, 200 280 C 200 420, 740 400, 740 530 C 740 660, 760 680, 760 720 C 760 820, 200 820, 200 860"
              fill="none"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="2"
            />
            {/* Animated draw-on path */}
            <path
              ref={processPathRef}
              d="M 500 40 C 480 120, 200 150, 200 280 C 200 420, 740 400, 740 530 C 740 660, 760 680, 760 720 C 760 820, 200 820, 200 860"
              fill="none"
              stroke="url(#pathGrad)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Dot at start */}
            <circle cx="500" cy="40" r="3" fill="#713DAD" opacity="0.6" />
            {/* Dots at each step */}
            <circle cx="200" cy="280" r="5" fill="#050505" stroke="#713DAD" strokeWidth="2" />
            <circle cx="200" cy="280" r="2" fill="#713DAD" />
            <circle cx="740" cy="530" r="5" fill="#050505" stroke="#4B9CD3" strokeWidth="2" />
            <circle cx="740" cy="530" r="2" fill="#4B9CD3" />
            <circle cx="760" cy="720" r="5" fill="#050505" stroke="#FF6B35" strokeWidth="2" />
            <circle cx="760" cy="720" r="2" fill="#FF6B35" />
            <circle cx="200" cy="860" r="5" fill="#050505" stroke="#FFB100" strokeWidth="2" />
            <circle cx="200" cy="860" r="2" fill="#FFB100" />
            </g>
          </svg>

          {/* "process." label at top */}
          <div
            className="absolute text-[#FF6B35] text-sm font-medium italic tracking-wide"
            style={{ left: "50%", transform: "translateX(-50%)", top: "2%" }}
          >
            {t.about.process.label}
          </div>

          {/* Floating step numbers (decorative) */}
          <div className="process-num-float absolute text-[80px] font-black leading-none opacity-0"
            style={{ color: "rgba(113,61,173,0.06)", insetInlineStart: "1%", top: "15%" }}>01</div>
          <div className="process-num-float absolute text-[80px] font-black leading-none opacity-0"
            style={{ color: "rgba(75,156,211,0.06)", insetInlineEnd: "1%", top: "43%" }}>02</div>
          <div className="process-num-float absolute text-[80px] font-black leading-none opacity-0"
            style={{ color: "rgba(255,107,53,0.06)", insetInlineEnd: "1%", top: "67%" }}>03</div>
          <div className="process-num-float absolute text-[80px] font-black leading-none opacity-0"
            style={{ color: "rgba(255,177,0,0.06)", insetInlineStart: "1%", top: "87%" }}>04</div>

          {/* Step 01 — left side */}
          <div
            className="process-step absolute"
            data-side="right"
            style={{ insetInlineStart: 0, top: "25%", maxWidth: 320 }}
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 pt-1">
                <div
                  className="process-dot w-3 h-3 rounded-full border-2 border-[#713DAD] flex items-center justify-center"
                  style={{ background: "#050505" }}
                >
                  <div className="w-1 h-1 rounded-full bg-[#713DAD]" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-mono text-white/30">○</span>
                  <span className="text-lg font-black tracking-tight text-white">{PROCESS[0].label}</span>
                </div>
                <p className="text-white/45 text-sm leading-relaxed">{PROCESS[0].desc}</p>
              </div>
            </div>
          </div>

          {/* Step 02 — right side */}
          <div
            className="process-step absolute text-end"
            data-side="left"
            style={{ insetInlineEnd: 0, top: "52%", maxWidth: 320 }}
          >
            <div className="flex items-start gap-4 flex-row-reverse">
              <div className="flex-shrink-0 pt-1">
                <div
                  className="process-dot w-3 h-3 rounded-full border-2 border-[#4B9CD3] flex items-center justify-center"
                  style={{ background: "#050505" }}
                >
                  <div className="w-1 h-1 rounded-full bg-[#4B9CD3]" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-end gap-2 mb-2">
                  <span className="text-lg font-black tracking-tight text-white">{PROCESS[1].label}</span>
                  <span className="text-[10px] font-mono text-white/30">○</span>
                </div>
                <p className="text-white/45 text-sm leading-relaxed">{PROCESS[1].desc}</p>
              </div>
            </div>
          </div>

          {/* Step 03 — right side */}
          <div
            className="process-step absolute text-end"
            data-side="left"
            style={{ insetInlineEnd: 0, top: "72%", maxWidth: 320 }}
          >
            <div className="flex items-start gap-4 flex-row-reverse">
              <div className="flex-shrink-0 pt-1">
                <div
                  className="process-dot w-3 h-3 rounded-full border-2 border-[#FF6B35] flex items-center justify-center"
                  style={{ background: "#050505" }}
                >
                  <div className="w-1 h-1 rounded-full bg-[#FF6B35]" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-end gap-2 mb-2">
                  <span className="text-lg font-black tracking-tight text-white">{PROCESS[2].label}</span>
                  <span className="text-[10px] font-mono text-white/30">○</span>
                </div>
                <p className="text-white/45 text-sm leading-relaxed">{PROCESS[2].desc}</p>
              </div>
            </div>
          </div>

          {/* Step 04 — left side */}
          <div
            className="process-step absolute"
            data-side="right"
            style={{ insetInlineStart: 0, top: "87%", maxWidth: 320 }}
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 pt-1">
                <div
                  className="process-dot w-3 h-3 rounded-full border-2 border-[#FFB100] flex items-center justify-center"
                  style={{ background: "#050505" }}
                >
                  <div className="w-1 h-1 rounded-full bg-[#FFB100]" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-mono text-white/30">○</span>
                  <span className="text-lg font-black tracking-tight text-white">{PROCESS[3].label}</span>
                </div>
                <p className="text-white/45 text-sm leading-relaxed">{PROCESS[3].desc}</p>
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* Mobile: simple stacked list */}
        <div className="md:hidden container mx-auto px-6 lg:px-20 space-y-0">
          {PROCESS.map((step, i) => {
            const colors = ["#713DAD", "#4B9CD3", "#FF6B35", "#FFB100"];
            const c = colors[i];
            return (
              <div key={i} className="process-step relative flex gap-6 pb-12 last:pb-0">
                {/* Spine */}
                {i < PROCESS.length - 1 && (
                  <div className="absolute start-[11px] top-5 bottom-0 w-px"
                    style={{ background: `linear-gradient(180deg, ${c}40, ${colors[i + 1]}20)` }} />
                )}
                <div className="flex-shrink-0 mt-1">
                  <div
                    className="process-dot w-5 h-5 rounded-full border-2 flex items-center justify-center"
                    style={{ borderColor: c, background: "#050505" }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono text-white/30">{step.num}</span>
                    <span className="text-base font-black tracking-tight text-white">{step.label}</span>
                  </div>
                  <p className="text-white/50 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── MISSION & VISION ─── */}
      <section className="py-24 container mx-auto px-6 lg:px-20 md:px-12" data-testid="section-mission">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="mv-card glass-card p-10 rounded-3xl relative overflow-hidden group border border-white/5">
            <div className="absolute inset-0 bg-gradient-to-br from-[#713DAD]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r rtl:bg-gradient-to-l from-[#713DAD] to-transparent" />
            <div className="text-xs font-bold tracking-widest text-[#713DAD] mb-8 uppercase">{t.about.mission.missionLabel}</div>
            <p className="text-xl md:text-2xl leading-relaxed font-light text-white/90">
              {t.about.mission.missionCopy}
            </p>
          </div>
          <div className="mv-card glass-card p-10 rounded-3xl relative overflow-hidden group border border-white/5">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FF6B35]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r rtl:bg-gradient-to-l from-[#FF6B35] to-transparent" />
            <div className="text-xs font-bold tracking-widest text-[#FF6B35] mb-8 uppercase">{t.about.mission.visionLabel}</div>
            <p className="text-xl md:text-2xl leading-relaxed font-light text-white/90">
              {t.about.mission.visionCopy}
            </p>
          </div>
          <div className="mv-card glass-card p-10 rounded-3xl relative overflow-hidden group border border-white/5">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFB100]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r rtl:bg-gradient-to-l from-[#FFB100] to-transparent" />
            <div className="text-xs font-bold tracking-widest text-[#FFB100] mb-8 uppercase">{t.about.mission.purposeLabel}</div>
            <p className="text-xl md:text-2xl leading-relaxed font-light text-white/90">
              {t.about.mission.purposeCopy}
            </p>
          </div>
        </div>
      </section>

      {/* ─── CORE VALUES ─── */}
      <section className="relative py-28 bg-white/[0.015] border-y border-white/5 overflow-hidden" data-testid="section-values">
        <div
          className="pointer-events-none absolute -bottom-40 -end-32 w-[36rem] h-[36rem] rounded-full blur-[140px] opacity-[0.16]"
          style={{ background: "radial-gradient(circle, #713DAD 0%, transparent 70%)" }}
        />
        <div className="container mx-auto px-6 lg:px-20 md:px-12 relative">
          <div className="grid md:grid-cols-12 gap-10">
            <div className="md:col-span-4 md:sticky md:top-28 self-start">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-px bg-[#713DAD]" />
                <span className="text-xs font-bold tracking-[0.4em] uppercase text-[#713DAD]">{t.about.values.eyebrow}</span>
              </div>
              <h2 className="values-title text-5xl md:text-7xl font-black tracking-tighter leading-[0.9]">
                {t.about.values.headingTop}<br />{t.about.values.headingBottom}
              </h2>
              <div className="values-progress mt-8 h-px w-full bg-white/10 overflow-hidden">
                <div className="values-progress-bar h-full w-full origin-left rtl:origin-right scale-x-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#713DAD] to-[#FF6B35]" />
              </div>
            </div>

            <div className="md:col-span-8">
              {VALUES.map((v, i) => (
                <div
                  key={i}
                  className="value-row group relative border-t border-white/10 last:border-b py-10 flex items-start gap-6 md:gap-12 cursor-default"
                >
                  <div className="value-ghost text-6xl md:text-8xl font-black text-white/[0.05] leading-none select-none shrink-0 transition-colors duration-500 group-hover:text-white/[0.12]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="pt-2">
                    <h3 className="text-2xl md:text-3xl font-black tracking-tight mb-3 transition-transform duration-500 group-hover:translate-x-2 rtl:group-hover:-translate-x-2">
                      {v.title}
                    </h3>
                    <p className="text-white/50 leading-relaxed max-w-xl">{v.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── WHY SHIFT UP ─── */}
      <section className="py-32 container mx-auto px-6 lg:px-20 md:px-12" data-testid="section-why-shift-up">
        <div className="why-panel relative max-w-6xl mx-auto flex flex-col items-start gap-8">
          {/* Decorative quote mark */}
          <div className="why-mark pointer-events-none select-none absolute -top-24 -start-6 md:-start-10 text-[14rem] md:text-[20rem] leading-none font-serif text-white/[0.05]">
            {isRTL ? "”" : "“"}
          </div>

          {/* Eyebrow */}
          <div className="relative flex items-center gap-4">
            <div className="why-rule h-px w-12 origin-left rtl:origin-right bg-gradient-to-r rtl:bg-gradient-to-l from-[#FF6B35] to-[#713DAD]" />
            <span className="text-[10px] md:text-xs uppercase tracking-[0.3em] font-bold text-zinc-500">
              {t.about.why.eyebrow}
            </span>
          </div>

          {/* Statement */}
          <h2 className="why-statement relative text-4xl md:text-7xl font-extrabold text-white leading-[1.1] tracking-tight text-balance">
            {t.about.why.statementLead}{" "}
            <span className="italic font-normal text-zinc-400">{t.about.why.statementQuote}</span> {t.about.why.statementMid}{" "}
            <br className="hidden md:block" />
            {t.about.why.statementTail}{" "}
            <span className="inline-block bg-clip-text text-transparent bg-gradient-to-r from-[#FF6B35] to-[#713DAD]">
              {t.about.why.statementAccent}
            </span>
          </h2>

          {/* Scroll indicator */}
          <div className="why-tail mt-4 w-px h-16 origin-top bg-gradient-to-b from-[#FF6B35] to-transparent" />
        </div>
      </section>

      <CTASection content={t.about.cta} />
      <Footer />
    </div>
  );
}
