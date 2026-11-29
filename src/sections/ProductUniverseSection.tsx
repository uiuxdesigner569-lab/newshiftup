import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";


const PRODUCTS = [
  { id: 0, name: "SaaS Platforms", tagline: "Multi-tenant cloud products at scale", count: "18+", color: "#713DAD", x: 18, y: 10, depth: 1.3, size: 158, icon: "⊞" },
  { id: 1, name: "Mobile Apps", tagline: "Native iOS & Android experiences", count: "12+", color: "#FF6B35", x: 73, y: 9, depth: 0.7, size: 132, icon: "◻" },
  { id: 2, name: "AI Solutions", tagline: "Machine learning & LLM integration", count: "8+", color: "#4B9CD3", x: 44, y: 38, depth: 1.6, size: 180, icon: "✦" },
  { id: 3, name: "Web Applications", tagline: "Fast, scalable, accessible web apps", count: "22+", color: "#FFB100", x: 12, y: 67, depth: 0.9, size: 138, icon: "◈" },
  { id: 4, name: "Startup MVPs", tagline: "Zero to launch in weeks", count: "15+", color: "#7B61FF", x: 77, y: 63, depth: 1.1, size: 148, icon: "◉" },
  { id: 5, name: "Enterprise Systems", tagline: "Mission-critical platforms", count: "6+", color: "#FF4E8E", x: 45, y: 86, depth: 0.85, size: 128, icon: "◎" },
];

const CONNECTIONS = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]];

export function ProductUniverseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const universeRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!sectionRef.current) return;

    // Header entrance
    gsap.from(".universe-heading", {
      y: 60, opacity: 0, duration: 1.2, ease: "power4.out",
      scrollTrigger: { trigger: sectionRef.current, start: "top 80%" }
    });

    // Planet entrance: each materializes with scale + blur → clear
    gsap.utils.toArray<HTMLElement>(".planet-wrap").forEach((el, i) => {
      gsap.fromTo(el,
        { opacity: 0, scale: 0.2, filter: "blur(20px)" },
        {
          opacity: 1, scale: 1, filter: "blur(0px)",
          duration: 1.0, ease: "back.out(1.8)",
          scrollTrigger: { trigger: sectionRef.current, start: "top 65%" },
          delay: i * 0.1,
        }
      );
    });

    // Connection lines draw in
    gsap.utils.toArray<SVGLineElement>(".conn-line").forEach((line, i) => {
      const len = 300;
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(line, {
        strokeDashoffset: 0,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 55%" },
        delay: 0.3 + i * 0.15,
      });
    });

    // Planet float
    PRODUCTS.forEach((_, i) => {
      gsap.to(`.planet-float-${i}`, {
        y: (i % 2 === 0 ? -1 : 1) * (12 + i * 2),
        duration: 2.8 + i * 0.4,
        repeat: -1, yoyo: true, ease: "sine.inOut",
        delay: i * 0.35,
      });
    });

    // Orbital ring slow spin
    PRODUCTS.forEach((_, i) => {
      gsap.to(`.orbit-ring-${i}`, {
        rotation: 360,
        duration: 12 + i * 3,
        repeat: -1, ease: "none",
      });
    });

    // Count-up on hover: driven by ScrollTrigger instead
    gsap.utils.toArray<HTMLElement>(".planet-count").forEach((el) => {
      const target = parseFloat(el.dataset.target || "0");
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 1.5, ease: "power2.out",
        snap: { val: 1 },
        scrollTrigger: { trigger: sectionRef.current, start: "top 60%" },
        onUpdate: () => { el.textContent = Math.round(obj.val) + "+"; }
      });
    });

  }, { scope: sectionRef });

  // Mouse parallax — separate effect
  useEffect(() => {
    const universe = universeRef.current;
    if (!universe) return;

    let rafId: number;
    let tx = 0, ty = 0;

    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      tx = (e.clientX - cx) / cx;
      ty = (e.clientY - cy) / cy;

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        PRODUCTS.forEach((p, i) => {
          const strength = p.depth * 28;
          gsap.to(`.planet-mouse-${i}`, {
            x: tx * -strength,
            y: ty * -strength,
            duration: 0.9,
            ease: "power2.out",
            overwrite: "auto",
          });
        });
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="product-universe"
      className="relative py-24 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #050505 0%, #060210 40%, #050505 100%)" }}
      data-testid="section-product-universe"
    >
      {/* Deep space ambient glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[200px] opacity-[0.06]" style={{ background: "radial-gradient(circle, #713DAD, transparent)" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[220px] opacity-[0.05]" style={{ background: "radial-gradient(circle, #4B9CD3, transparent)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[180px] opacity-[0.06]" style={{ background: "radial-gradient(circle, #FF6B35, transparent)" }} />
      </div>

      {/* Header */}
      <div className="container mx-auto px-6 lg:px-20 md:px-12 mb-6 relative z-10">
        <div className="universe-heading flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-bold tracking-[0.4em] uppercase text-white/25 block mb-2">What We Build</span>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none">
              DIGITAL<br />
              <span style={{ WebkitTextFillColor: "transparent", background: "linear-gradient(135deg, #713DAD, #FF6B35)", WebkitBackgroundClip: "text" }}>UNIVERSE</span>
            </h2>
          </div>
          <p className="text-white/40 text-base max-w-xs leading-relaxed pb-2 font-light">
            Six product frontiers. One studio. Endless possibilities.
          </p>
        </div>
      </div>

      {/* Universe — the interactive space */}
      <div
        ref={universeRef}
        className="relative mx-auto"
        style={{ height: "min(85vh, 780px)", maxWidth: "1400px", padding: "0 24px" }}
      >
        {/* SVG connection lines */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            {CONNECTIONS.map(([fi, ti], i) => (
              <linearGradient
                key={i} id={`cg${i}`}
                x1={`${PRODUCTS[fi].x}%`} y1={`${PRODUCTS[fi].y}%`}
                x2={`${PRODUCTS[ti].x}%`} y2={`${PRODUCTS[ti].y}%`}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={PRODUCTS[fi].color} stopOpacity="0.35" />
                <stop offset="100%" stopColor={PRODUCTS[ti].color} stopOpacity="0.35" />
              </linearGradient>
            ))}
          </defs>
          {CONNECTIONS.map(([fi, ti], i) => (
            <line
              key={i}
              className="conn-line"
              x1={PRODUCTS[fi].x} y1={PRODUCTS[fi].y}
              x2={PRODUCTS[ti].x} y2={PRODUCTS[ti].y}
              stroke={`url(#cg${i})`}
              strokeWidth="0.12"
            />
          ))}
        </svg>

        {/* Planets */}
        {PRODUCTS.map((p) => (
          <div
            key={p.id}
            className={`planet-wrap planet-mouse-${p.id} absolute`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: "translate(-50%, -50%)",
              zIndex: Math.round(p.depth * 10),
            }}
          >
            <div className={`planet-float-${p.id}`}>
              {/* Outer halo */}
              <div style={{
                position: "absolute",
                top: "50%", left: "50%",
                width: p.size * 2.6, height: p.size * 2.6,
                marginTop: -p.size * 1.3, marginLeft: -p.size * 1.3,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${p.color}18 0%, transparent 70%)`,
                filter: "blur(30px)",
                pointerEvents: "none",
              }} />

              {/* Orbital ring */}
              <div
                className={`orbit-ring-${p.id}`}
                style={{
                  position: "absolute",
                  top: "50%", left: "50%",
                  width: p.size * 1.65, height: p.size * 1.65,
                  marginTop: -p.size * 0.825, marginLeft: -p.size * 0.825,
                  borderRadius: "50%",
                  border: `1px dashed ${p.color}30`,
                  pointerEvents: "none",
                }}
              />

              {/* Planet body */}
              <div
                className="relative cursor-pointer group"
                style={{ width: p.size, height: p.size }}
              >
                {/* Main orb */}
                <div style={{
                  position: "absolute", inset: 0,
                  borderRadius: "50%",
                  background: `radial-gradient(circle at 33% 33%, ${p.color}ee 0%, ${p.color}55 55%, ${p.color}18 100%)`,
                  border: `1px solid ${p.color}50`,
                  boxShadow: `0 0 40px 8px ${p.color}28, inset 0 0 24px ${p.color}18`,
                  transition: "box-shadow 0.4s ease",
                }} className="group-hover:shadow-[var(--planet-shadow)]" />

                {/* Inner highlight */}
                <div style={{
                  position: "absolute",
                  top: "15%", left: "18%",
                  width: "30%", height: "22%",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.18)",
                  filter: "blur(6px)",
                  pointerEvents: "none",
                }} />

                {/* Icon */}
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: p.size * 0.28,
                  color: "rgba(255,255,255,0.8)",
                  fontWeight: 900,
                  userSelect: "none",
                }}>
                  {p.icon}
                </div>

                {/* Count badge */}
                <div style={{
                  position: "absolute",
                  top: -8, right: -8,
                  background: p.color,
                  color: "white",
                  fontSize: 10,
                  fontWeight: 800,
                  padding: "2px 7px",
                  borderRadius: 20,
                  boxShadow: `0 0 12px ${p.color}80`,
                }}>
                  <span className="planet-count" data-target={parseInt(p.count)}>{p.count}</span>
                </div>
              </div>

              {/* Label below planet */}
              <div style={{
                position: "absolute",
                top: "100%",
                left: "50%",
                transform: "translateX(-50%)",
                marginTop: 14,
                textAlign: "center",
                whiteSpace: "nowrap",
                pointerEvents: "none",
              }}>
                <div style={{
                  fontWeight: 800,
                  fontSize: 12,
                  letterSpacing: "0.08em",
                  color: p.color,
                  textTransform: "uppercase",
                  marginBottom: 3,
                }}>
                  {p.name}
                </div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>
                  {p.tagline}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer CTA */}
      <div className="container mx-auto px-6 lg:px-20 md:px-12 pt-8 relative z-10 flex items-center justify-center">
        <Link
          href="/services"
          className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-sm tracking-wide border border-white/10 text-white/70 hover:text-white hover:border-white/25 hover:bg-white/[0.04] transition-all duration-300 group"
        >
          Explore All Services
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
