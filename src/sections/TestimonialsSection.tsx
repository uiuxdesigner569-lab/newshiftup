import { useRef, forwardRef, useCallback, type MutableRefObject } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { useI18n } from "@/i18n";
import { useDirSign } from "@/lib/rtl";
import { SectionHeading } from "@/components/SectionHeading";

export const TestimonialsSection = forwardRef<HTMLElement, {}>(function TestimonialsSection(props, ref) {
  const { t } = useI18n();
  const dirSign = useDirSign();
  const testimonials = t.testimonials.items;
  const marqueeRef = useRef<HTMLDivElement>(null);
  const tweenRef   = useRef<gsap.core.Tween | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const setSectionRef = useCallback((node: HTMLElement | null) => {
    sectionRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as MutableRefObject<HTMLElement | null>).current = node;
  }, [ref]);

  useGSAP(() => {
    if (!marqueeRef.current) return;

    // Travels toward the reading-end edge in both directions.
    tweenRef.current = gsap.to(marqueeRef.current, {
      xPercent: -50 * dirSign,
      ease: "none",
      duration: 30,
      repeat: -1,
    });
  }, []);

  const pause = () => tweenRef.current?.pause();
  const play  = () => tweenRef.current?.play();

  return (
    <section ref={setSectionRef} className="py-32 bg-[#050505] overflow-hidden" data-testid="section-testimonials">
      <div className="container mx-auto px-6 lg:px-20 md:px-12 mb-12">
        <SectionHeading eyebrow={t.headings.testimonials.eyebrow} lead={t.headings.testimonials.lead} accent={t.headings.testimonials.accent} />
      </div>

      <div className="relative w-[200vw] sm:w-[150vw] overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#050505] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#050505] to-transparent z-10 pointer-events-none" />

        <div
          ref={marqueeRef}
          className="flex gap-6 w-max"
          onMouseEnter={pause}
          onMouseLeave={play}
        >
          {[...testimonials, ...testimonials].map((t, i) => (
            <div key={i} className="glass-card p-8 rounded-2xl w-[350px] md:w-[450px] flex-shrink-0">
              <div className="text-4xl text-[#713DAD] mb-4">"</div>
              <p className="text-lg mb-6 leading-relaxed text-white/90">"{t.text}"</p>
              <div>
                <div className="font-bold">{t.author}</div>
                <div className="text-white/50 text-sm">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
