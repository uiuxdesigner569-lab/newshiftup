import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Check } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { interpolate, useI18n } from "@/i18n";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Project "Key features" as a horizontal track: the section pins while the
 * feature cards (filled with the project colour) slide across with the
 * scroll, each straightening and scaling up as it enters. A rail under the
 * heading shows how far through the list you are.
 */
export function ProjectFeaturesTrack({ features, color }: { features: string[]; color: string }) {
  const { t, isRTL } = useI18n();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const track = el?.querySelector<HTMLElement>(".ft-track");
      const view = el?.querySelector<HTMLElement>(".ft-view");
      if (!el || !track || !view) return;
      // How far the track must travel for its last card to line up with the
      // container's inner edge (clientWidth includes the side padding).
      const dist = () => {
        const cs = getComputedStyle(view);
        const inner = view.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return Math.max(0, track.scrollWidth - inner);
      };

      const tween = gsap.to(track, {
        x: () => (isRTL ? dist() : -dist()),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          // Measure the pin before the page's other triggers so the sections
          // below account for its spacing, even after a language switch.
          refreshPriority: 1,
        },
      });

      gsap.fromTo(
        el.querySelector(".ft-progress"),
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist()}`, scrub: true, refreshPriority: 1 },
        },
      );

      gsap.utils.toArray<HTMLElement>(".ft-card", el).forEach((card) => {
        gsap.fromTo(
          card.querySelector(".ft-card-inner"),
          { opacity: 0.35, scale: 0.86, rotate: isRTL ? 4 : -4 },
          {
            opacity: 1,
            scale: 1,
            rotate: 0,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              // Ends early enough that the last card is upright when the track stops.
              start: isRTL ? "right 0%" : "left 100%",
              end: isRTL ? "right 25%" : "left 75%",
              scrub: true,
            },
          },
        );
      });

      gsap.fromTo(
        el.querySelectorAll(".ft-head > *"),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 70%" } },
      );

      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [features, isRTL, color], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="flex h-[100dvh] flex-col justify-center overflow-hidden">
      <div className="ft-head container mx-auto mb-10 flex w-full flex-wrap items-end justify-between gap-6 px-6 md:px-12 lg:px-20">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-px w-8" style={{ background: color }} />
            <span className="text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color }}>
              {t.projectPage.featuresTitle}
            </span>
          </div>
          <h3 className="mt-5 text-4xl font-medium text-white md:text-6xl">
            {interpolate(t.projectPage.featuresHeading, { count: pad(features.length) })}
          </h3>
        </div>
        <div className="h-px w-full max-w-xs bg-white/10">
          <div className="ft-progress h-full w-full" style={{ background: color, transformOrigin: isRTL ? "right" : "left" }} />
        </div>
      </div>

      <div className="ft-view container mx-auto w-full px-6 md:px-12 lg:px-20">
        <div className="ft-track flex w-max gap-5">
          {features.map((feature, i) => (
            <div key={feature} className="ft-card w-[78vw] sm:w-[46vw] lg:w-[30vw] lg:max-w-[460px]">
              <div
                className="ft-card-inner relative flex h-[50vh] min-h-[320px] flex-col justify-between overflow-hidden rounded-[2rem] border border-white/15 p-7 md:p-9"
                style={{
                  background: `radial-gradient(120% 80% at ${isRTL ? "100%" : "0%"} 0%, rgba(255,255,255,0.18), transparent 55%), linear-gradient(160deg, ${color}, color-mix(in srgb, ${color} 45%, #050505))`,
                }}
              >
                <span className="font-display text-7xl font-black leading-none text-white md:text-8xl">{pad(i + 1)}</span>
                <div>
                  <span className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white">
                    <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                  <p className="text-2xl font-medium leading-snug text-white md:text-3xl">{feature}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
