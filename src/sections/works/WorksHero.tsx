/**
 * WorksHero — editorial hero for the Case Studies page.
 * Dark #050505 stage, subtle technical grid, ambient brand glows,
 * GSAP entrance sequence and slow-floating decorative elements.
 */
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Download } from "lucide-react";

/** Replace this file with the final portfolio PDF (same path) when it's ready. */
export const PORTFOLIO_PDF = "/portfolio/shift-up-full-portfolio.pdf";

export function WorksHero() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".wh-eyebrow", { opacity: 0, y: 14, duration: 0.45 })
        .from(
          ".wh-word",
          {
            yPercent: 115,
            opacity: 0,
            duration: 0.85,
            stagger: 0.12,
            clipPath: "inset(100% 0% 0% 0%)",
          },
          "-=0.15",
        )
        .from(".wh-p1", { opacity: 0, y: 20, filter: "blur(6px)", duration: 0.5 }, "-=0.35")
        .from(".wh-p2", { opacity: 0, y: 18, duration: 0.45 }, "-=0.3")
        .from(".wh-cta", { opacity: 0, y: 16, scale: 0.96, duration: 0.45 }, "-=0.25");

      // Slow floating technical elements
      gsap.utils.toArray<HTMLElement>(".wh-float").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 === 0 ? -26 : 22,
          x: i % 3 === 0 ? 16 : -14,
          duration: 9 + i * 1.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#050505] py-32 text-white"
    >
      {/* technical grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "78px 78px",
          maskImage: "radial-gradient(ellipse at center, #000 35%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, #000 35%, transparent 78%)",
        }}
      />

      {/* ambient brand light */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-1/4 h-[26rem] w-[26rem] rounded-full bg-[#713DAD] opacity-[0.14] blur-[150px]" />
        <div className="absolute -right-16 bottom-0 h-[24rem] w-[24rem] rounded-full bg-[#FF6B35] opacity-[0.10] blur-[150px]" />
      </div>

      {/* floating decorative elements */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="wh-float absolute left-[12%] top-[22%] h-1.5 w-1.5 rounded-full bg-[#713DAD]" />
        <span className="wh-float absolute right-[16%] top-[30%] h-1 w-1 rounded-full bg-[#FF6B35]" />
        <span className="wh-float absolute left-[22%] bottom-[18%] h-24 w-px bg-gradient-to-b from-transparent via-white/25 to-transparent" />
        <span className="wh-float absolute right-[24%] bottom-[26%] h-16 w-16 rounded-full border border-white/10" />
        <span className="wh-float absolute left-[8%] bottom-[38%] h-10 w-10 border border-white/10" />
        <span className="wh-float absolute right-[10%] top-[58%] h-px w-28 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto max-w-4xl px-6 lg:px-20 text-center">
        <div className="wh-eyebrow mb-10 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.42em] text-white/55">
          <span className="h-1.5 w-1.5 rounded-full bg-[#713DAD]" />
          The Shift Sphere
        </div>

        <h1 className="mb-10 font-black uppercase leading-[0.82] tracking-[-0.05em]">
          <span className="ar-clip block overflow-hidden">
            <span className="wh-word block" style={{ fontSize: "clamp(3.5rem, 13vw, 11rem)" }}>
              Our
            </span>
          </span>
          <span className="ar-clip block overflow-hidden">
            <span
              className="wh-word mx-auto block w-fit text-gradient"
              style={{ fontSize: "clamp(3.5rem, 13vw, 11rem)" }}
            >
              Work
            </span>
          </span>
        </h1>

        <p className="wh-p1 mx-auto mb-6 max-w-2xl text-lg font-light leading-relaxed text-white/80 md:text-xl">
          At Shift Up, every project starts with a clear goal: build a system that works, scales,
          and supports the people using it every day.
        </p>
        <p className="wh-p2 mx-auto mb-12 max-w-xl text-sm font-light leading-relaxed text-white/50 md:text-base">
          From LMS platforms and AI-powered learning tools to ERP systems, mobile apps, and
          multi-brand websites, our work is not just about development. It’s about creating digital
          ecosystems that make operations smarter, experiences smoother, and growth easier.
        </p>

        <a
          href={PORTFOLIO_PDF}
          download
          aria-label="Download Shift Up Full Portfolio PDF"
          className="wh-cta cta-button px-6 text-sm font-bold"
        >
          Download Full Portfolio
          <Download size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
