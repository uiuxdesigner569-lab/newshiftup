import { useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { Fingerprint, ShieldHalf, Handshake, Rocket } from "lucide-react";
import { useI18n } from "@/i18n";
import { SectionHeading } from "@/components/SectionHeading";

/** Icons only — copy is index-matched from the dictionary. */
const BENEFIT_ICONS = [Fingerprint, ShieldHalf, Handshake, Rocket];

/** The logo's own ramp: deep purple into orange and yellow. */
const BRAND_RAMP = "linear-gradient(100deg, #713DAD 0%, #F15533 55%, #FFC11E 100%)";
const WARM_RAMP = "linear-gradient(140deg, #F15533 0%, #FCA125 60%, #FFC11E 100%)";
const ACTIVE_PANEL = "linear-gradient(115deg, #2B164C 0%, #3A1A53 55%, #4A1E5C 100%)";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Why Shift Up" as a gear selector: four reasons in a ruled list, one engaged
 * at a time. The engaged row follows the scroll position (and the pointer on
 * desktop), and the large gear number beside the heading shifts up with it.
 */
export function BenefitsSection() {
  const { t } = useI18n();
  const items = t.benefits.items;
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>(".benefit-row");

      // Engage whichever row is crossing the middle band of the viewport.
      rows.forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 58%",
          end: "bottom 42%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(rows, {
        y: 36,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.09,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: sectionRef.current, start: "top 72%", once: true },
      });
      gsap.from(".benefit-gear", {
        y: 24,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.15,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: sectionRef.current, start: "top 72%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative border-y border-white/5 bg-[#050505] py-24 md:py-32"
      data-testid="section-benefits"
    >
      <div className="container relative z-10 mx-auto px-6 md:px-12 lg:px-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Heading + gear indicator */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow={t.headings.benefits.eyebrow}
                lead={t.headings.benefits.lead}
                accent={t.headings.benefits.accent}
                supporting={t.headings.benefits.supporting}
              />

              <div className="benefit-gear mt-14 hidden items-end gap-6 lg:flex" aria-hidden="true">
                <div className="overflow-hidden">
                  <span
                    key={active}
                    className="block font-black leading-[0.8] tracking-[-0.06em] tabular-nums text-[168px] animate-in fade-in slide-in-from-bottom-6 duration-300 motion-reduce:animate-none"
                    style={{
                      background: BRAND_RAMP,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {pad(active + 1)}
                  </span>
                </div>

                <div className="flex flex-col gap-3 pb-3">
                  <span className="text-sm font-bold tabular-nums text-white/35">
                    / {pad(items.length)}
                  </span>
                  <div className="flex gap-1.5">
                    {items.map((item, i) => (
                      <span
                        key={item.title}
                        className="h-1 rounded-full transition-all duration-300 motion-reduce:transition-none"
                        style={{
                          width: i === active ? 40 : 14,
                          background: i === active ? WARM_RAMP : "rgba(255,255,255,0.14)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ruled list of reasons */}
          <ol className="lg:col-span-7">
            {items.map((item, i) => {
              const Icon = BENEFIT_ICONS[i];
              const isActive = i === active;
              return (
                <li
                  key={item.title}
                  className="benefit-row group relative border-t border-white/10 last:border-b"
                  data-active={isActive}
                  onMouseEnter={() => setActive(i)}
                >
                  {/* Engaged panel */}
                  <div
                    className="pointer-events-none absolute inset-x-0 inset-y-px rounded-2xl opacity-0 transition-opacity duration-300 group-data-[active=true]:opacity-100 motion-reduce:transition-none"
                    style={{ background: ACTIVE_PANEL }}
                    aria-hidden="true"
                  />

                  <div className="relative flex items-start gap-4 px-4 py-7 sm:gap-6 sm:px-6 md:py-9">
                    <span className="mt-1.5 w-7 shrink-0 text-sm font-bold tabular-nums text-white/30 transition-colors duration-300 group-data-[active=true]:text-[#FCA125] md:mt-2.5">
                      {pad(i + 1)}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-2xl font-black leading-tight tracking-[-0.02em] text-white/55 transition-colors duration-300 group-data-[active=true]:text-white md:text-[2rem]">
                        {item.title}
                      </h3>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/40 transition-colors duration-300 group-data-[active=true]:text-white/75 md:text-base">
                        {item.desc}
                      </p>
                    </div>

                    <span
                      className="relative mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/45 transition-colors duration-300 group-data-[active=true]:border-transparent group-data-[active=true]:text-[#1B0C30] md:h-14 md:w-14"
                      aria-hidden="true"
                    >
                      <span
                        className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-data-[active=true]:opacity-100 motion-reduce:transition-none"
                        style={{ background: WARM_RAMP }}
                      />
                      <Icon className="relative h-5 w-5 md:h-6 md:w-6" strokeWidth={1.75} />
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
