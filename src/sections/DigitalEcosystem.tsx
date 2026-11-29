import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";


const WORLDS = [
  { name: "AI & ML", sub: "Intelligent Systems", color: "#713DAD", glow: "rgba(113,61,173,0.5)", x: -80, y: -40, z: -100, size: 120 },
  { name: "FinTech", sub: "Financial Infrastructure", color: "#FF6B35", glow: "rgba(255,107,53,0.5)", x: 260, y: 80, z: -320, size: 100 },
  { name: "E-Commerce", sub: "Commerce Platforms", color: "#FFB100", glow: "rgba(255,177,0,0.5)", x: -280, y: 40, z: -320, size: 95 },
  { name: "Health Tech", sub: "Digital Health", color: "#4BC8C8", glow: "rgba(75,200,200,0.5)", x: 120, y: -100, z: -580, size: 110 },
  { name: "SaaS", sub: "Cloud Products", color: "#7B61FF", glow: "rgba(123,97,255,0.5)", x: -200, y: 100, z: -820, size: 90 },
  { name: "Mobile", sub: "Native Applications", color: "#FF4E8E", glow: "rgba(255,78,142,0.5)", x: 280, y: -60, z: -820, size: 85 },
];

const STARS = Array.from({ length: 150 }, () => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  r: Math.random() * 1.8 + 0.3,
  o: Math.random() * 0.5 + 0.05,
}));

export function DigitalEcosystem() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const hudTextRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!sectionRef.current || !sceneRef.current) return;

    // Heading entrance
    gsap.from(".eco-heading", {
      y: 50, opacity: 0, duration: 1.2, ease: "power4.out",
      scrollTrigger: { trigger: sectionRef.current, start: "top 80%" }
    });

    // World orbs pulse
    gsap.utils.toArray<HTMLElement>(".world-orb").forEach((orb, i) => {
      gsap.to(orb, {
        scale: 1.08,
        duration: 2.5 + i * 0.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: i * 0.3,
      });
    });

    // World label flicker
    gsap.utils.toArray<HTMLElement>(".world-label").forEach((label, i) => {
      gsap.from(label, {
        opacity: 0,
        scale: 0.7,
        duration: 0.6,
        ease: "back.out(2)",
        scrollTrigger: { trigger: sectionRef.current, start: "top 60%" },
        delay: i * 0.12,
      });
    });

    // Camera travel — scene translateZ forward
    const totalScroll = window.innerHeight * 5;

    gsap.to(sceneRef.current, {
      z: 900,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${totalScroll}`,
        pin: true,
        scrub: 1.5,
        anticipatePin: 1,
        onUpdate(self) {
          // Background depth shift
          if (bgRef.current) {
            const r = Math.round(3 + self.progress * 5);
            const g = Math.round(4 + self.progress * 6);
            const b = Math.round(18 + self.progress * 12);
            bgRef.current.style.background = `rgb(${r},${g},${b})`;
          }
          // HUD updates
          if (hudTextRef.current) {
            const worldIdx = Math.min(WORLDS.length - 1, Math.floor(self.progress * WORLDS.length));
            const w = WORLDS[worldIdx];
            hudTextRef.current.textContent = w.name;
            hudTextRef.current.style.color = w.color;
          }
        },
      },
    });

    // Subtle Y drift on camera
    gsap.to(sceneRef.current, {
      y: -80,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${totalScroll}`,
        scrub: 2,
      },
    });

    // Connection paths animate
    gsap.from(".eco-path", {
      strokeDashoffset: 600,
      duration: 3,
      stagger: 0.3,
      ease: "power2.out",
      scrollTrigger: { trigger: sectionRef.current, start: "top 60%" },
    });

  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="digital-ecosystem"
      className="relative h-screen overflow-hidden"
      style={{ background: "#030412" }}
      data-testid="section-ecosystem"
    >
      {/* Depth BG */}
      <div ref={bgRef} className="absolute inset-0 transition-none" style={{ background: "#030412" }} />

      {/* Star field */}
      <div className="absolute inset-0 pointer-events-none">
        {STARS.map((s, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`, top: `${s.y}%`,
              width: s.r, height: s.r,
              background: "white",
              opacity: s.o,
            }}
          />
        ))}
      </div>

      {/* Section header */}
      <div className="absolute top-10 left-0 right-0 z-20 container mx-auto px-6 lg:px-20 md:px-12">
        <div className="eco-heading">
          <span className="text-xs font-bold tracking-[0.4em] uppercase text-white/20 block mb-1">Digital Ecosystem</span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-white/80">WE BUILD ACROSS EVERY FRONTIER</h2>
        </div>
      </div>

      {/* 3D Viewport */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ perspective: "1100px", perspectiveOrigin: "50% 50%" }}
      >
        <div
          ref={sceneRef}
          style={{
            transformStyle: "preserve-3d",
            position: "relative",
            width: 0,
            height: 0,
          }}
        >
          {/* Connection lines (flat SVG overlay — positioned in scene) */}
          <svg
            style={{
              position: "absolute",
              top: -400,
              left: -700,
              width: 1400,
              height: 800,
              pointerEvents: "none",
              opacity: 0.15,
            }}
          >
            {WORLDS.slice(0, -1).map((w, i) => {
              const next = WORLDS[i + 1];
              return (
                <line
                  key={i}
                  className="eco-path"
                  x1={700 + w.x}
                  y1={400 + w.y}
                  x2={700 + next.x}
                  y2={400 + next.y}
                  stroke={`url(#grad${i})`}
                  strokeWidth="1"
                  strokeDasharray="600"
                  strokeDashoffset="600"
                />
              );
            })}
            <defs>
              {WORLDS.slice(0, -1).map((w, i) => (
                <linearGradient key={i} id={`grad${i}`}>
                  <stop offset="0%" stopColor={w.color} />
                  <stop offset="100%" stopColor={WORLDS[i + 1].color} />
                </linearGradient>
              ))}
            </defs>
          </svg>

          {/* World orbs */}
          {WORLDS.map((world, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                transformStyle: "preserve-3d",
                transform: `translate3d(${world.x}px, ${world.y}px, ${world.z}px)`,
              }}
            >
              {/* Outer glow halo */}
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: world.size * 2.4,
                height: world.size * 2.4,
                marginTop: -world.size * 1.2,
                marginLeft: -world.size * 1.2,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${world.glow} 0%, transparent 70%)`,
                filter: "blur(25px)",
              }} />

              {/* Main orb */}
              <div
                className="world-orb"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: world.size,
                  height: world.size,
                  marginTop: -world.size / 2,
                  marginLeft: -world.size / 2,
                  borderRadius: "50%",
                  background: `radial-gradient(circle at 35% 35%, ${world.color}cc 0%, ${world.color}40 60%, ${world.color}10 100%)`,
                  border: `1px solid ${world.color}60`,
                  boxShadow: `0 0 40px 10px ${world.color}30, inset 0 0 20px ${world.color}20`,
                }}
              />

              {/* Ring around orb */}
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: world.size * 1.6,
                height: world.size * 1.6,
                marginTop: -world.size * 0.8,
                marginLeft: -world.size * 0.8,
                borderRadius: "50%",
                border: `1px solid ${world.color}25`,
              }} />

              {/* Label */}
              <div
                className="world-label"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, calc(-50% + " + (world.size / 2 + 20) + "px))",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  pointerEvents: "none",
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: "0.1em", color: world.color, textTransform: "uppercase" }}>{world.name}</div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>{world.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HUD - active world indicator */}
      <div className="absolute bottom-10 left-0 right-0 z-20 flex items-center justify-between container mx-auto px-6 lg:px-20 md:px-12">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-white/20 animate-pulse" />
          <div ref={hudTextRef} className="text-xs tracking-widest" style={{ color: WORLDS[0].color, fontWeight: 800, fontSize: 11, letterSpacing: "0.35em", textTransform: "uppercase" }}>
            {WORLDS[0].name}
          </div>
        </div>
        <div className="text-xs text-white/20 tracking-widest uppercase font-medium">Scroll to travel</div>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none z-10" style={{
        background: "radial-gradient(ellipse at center, transparent 40%, rgba(3,4,18,0.8) 100%)"
      }} />
    </section>
  );
}
