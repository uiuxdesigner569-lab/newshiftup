import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { useI18n } from "@/i18n";
import { SectionHeading } from "@/components/SectionHeading";

/** Visual metadata only — copy is index-matched from the dictionary. */
const BENEFIT_COLORS = ["#713DAD", "#4B9CD3", "#E0752D", "#2FBF9B"];

const n2 = (i: number) => String(i + 1).padStart(2, "0");

export function BenefitsSection() {
  const { t, isRTL } = useI18n();
  const BENEFITS = BENEFIT_COLORS.map((color, i) => ({ color, ...t.benefits.items[i] }));
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".bn-item");
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: ".bn-grid", start: "top 80%", once: true },
        });

        items.forEach((item, i) => {
          const at = i * 0.12;
          tl.fromTo(
            item.querySelector(".bn-line"),
            { scaleX: 0 },
            { scaleX: 1, duration: 0.8, ease: "power2.inOut" },
            at,
          )
            .fromTo(
              item.querySelector(".bn-num"),
              { yPercent: 105 },
              { yPercent: 0, duration: 0.7 },
              at + 0.15,
            )
            .fromTo(
              item.querySelectorAll(".bn-copy"),
              { y: 16, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.6, stagger: 0.06 },
              at + 0.25,
            );
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [isRTL], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-white/5 bg-[#050505] py-24 md:py-28"
      data-testid="section-benefits"
    >
      <div className="container relative z-10 mx-auto px-6 md:px-12 lg:px-20">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow={t.headings.benefits.eyebrow}
                lead={t.headings.benefits.lead}
                accent={t.headings.benefits.accent}
                supporting={t.headings.benefits.supporting}
              />
            </div>
          </div>

          <div className="bn-grid grid gap-x-12 gap-y-12 sm:grid-cols-2">
            {BENEFITS.map((b, i) => (
              <article key={i} className="bn-item group relative pt-6">
                <span
                  className="bn-line absolute inset-x-0 top-0 h-px bg-white/10"
                  style={{ transformOrigin: isRTL ? "right center" : "left center" }}
                />
                <span
                  className="absolute top-0 h-px w-12 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ltr:left-0 rtl:right-0"
                  style={{ background: b.color }}
                />
                <span className="block overflow-hidden pb-1 transition-transform duration-500 group-hover:-translate-y-1">
                  <span
                    className="bn-num inline-block font-black leading-none"
                    style={{
                      fontSize: "3.25rem",
                      backgroundImage: `linear-gradient(160deg, ${b.color}, ${b.color}55)`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }}
                  >
                    {n2(i)}
                  </span>
                </span>
                <h3 className="bn-copy mt-5 text-xl font-bold tracking-tight md:text-2xl">
                  {b.title}
                </h3>
                <p className="bn-copy mt-2 text-sm leading-relaxed text-white/50 md:text-base">
                  {b.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
