/**
 * AllProjectsShowcase — full editorial project list.
 * Each project takes a large alternating row (image left / right) instead of a
 * grid, revealed on scroll with GSAP and a gentle image parallax.
 */
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import { useCaseStudies } from "@/data/caseStudies";

export function AllProjectsShowcase() {
  const projects = useCaseStudies();
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.utils.toArray<HTMLElement>(".ap-head").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      gsap.utils.toArray<HTMLElement>(".ap-row").forEach((row, i) => {
        const media = row.querySelector(".ap-media");
        const copy = row.querySelector(".ap-copy");
        gsap.from(media, {
          opacity: 0,
          x: i % 2 === 0 ? 60 : -60,
          scale: 0.96,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 78%" },
        });
        gsap.from(copy, {
          opacity: 0,
          y: 44,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 78%" },
        });
        gsap.to(media, {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: rootRef, dependencies: [projects.length] },
  );

  return (
    <section ref={rootRef} className="relative overflow-hidden bg-[#050505] py-28 text-white md:py-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "92px 92px",
        }}
      />

      <div className="container relative z-10 mx-auto max-w-6xl px-6 lg:px-20">
        <header className="ap-head mb-24 max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.42em] text-white/45">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B35]" />
            The Complete Work
          </p>
          <h2
            className="mb-6 font-black uppercase leading-[0.88] tracking-[-0.04em]"
            style={{ fontSize: "clamp(2.25rem, 7vw, 5.5rem)" }}
          >
            Everything <span className="text-gradient">We've Built.</span>
          </h2>
          <p className="max-w-xl text-base font-light leading-relaxed text-white/50">
            Explore the full collection of digital products, platforms, experiences, and systems
            we've designed and developed.
          </p>
        </header>

        <div className="space-y-28 md:space-y-40">
          {projects.map((p, i) => {
            const imageRight = i % 2 === 0;
            return (
              <article
                key={p.slug}
                className="ap-row grid items-center gap-10 border-t border-white/10 pt-12 md:grid-cols-2 md:gap-16"
              >
                <div
                  className={`ap-copy ${imageRight ? "md:order-1" : "md:order-2"}`}
                >
                  <div className="mb-6 flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.32em] text-white/40">
                    <span className="text-[#FF6B35]">{p.num}</span>
                    <span className="h-px w-10 bg-white/20" />
                    <span>{p.year}</span>
                  </div>
                  <h3
                    className="mb-4 font-display font-black uppercase leading-[0.95] tracking-tight"
                    style={{ fontSize: "clamp(1.75rem, 3.4vw, 3rem)" }}
                  >
                    {p.title}
                  </h3>
                  <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[#FFB100]">
                    {p.tagline}
                  </p>
                  <p className="mb-8 max-w-md text-sm font-light leading-relaxed text-white/50">
                    {p.built}
                  </p>
                  <div className="mb-8 flex flex-wrap gap-2">
                    {p.services.map((s) => (
                      <span
                        key={s}
                        className="border border-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/case-studies/${p.slug}`}
                    className="group inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-white transition-colors hover:text-[#FF6B35]"
                  >
                    View Case Study
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>

                <Link
                  href={`/case-studies/${p.slug}`}
                  data-cursor-text={p.title}
                  className={`ap-media group relative block overflow-hidden rounded-[14px] border border-white/[0.12] ${
                    imageRight ? "md:order-2" : "md:order-1"
                  }`}
                >
                  <img
                    src={p.image}
                    alt={`${p.title} — ${p.tagline}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
