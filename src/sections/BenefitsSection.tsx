import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { Fingerprint, ShieldHalf, Handshake, Rocket } from "lucide-react";
import { useI18n } from "@/i18n";
import { SectionHeading } from "@/components/SectionHeading";
import { useDirSign } from "@/lib/rtl";

/** Visual metadata only — copy is index-matched from the dictionary. */
const BENEFIT_STYLES = [
  { icon: Fingerprint, color: "#713DAD" },
  { icon: ShieldHalf, color: "#4B9CD3" },
  { icon: Handshake, color: "#E0752D" },
  { icon: Rocket, color: "#2FBF9B" },
];

export function BenefitsSection() {
  const { t } = useI18n();
  const dirSign = useDirSign();
  const BENEFITS = BENEFIT_STYLES.map((style, i) => ({ ...style, ...t.benefits.items[i] }));
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const st = (trigger: Element | null, start = "top 82%") => ({
        trigger: trigger ?? undefined,
        start,
      });

      // Heading reveals are owned by <SectionHeading />
      // Cards: 3D tilt reveal
      gsap.utils.toArray<HTMLElement>(".benefit-card").forEach((card, i) => {
        gsap.from(card, {
          y: 70,
          opacity: 0,
          rotateX: -14,
          scale: 0.96,
          duration: 1,
          ease: "expo.out",
          delay: (i % 2) * 0.08,
          scrollTrigger: st(card, "top 88%"),
        });

        // Ambient float, unique per card
        gsap.to(card.querySelector(".benefit-orb"), {
          yPercent: 12,
          xPercent: 8 * dirSign,
          duration: 5 + i,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // Icon pop-in
        gsap.from(card.querySelector(".benefit-icon"), {
          scale: 0.4,
          rotate: -35,
          opacity: 0,
          duration: 0.9,
          ease: "back.out(2)",
          delay: 0.15,
          scrollTrigger: st(card, "top 88%"),
        });

        // Repeating shine sweep across the icon, along the reading direction
        gsap.to(card.querySelector(".benefit-icon-shine"), {
          x: 90 * dirSign,
          duration: 1.1,
          ease: "power2.inOut",
          repeat: -1,
          repeatDelay: 3 + i * 0.6,
          delay: i * 0.4,
        });

        // Magnetic hover
        const icon = card.querySelector(".benefit-icon");
        const onEnter = () => {
          gsap.to(card, { y: -8, duration: 0.4, ease: "power3.out" });
          gsap.to(icon, {
            scale: 1.12,
            rotate: 6,
            duration: 0.5,
            ease: "back.out(2.5)",
          });
        };
        const onLeave = () => {
          gsap.to(card, { y: 0, rotateY: 0, rotateX: 0, duration: 0.6, ease: "power3.out" });
          gsap.to(icon, { scale: 1, rotate: 0, x: 0, y: 0, duration: 0.5, ease: "power3.out" });
        };
        const onMove = (e: MouseEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(card, {
            rotateY: px * 7,
            rotateX: -py * 7,
            duration: 0.5,
            ease: "power2.out",
          });
          gsap.to(icon, {
            x: px * 10,
            y: py * 10,
            duration: 0.6,
            ease: "power2.out",
          });
        };
        card.addEventListener("mouseenter", onEnter);
        card.addEventListener("mouseleave", onLeave);
        card.addEventListener("mousemove", onMove);
      });

      // Scrub parallax: cards drift at slightly different speeds while scrolling
      gsap.utils.toArray<HTMLElement>(".benefit-card").forEach((card, i) => {
        gsap.to(card, {
          yPercent: i % 2 === 0 ? -6 : -12,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Background orbs react to scroll
      gsap.to(".benefit-bg-orb", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Counter numbers count up
      gsap.utils.toArray<HTMLElement>(".benefit-index").forEach((el) => {
        const target = Number(el.dataset.value);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.1,
          ease: "power2.out",
          scrollTrigger: st(el, "top 90%"),
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v)).padStart(2, "0");
          },
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="py-28 md:py-36 bg-[#050505] border-y border-white/5 relative overflow-hidden"
      data-testid="section-benefits"
    >
      <div
        className="benefit-bg-orb absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full blur-[200px] opacity-[0.10] pointer-events-none"
        style={{ background: "radial-gradient(circle, #713DAD, transparent)" }}
      />
      <div
        className="benefit-bg-orb absolute -bottom-52 -right-40 w-[560px] h-[560px] rounded-full blur-[220px] opacity-[0.08] pointer-events-none"
        style={{ background: "radial-gradient(circle, #713DAD, transparent)" }}
      />

      <div className="container mx-auto px-6 lg:px-20 md:px-12 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Sticky editorial column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow={t.headings.benefits.eyebrow}
                lead={t.headings.benefits.lead}
                accent={t.headings.benefits.accent}
                supporting={t.headings.benefits.supporting}
              />
            </div>
          </div>

          {/* Card mosaic */}
          <div
            className="lg:col-span-7 grid sm:grid-cols-2 gap-5"
            style={{ perspective: "1200px" }}
          >
            {BENEFITS.map((b, i) => (
              <article
                key={b.title}
                className={`benefit-card group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-7 will-change-transform ${
                  i % 3 === 0 ? "sm:mt-0" : ""
                } ${i === 1 ? "sm:mt-10" : ""} ${i === 3 ? "sm:mt-10" : ""}`}
              >
                <div
                  className="benefit-orb absolute -top-16 -right-16 w-44 h-44 rounded-full blur-[70px] opacity-30 pointer-events-none"
                  style={{ background: b.color }}
                />
                <div
                  className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${b.color}, transparent)`,
                  }}
                />

                <div className="relative flex items-start justify-between mb-8">
                  <div className="benefit-icon-wrap relative">
                    <div
                      className="absolute inset-0 rounded-2xl blur-lg opacity-40 group-hover:opacity-90 transition-opacity duration-500"
                      style={{ background: b.color }}
                    />
                    <div
                      className="benefit-icon relative inline-flex items-center justify-center w-14 h-14 rounded-2xl border border-white/10 overflow-hidden"
                      style={{
                        background: `linear-gradient(145deg, ${b.color}33, rgba(255,255,255,0.02) 70%)`,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), 0 8px 24px -12px ${b.color}`,
                      }}
                    >
                      <span className="benefit-icon-shine absolute -inset-y-4 -left-10 w-8 rotate-12 bg-white/25 blur-[6px]" />
                      <b.icon
                        className="relative w-6 h-6"
                        strokeWidth={1.5}
                        style={{ color: b.color }}
                      />
                    </div>
                  </div>
                  <span
                    className="benefit-index text-5xl font-black tracking-tighter leading-none text-white/[0.07]"
                    data-value={i + 1}
                  >
                    00
                  </span>
                </div>

                <h3 className="relative text-xl md:text-2xl font-bold tracking-tight mb-3">
                  {b.title}
                </h3>
                <p className="relative text-white/45 text-sm leading-relaxed">{b.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
