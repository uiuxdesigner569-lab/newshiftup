import { useState, useRef, useEffect, memo } from "react";
import { useLocation } from "@/lib/router-compat";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { ArrowForward } from "@/components/DirectionalIcon";
import { useI18n, interpolate } from "@/i18n";

import coverBigHero from "@/assets/cover-big-hero.jpg.asset.json";
import coverBitWByte from "@/assets/cover-bit-w-byte.jpg.asset.json";
import coverSherbeni from "@/assets/cover-sherbeni.jpg.asset.json";
import coverSigma from "@/assets/cover-sigma.jpg.asset.json";

const imgBigHero = coverBigHero.url;
const imgBitWByte = coverBitWByte.url;
const imgSigma = coverSigma.url;
const imgSherbini = coverSherbeni.url;

// ─── 4 featured client projects ─────────────────────────────────────────────────
// Visual metadata only. Names, categories, taglines, descriptions and tags are
// index-matched from the dictionary via `useProjects()` below — the sphere
// geometry and colour system must not depend on the active language.
export const SPHERE_PROJECT_STYLES = [
  { id: "big-hero",         num: "01", image: imgBigHero,  color: "#713DAD", year: "2024" },
  { id: "bit-w-byte",       num: "02", image: imgBitWByte, color: "#713DAD", year: "2024" },
  { id: "sherbini-academy", num: "03", image: imgSherbini, color: "#713DAD", year: "2023" },
  { id: "sigma",            num: "04", image: imgSigma,    color: "#713DAD", year: "2023" },
];

export interface SphereProject {
  id: string;
  num: string;
  image: string;
  color: string;
  year: string;
  category: string;
  name: string;
  tagline: string;
  desc: string;
  tags: string[];
}

/** Merges the static visual metadata with the active language's copy. */
export function useProjects(): SphereProject[] {
  const { t } = useI18n();
  return SPHERE_PROJECT_STYLES.map((style, i) => ({ ...style, ...t.projects.items[i] }));
}

// ─── Geometry constants ─────────────────────────────────────────────────────────
const N         = SPHERE_PROJECT_STYLES.length;     // 4
const ANGLE_PER = 360 / N;                          // 90° per card
const TOTAL_ROT = (N - 1) * ANGLE_PER;             // 270° total scroll rotation
const RADIUS    = 530;                              // orbit radius (generous spacing)
const CARD_W    = 296;                              // +17.5% vs previous 252
const CARD_H    = 400;                              // +17% vs previous 342

// Equatorial placement — 4 cards at 0°, 90°, 180°, 270° (phi = 0 for all)
// With RADIUS=530 and 90° between cards the nearest card centres are 750px apart
// — zero risk of overlap, maximum breathing room.
const CARD_POSITIONS = SPHERE_PROJECT_STYLES.map((_, i) => ({
  phi:   0,            // on the equator
  theta: i * ANGLE_PER,  // 0, 90, 180, 270
}));

// ─── Deterministic star data (identical during SSR and hydration) ───────────────
function seededValue(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

const INTRO_STARS = Array.from({ length: 80 }, (_, i) => ({
  key: i,
  w:    seededValue(i, 1) * 2.5 + 1,
  h:    seededValue(i, 2) * 2.5 + 1,
  left: seededValue(i, 3) * 100,
  top:  seededValue(i, 4) * 100,
  bg:   `rgba(255,255,255,${(seededValue(i, 5) * 0.5 + 0.1).toFixed(3)})`,
  anim: i < 20
    ? `star-pulse ${(seededValue(i, 6) * 3 + 2).toFixed(1)}s ease-in-out ${(seededValue(i, 7) * 3).toFixed(1)}s infinite`
    : "none",
}));

const SPHERE_STARS = Array.from({ length: 120 }, (_, i) => ({
  key: i,
  w:    seededValue(i, 8) * 2 + 0.5,
  h:    seededValue(i, 9) * 2 + 0.5,
  left: seededValue(i, 10) * 100,
  top:  seededValue(i, 11) * 100,
  bg:   `rgba(255,255,255,${(seededValue(i, 12) * 0.4 + 0.05).toFixed(3)})`,
}));

const RINGS_LAT = [0, 55, -55, 35, -35];
const RINGS_LON = [0, 45, 90, 135];

// ─── CSS — keyframes + panel hover effects ──────────────────────────────────────
const ORBIT_STYLES = `
  @keyframes star-pulse {
    0%, 100% { opacity: 0.3; }
    50%       { opacity: 1;   }
  }
  @keyframes orbit-cw  { to { transform: rotateX(75deg) rotateZ(360deg);  } }
  @keyframes orbit-ccw { to { transform: rotateX(65deg) rotateY(30deg) rotateZ(-360deg); } }
  @keyframes orbit-rx  { to { transform: rotateX(440deg) rotateY(-20deg); } }

  /* Card hover — lifts the card with a subtle glow pulse */
  [data-panel]:hover [data-card-inner] {
    border-color: rgba(255,255,255,0.22) !important;
  }
  [data-panel]:hover [data-hover-lift] {
    transform: translateY(-4px);
  }
  [data-hover-lift] {
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  [data-card-inner] {
    transition: border-color 0.4s ease, box-shadow 0.4s ease;
  }
`;

// ─── SphereWireframe (memoised — never re-renders) ─────────────────────────────
const SphereWireframe = memo(function SphereWireframe() {
  return (
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
      {RINGS_LAT.map((angle, i) => (
        <div key={`lat-${i}`} style={{
          position: "absolute", top: "50%", left: "50%",
          width:  220 - Math.abs(angle) * 1.1,
          height: 220 - Math.abs(angle) * 1.1,
          marginTop:  -(110 - Math.abs(angle) * 0.55),
          marginLeft: -(110 - Math.abs(angle) * 0.55),
          border: `${i < 2 ? 1.5 : 1}px solid rgba(113,61,173,${i < 2 ? 0.5 : 0.2})`,
          borderRadius: "50%",
          transform: `rotateX(${angle}deg)`,
        }} />
      ))}
      {RINGS_LON.map((angle, i) => (
        <div key={`lon-${i}`} style={{
          position: "absolute", top: "50%", left: "50%",
          width: 220, height: 220, marginTop: -110, marginLeft: -110,
          border: "1px solid rgba(113,61,173,0.2)",
          borderRadius: "50%",
          transform: `rotateY(${angle}deg)`,
        }} />
      ))}
      {/* Equator glow */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 220, height: 220, marginTop: -110, marginLeft: -110,
        borderRadius: "50%", transform: "rotateX(90deg)",
        boxShadow: "0 0 24px 4px rgba(113,61,173,0.25)",
        border: "1.5px solid rgba(113,61,173,0.6)",
      }} />
      {/* Core orb */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 40, height: 40, marginTop: -20, marginLeft: -20,
        borderRadius: "50%",
        background: "radial-gradient(circle, #713DAD 0%, #3D136C 60%, transparent 100%)",
        boxShadow: "0 0 40px 12px rgba(113,61,173,0.35)",
      }} />
    </div>
  );
});

// ─── ProjectPanel (memoised) ────────────────────────────────────────────────────
// Opacity + scale are set by GSAP per-frame (data-panel / data-card-inner).
// isActive controls only: glow, border accent, top line, CTA, dark overlay.
interface PanelProps {
  project: SphereProject;
  isActive: boolean;
  theta: number;
  panelIdx: number;
  onClick: () => void;
  /** Passed in rather than read from context so the panel stays memo-friendly. */
  ctaLabel: string;
}

const ProjectPanel = memo(function ProjectPanel({
  project, isActive, theta, panelIdx, onClick, ctaLabel,
}: PanelProps) {
  return (
    <div
      onClick={onClick}
      data-panel={panelIdx}
      style={{
        position: "absolute",
        top: "50%", left: "50%",
        width:  CARD_W, height: CARD_H,
        marginTop:  -(CARD_H / 2),
        marginLeft: -(CARD_W / 2),
        // phi=0: equatorial, so just rotateY + translateZ
        transform: `rotateY(${theta}deg) translateZ(${RADIUS}px)`,
        transformStyle: "preserve-3d",
        backfaceVisibility:        "hidden",
        WebkitBackfaceVisibility:  "hidden",
        cursor: "pointer",
        opacity: 0.28,          // GSAP overrides immediately on mount
        willChange: "transform, opacity",
      }}
      data-cursor-grow=""
    >
      {/* Hover lift wrapper — pure CSS translation for hover feel */}
      <div
        data-hover-lift=""
        style={{ width: "100%", height: "100%" }}
      >
        {/* Card face — glass morphism */}
        <div
          data-card-inner=""
          style={{
            width: "100%", height: "100%",
            borderRadius: 22,
            overflow: "hidden",
            // Enhanced glass effect
            background: "linear-gradient(145deg, rgba(14,10,28,0.82) 0%, rgba(6,6,14,0.92) 100%)",
            backdropFilter: "blur(12px) saturate(160%)",
            WebkitBackdropFilter: "blur(12px) saturate(160%)",
            // Refined border — subtle gradient shimmer
            border: `1px solid ${isActive ? project.color + "55" : "rgba(255,255,255,0.10)"}`,
            display: "flex", flexDirection: "column",
            position: "relative",
            transformOrigin: "center center",
            // Box shadow for depth perception
            boxShadow: isActive
              ? `0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px ${project.color}20, inset 0 1px 0 rgba(255,255,255,0.06)`
              : "0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          {/* Glow halo — opacity-only, compositor thread */}
          <div style={{
            position: "absolute", inset: -2, borderRadius: 23, pointerEvents: "none",
            boxShadow: `0 0 80px ${project.color}30, 0 0 160px ${project.color}12`,
            opacity: isActive ? 1 : 0,
            transition: "opacity 0.45s ease",
          }} />

          {/* Top accent bar */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 2, zIndex: 1,
            background: isActive
              ? `linear-gradient(90deg, transparent, ${project.color}, transparent)`
              : "transparent",
            transition: "background 0.4s ease",
          }} />

          {/* ── Image ── */}
          <div style={{ position: "relative", width: "100%", height: 240, overflow: "hidden", flexShrink: 0 }}>
            <img
              src={project.image}
              alt={project.name}
              decoding="async"
              style={{
                width: "100%", height: "100%",
                objectFit: "cover",
                // Minimal scale — avoids blurry over-zooming
                transform: "scale(1.02)",
                // Sharpest rendering on HiDPI
                imageRendering: "auto",
              }}
            />
            {/* Active/inactive brightness via opacity overlay — compositor only */}
            <div style={{
              position: "absolute", inset: 0,
              background: "rgba(0,0,0,0.42)",
              opacity: isActive ? 0 : 1,
              transition: "opacity 0.5s ease",
            }} />
            {/* Bottom gradient fade */}
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(180deg, transparent 25%, rgba(6,6,14,0.94) 100%)",
            }} />
            {/* Category badge */}
            <div style={{
              position: "absolute", top: 14, left: 14,
              background: project.color + "22",
              border: `1px solid ${project.color}48`,
              borderRadius: 24, padding: "4px 11px",
              fontSize: 9.5, fontWeight: 700, letterSpacing: "0.16em", color: project.color,
            }}>
              {project.category}
            </div>
            {/* Number */}
            <div style={{
              position: "absolute", top: 14, right: 14,
              fontSize: 11, fontWeight: 700,
              color: "rgba(255,255,255,0.22)", fontFamily: "monospace",
            }}>
              {project.num}
            </div>
          </div>

          {/* ── Text ── */}
          <div style={{
            padding: "18px 20px", flex: 1,
            display: "flex", flexDirection: "column", justifyContent: "space-between",
          }}>
            <div>
              <h3 style={{
                fontSize: 21, fontWeight: 800, color: "white",
                marginBottom: 6, letterSpacing: "-0.025em",
                fontFamily: "'Space Grotesk', sans-serif",
                lineHeight: 1.15,
              }}>
                {project.name}
              </h3>
              <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.52)", lineHeight: 1.55, marginBottom: 14 }}>
                {project.tagline}
              </p>
              {/* Tech tags — only visible when active for cleaner look */}
              <div style={{
                display: "flex", flexWrap: "wrap", gap: 5,
                opacity: isActive ? 1 : 0,
                transition: "opacity 0.4s ease",
              }}>
                {project.tags.slice(0, 3).map(t => (
                  <span key={t} style={{
                    fontSize: 9.5, fontWeight: 600,
                    padding: "3px 9px", borderRadius: 20,
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    color: "rgba(255,255,255,0.45)",
                  }}>{t}</span>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div style={{
              display: "flex", alignItems: "center", gap: 6,
              fontSize: 11, fontWeight: 700, color: project.color,
              letterSpacing: "0.06em",
              opacity: isActive ? 1 : 0.3,
              transition: "opacity 0.4s ease",
            }}>
              <span>{ctaLabel}</span>
              <ArrowForward size={12} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── Star layers (memoised) ────────────────────────────────────────────────────
const IntroStars = memo(function IntroStars() {
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      {INTRO_STARS.map(s => (
        <div key={s.key} suppressHydrationWarning style={{
          position: "absolute", width: s.w, height: s.h,
          left: `${s.left}%`, top: `${s.top}%`,
          borderRadius: "50%", background: s.bg,
          animation: s.anim,
        }} />
      ))}
    </div>
  );
});

const SphereStars = memo(function SphereStars() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {SPHERE_STARS.map(s => (
        <div key={s.key} suppressHydrationWarning style={{
          position: "absolute", width: s.w, height: s.h,
          left: `${s.left}%`, top: `${s.top}%`,
          borderRadius: "50%", background: s.bg,
        }} />
      ))}
    </div>
  );
});

// ─── Main component ─────────────────────────────────────────────────────────────
export default function Projects() {
  const { t } = useI18n();
  const projects = useProjects();
  const [, navigate]  = useLocation();
  const [activeIdx, setActiveIdx] = useState(0);

  const activeIdxRef  = useRef(0);
  const containerRef  = useRef<HTMLDivElement>(null);
  const sectionRef    = useRef<HTMLDivElement>(null);
  const sceneRef      = useRef<HTMLDivElement>(null);
  const parallaxRef   = useRef<HTMLDivElement>(null);
  const fitRef        = useRef<HTMLDivElement>(null);
  const hudRef        = useRef<HTMLDivElement>(null);
  const progressRef   = useRef<HTMLDivElement>(null);

  // Stable click handlers
  const handlers = useRef<(() => void)[]>([]);
  if (handlers.current.length === 0) {
    SPHERE_PROJECT_STYLES.forEach(p => {
      handlers.current.push(() => navigate(`/projects/${p.id}`));
    });
  }

  // ── Mouse parallax ────────────────────────────────────────────────────────
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!parallaxRef.current) return;
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      gsap.to(parallaxRef.current, {
        rotateX: ((e.clientY - cy) / cy) * -4,
        rotateY: ((e.clientX - cx) / cx) * 4,
        duration: 1.2, ease: "power2.out",
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // ── Phones: shrink the orbit and lift it into the top half ────────────────
  // At full size the front card is wider than a phone screen and sits under the
  // project text. Scaled down it fits above the text and its neighbours stay in view.
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const fit = () => {
      const w = window.innerWidth, h = window.innerHeight;
      if (w >= 768) { el.style.transform = ""; return; }
      const scale = Math.min(0.5, (w * 0.6) / 460, (h * 0.42) / 620);
      el.style.transform = `translateY(${-h * 0.085}px) scale(${scale})`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useGSAP(() => {
    if (!sectionRef.current || !sceneRef.current) return;

    // Idle float on sphere core
    gsap.to(".sphere-core-wrap", { y: -18, duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut" });

    // Entrance animations
    gsap.from(".sphere-intro-word", {
      y: 80, opacity: 0, duration: 1.2, stagger: 0.1, ease: "power4.out", delay: 0.2,
    });
    gsap.from(".scroll-cue", { opacity: 0, y: 20, duration: 1, delay: 1.2 });

    const RAD = Math.PI / 180;

    // ─── Per-card depth — direct DOM at 60fps, no React state ────────────────
    // For equatorial cards (phi=0), relDepth = cos(worldY)
    // where worldY = theta + sceneY.
    // 4-card depth thresholds: side cards (relDepth≈0) get decent opacity.
    function applyDepths(progressY: number) {
      if (!sceneRef.current) return;
      let maxDepth = -Infinity;
      let maxIdx   = 0;

      CARD_POSITIONS.forEach((pos, i) => {
        const worldY   = pos.theta + progressY;
        const relDepth = Math.cos(worldY * RAD); // 1=front, 0=side, -1=back

        if (relDepth > maxDepth) { maxDepth = relDepth; maxIdx = i; }

        const panel = sceneRef.current!.querySelector<HTMLElement>(`[data-panel="${i}"]`);
        if (!panel) return;
        const inner = panel.querySelector<HTMLElement>("[data-card-inner]");
        if (!inner) return;

        // 4-card depth curve — side cards deliberately visible and elegant
        let opacity: number, scale: number;
        if (relDepth > 0.70) {
          // Front — full presence, strong
          opacity = 1.00; scale = 1.00;
        } else if (relDepth > 0.20) {
          // Near-front — clearly secondary
          opacity = 0.75; scale = 0.85;
        } else if (relDepth > -0.20) {
          // Side-on — visible, breathable
          opacity = 0.42; scale = 0.72;
        } else {
          // Behind — nearly hidden (backface-visibility handles most)
          opacity = 0.10; scale = 0.58;
        }

        panel.style.opacity = String(opacity);
        inner.style.transform = `scale(${scale})`;
      });

      return maxIdx;
    }

    // Set initial depth (progress=0)
    applyDepths(0);

    // One timeline owns the pinned interaction to avoid competing triggers.
    const scrollTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: () => `+=${window.innerHeight * N * 1.5}`,
        pin: true,
        scrub: 1.2,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // Progress bar — direct DOM
          if (progressRef.current) {
            progressRef.current.style.width = `${self.progress * 100}%`;
          }

          const progressY = -TOTAL_ROT * self.progress;
          const maxIdx    = applyDepths(progressY) ?? 0;

          if (maxIdx === activeIdxRef.current) return;
          activeIdxRef.current = maxIdx;

          // HUD fade + single setActiveIdx
          if (hudRef.current) {
            gsap.to(hudRef.current, {
              opacity: 0, y: -10, duration: 0.2,
              onComplete: () => {
                setActiveIdx(maxIdx);
                gsap.to(hudRef.current!, { opacity: 1, y: 0, duration: 0.4 });
              },
            });
          } else {
            setActiveIdx(maxIdx);
          }
        },
      },
    });
    scrollTimeline
      .to(sceneRef.current, { rotateY: -TOTAL_ROT, ease: "none", duration: 1 }, 0)
      .to(".sphere-viewport", { y: -40, ease: "none", duration: 1 }, 0);

  }, { scope: containerRef });

  const activeProject = projects[activeIdx];

  return (
    <div ref={containerRef} className="bg-[#050505] text-white min-h-screen">
      <style>{ORBIT_STYLES}</style>
      <Navigation />

      {/* ── INTRO HERO ── */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#713DAD] rounded-full blur-[200px] opacity-10" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#713DAD] rounded-full blur-[200px] opacity-[0.08]" />
        </div>

        <div className="text-center relative z-10 max-w-4xl px-6 lg:px-20">
          <div className="mb-8 inline-flex items-center gap-3 px-5 py-2 rounded-full border border-[#713DAD]/40 bg-[#713DAD]/10">
            <div className="w-2 h-2 rounded-full bg-[#713DAD] animate-pulse" />
            <span className="text-sm font-bold tracking-widest uppercase text-[#713DAD]">{t.projects.badge}</span>
          </div>

          <h1 className="ar-display-clamp-lg text-7xl md:text-9xl font-black leading-none tracking-tighter mb-8">
            {t.projects.heroWords.map((word, wi) => (
              <span key={wi} className="ar-clip sphere-intro-word block">
                {wi === 1 ? (
                  <span style={{
                    WebkitTextFillColor: "transparent",
                    background: "linear-gradient(135deg, #713DAD, #713DAD, #713DAD)",
                    WebkitBackgroundClip: "text",
                  }}>{word}</span>
                ) : word}
              </span>
            ))}
          </h1>

          <p className="sphere-intro-word text-xl text-white/60 font-light mb-16 max-w-lg mx-auto">
            {t.projects.heroSub}
          </p>

          <div className="scroll-cue flex flex-col items-center gap-3 text-white/40">
            <span className="text-sm tracking-widest uppercase font-medium">{t.projects.scroll}</span>
            <div className="w-px h-8 bg-gradient-to-b from-[#713DAD] to-transparent mx-auto animate-pulse" />
          </div>
        </div>
      </section>

      {/* ── SPHERE PINNED SECTION ── */}
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden"
        style={{ height: "100vh", background: "#050505" }}
      >

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-[#713DAD] rounded-full blur-[250px] opacity-[0.07]" />
          <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-[#713DAD] rounded-full blur-[250px] opacity-[0.06]" />
        </div>

        <div className="absolute top-8 left-0 right-0 hidden md:flex items-center justify-center z-20">
          <span className="text-xs font-bold tracking-[0.4em] uppercase text-white/20">
            {t.projects.sphereLabel}
          </span>
        </div>

        {/* 3D Viewport — perspective 1500px for cinematic depth */}
        <div
          className="sphere-viewport absolute inset-0 flex items-center justify-center"
          style={{ perspective: "1500px", perspectiveOrigin: "50% 50%" }}
        >
          <div ref={fitRef} style={{ transformStyle: "preserve-3d", position: "relative" }}>
          <div ref={parallaxRef} style={{ transformStyle: "preserve-3d", position: "relative" }}>

            {/* Orbit rings — CSS animations, compositor thread */}
            <div style={{
              position: "absolute", top: "50%", left: "50%",
              width: 600, height: 600, marginTop: -300, marginLeft: -300,
              border: "1px solid rgba(113,61,173,0.12)", borderRadius: "50%",
              animation: "orbit-cw 12s linear infinite",
            }} />
            <div style={{
              position: "absolute", top: "50%", left: "50%",
              width: 500, height: 500, marginTop: -250, marginLeft: -250,
              border: "1px solid rgba(255,107,53,0.10)", borderRadius: "50%",
              animation: "orbit-ccw 18s linear infinite",
            }} />
            <div style={{
              position: "absolute", top: "50%", left: "50%",
              width: 460, height: 460, marginTop: -230, marginLeft: -230,
              border: "1px dashed rgba(255,177,0,0.08)", borderRadius: "50%",
              animation: "orbit-rx 22s linear infinite",
            }} />

            {/* Sphere scene — GSAP rotates on scroll */}
            <div
              ref={sceneRef}
              style={{
                transformStyle: "preserve-3d", position: "relative",
                width: 220, height: 220,
                willChange: "transform",
              }}
            >
              <div className="sphere-core-wrap" style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
                <SphereWireframe />
              </div>

              {/* 4 project panels at 90° intervals */}
              {projects.map((project, i) => (
                <ProjectPanel
                  key={project.id}
                  project={project}
                  isActive={i === activeIdx}
                  theta={CARD_POSITIONS[i].theta}
                  panelIdx={i}
                  onClick={handlers.current[i]}
                  ctaLabel={t.projects.viewCaseStudy}
                />
              ))}
            </div>
          </div>
          </div>
        </div>

        {/* ── HUD ── */}
        <div
          ref={hudRef}
          className="absolute bottom-0 left-0 right-0 pb-7 px-6 md:pb-16 md:px-16 z-20 flex items-end justify-between gap-4"
        >
          <div className="max-w-sm min-w-0">
            <div className="flex items-center gap-3 mb-2 md:mb-3">
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: activeProject.color }} />
              <span className="text-xs font-bold tracking-[0.3em] uppercase" style={{ color: activeProject.color }}>
                {activeProject.category}
              </span>
            </div>
            <h2 className="text-2xl md:text-4xl font-black tracking-tighter mb-2">{activeProject.name}</h2>
            <p className="text-white/60 md:text-white/50 text-sm leading-relaxed mb-4 max-w-xs line-clamp-3 md:line-clamp-none">{activeProject.desc}</p>
            <div className="hidden md:flex flex-wrap gap-2 mb-5">
              {activeProject.tags.map(tag => (
                <span key={tag} className="text-xs font-medium px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/60">
                  {tag}
                </span>
              ))}
            </div>
            <button
              onClick={() => navigate(`/projects/${activeProject.id}`)}
              className="inline-flex items-center gap-2 whitespace-nowrap px-6 lg:px-20 py-3 rounded-full font-bold text-sm text-white transition-all duration-300 hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${activeProject.color}cc, ${activeProject.color}80)`,
                border: `1px solid ${activeProject.color}50`,
              }}
              data-cursor-grow=""
            >
              {t.projects.viewFullCaseStudy} <ArrowForward size={14} />
            </button>
          </div>

          {/* Counter + progress */}
          <div className="hidden sm:flex flex-col items-end gap-4">
            <div className="text-end">
              <div dir="ltr" className="text-6xl font-black text-white/5 leading-none" style={{ fontFamily: "monospace" }}>
                {activeProject.num}
              </div>
              <div className="text-xs text-white/30 tracking-widest">{activeProject.year}</div>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2">
              {SPHERE_PROJECT_STYLES.map((_, i) => (
                <div key={i} style={{
                  width:  i === activeIdx ? 24 : 6,
                  height: 6, borderRadius: 3,
                  background: i === activeIdx ? activeProject.color : "rgba(255,255,255,0.15)",
                  transition: "all 0.4s ease",
                }} />
              ))}
            </div>

            {/* Scroll progress bar */}
            <div className="w-32 h-px bg-white/10 relative overflow-hidden rounded-full">
              <div
                ref={progressRef}
                className="absolute start-0 top-0 h-full rounded-full"
                style={{ background: activeProject.color, width: "0%" }}
              />
            </div>
          </div>
        </div>

        {/* Right: vertical nav pills */}
        <div className="absolute end-2 md:end-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-20">
          {SPHERE_PROJECT_STYLES.map((p, i) => (
            <div key={i} style={{
              width:  i === activeIdx ? 6 : 3,
              height: i === activeIdx ? 32 : 16,
              borderRadius: 3,
              background: i === activeIdx ? p.color : "rgba(255,255,255,0.15)",
              transition: "all 0.4s ease",
            }} />
          ))}
        </div>
      </section>

      {/* ── ALL WORK GRID ── */}
      <section className="py-20 md:py-32 container mx-auto px-6 lg:px-20">
        <div className="flex items-end justify-between mb-10 md:mb-16">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter">{t.projects.allWork}</h2>
          <span className="text-white/30 text-sm">{interpolate(t.projects.projectCount, { count: N })}</span>
        </div>
        <div className="grid md:grid-cols-2 gap-5 md:gap-8">
          {projects.map((project, i) => (
            <div
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}`)}
              className="group relative overflow-hidden rounded-3xl cursor-pointer aspect-[4/3] sm:aspect-video"
              data-cursor-grow=""
            >
              <img
                src={project.image}
                alt={project.name}
                loading={i < 2 ? "eager" : "lazy"}
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `linear-gradient(135deg, ${project.color}20, transparent)` }}
              />
              <div className="absolute inset-0 p-5 md:p-8 flex flex-col justify-end">
                <span className="text-xs font-bold tracking-widest mb-2 uppercase" style={{ color: project.color }}>
                  {project.category}
                </span>
                <h3 className="text-2xl md:text-3xl font-black tracking-tighter mb-1">{project.name}</h3>
                <p className="text-white/60 text-sm md:mb-4">{project.tagline}</p>
                <div
                  className="hidden md:flex items-center gap-2 text-sm font-bold opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                  style={{ color: project.color }}
                >
                  {t.projects.viewCaseStudy} <ArrowForward size={14} />
                </div>
              </div>
              <div className="absolute top-6 end-6 text-4xl font-black opacity-10" style={{ fontFamily: "monospace" }}>
                {project.num}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
