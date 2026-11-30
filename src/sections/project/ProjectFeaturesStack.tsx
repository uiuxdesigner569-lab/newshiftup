import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Check } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useI18n } from "@/i18n";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Project "Key features" as stacked cards: each feature is a large sticky card
 * that slides over the previous one while it scales back and dims. A sticky
 * side panel counts the active feature (01 / 08) and fills a progress rail.
 */
export function ProjectFeaturesStack({ features, color }: { features: string[]; color: string }) {
  const { t, isRTL } = useI18n();
  const root = useRef<HTMLElement>(null);
  const n = features.length;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const cards = gsap.utils.toArray<HTMLElement>(".fs-card", el);
      const counter = el.querySelector<HTMLElement>(".fs-current");
      const bar = el.querySelector<HTMLElement>(".fs-bar");

      gsap.fromTo(
        el.querySelectorAll(".fs-head > *"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 75%" } },
      );

      cards.forEach((card, i) => {
        const inner = card.querySelector<HTMLElement>(".fs-card-inner");
        if (!inner) return;
        // Card content rises in as the card arrives.
        gsap.fromTo(
          inner.querySelectorAll(".fs-in"),
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 70%" } },
        );
        // The card behind scales back and dims while the next one slides over it.
        if (i < cards.length - 1) {
          gsap.to(inner, {
            scale: 0.9,
            filter: "brightness(0.55)",
            ease: "none",
            scrollTrigger: { trigger: cards[i + 1], start: "top 55%", end: "top 20%", scrub: true },
          });
        }
      });

      let active = -1;
      ScrollTrigger.create({
        trigger: el.querySelector(".fs-list"),
        start: "top 55%",
        end: "bottom 80%",
        onUpdate: (st) => {
          const i = Math.min(n - 1, Math.floor(st.progress * n));
          if (i === active) return;
          active = i;
          if (counter) counter.textContent = pad(i + 1);
          if (bar) gsap.to(bar, { scaleY: (i + 1) / n, duration: 0.5, ease: "power3.out" });
        },
      });
    },
    { scope: root, dependencies: [features, isRTL, color], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="container mx-auto px-6 py-16 md:px-12 md:py-32 lg:px-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="fs-head lg:sticky lg:top-[18vh]">
            <div className="flex items-center gap-3">
              <div className="h-px w-8" style={{ background: color }} />
              <span className="text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color }}>
                {t.projectPage.featuresTitle}
              </span>
            </div>
            <div className="mt-8 flex items-end gap-5">
              <div className="relative h-24 w-px bg-white/10 md:h-32">
                <div className="fs-bar absolute inset-0 origin-top scale-y-0" style={{ background: color }} />
              </div>
              <div className="font-display font-black leading-none">
                <span className="fs-current text-[5rem] text-white md:text-[8rem]">01</span>
                <span className="text-2xl text-white/25 md:text-3xl"> / {pad(n)}</span>
              </div>
            </div>
            <p className="mt-6 max-w-xs text-lg text-white/50">{t.projectPage.featuresLead}</p>
          </div>
        </div>

        <div className="fs-list lg:col-span-8">
          {features.map((feature, i) => (
            <div key={feature} className="fs-card sticky mb-[6vh] last:mb-0" style={{ top: `calc(18vh + ${i * 12}px)` }}>
              <div
                className="fs-card-inner relative flex h-[44vh] min-h-[280px] flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 p-7 md:p-10"
                style={{
                  transformOrigin: "50% 0%",
                  background: `radial-gradient(90% 120% at ${isRTL ? "100%" : "0%"} 0%, ${color}2e, transparent 55%), #0d0d0d`,
                }}
              >
                <div className="flex items-start justify-between">
                  <span
                    className="fs-in inline-flex h-12 w-12 items-center justify-center rounded-full border"
                    style={{ borderColor: `${color}66`, background: `${color}18`, color }}
                  >
                    <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className="fs-in font-mono text-sm text-white/35">
                    {t.projectPage.featureLabel} {pad(i + 1)}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 end-6 font-display text-[12rem] font-black leading-none text-transparent md:text-[16rem]"
                  style={{ WebkitTextStroke: `1px ${color}40` }}
                >
                  {pad(i + 1)}
                </span>
                <p className="fs-in relative max-w-xl text-3xl font-medium leading-snug text-white md:text-5xl">{feature}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
