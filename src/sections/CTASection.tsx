import { forwardRef, useCallback, useRef, type MutableRefObject } from "react";
import { Link } from "@/lib/router-compat";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { useI18n } from "@/i18n";
import { useDirSign } from "@/lib/rtl";

type CTAContent = {
  headingTop: string;
  headingBottom: string;
  sub: string;
  button: string;
};

type CTASectionProps = {
  content?: CTAContent;
};

export const CTASection = forwardRef<HTMLElement, CTASectionProps>(function CTASection(
  { content },
  forwardedRef,
) {
  const { t } = useI18n();
  const dirSign = useDirSign();
  const copy = content ?? t.cta;
  const sectionRef = useRef<HTMLElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const headingTextRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const btnRef = useRef<HTMLAnchorElement>(null);
  const setSectionRef = useCallback(
    (node: HTMLElement | null) => {
      sectionRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) (forwardedRef as MutableRefObject<HTMLElement | null>).current = node;
    },
    [forwardedRef],
  );

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const els = [eyebrowRef.current, headingRef.current, subRef.current, btnRef.current];

      // Ensure visible by default — animation is purely additive
      gsap.set(els, { opacity: 1, y: 0 });

      gsap.from(els, {
        y: 44,
        opacity: 0,
        duration: 0.85,
        stagger: 0.13,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 90%",
          once: true,
        },
      });

      gsap.to(".cta-orb-1", {
        y: 20,
        x: -20 * dirSign,
        duration: 3,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
      gsap.to(".cta-orb-2", {
        y: -30,
        x: 20 * dirSign,
        duration: 4,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: 1,
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={setSectionRef}
      className="py-36 bg-[#050505] relative overflow-hidden border-t border-white/[0.05]"
      data-testid="section-cta"
    >
      {/* Ambient orbs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="cta-orb-1 absolute top-[-20%] left-[10%] w-[50vw] h-[50vw] rounded-full blur-[160px] opacity-[0.14]"
          style={{ background: "radial-gradient(circle, #713DAD, transparent)" }}
        />
        <div
          className="cta-orb-2 absolute bottom-[-20%] right-[10%] w-[40vw] h-[40vw] rounded-full blur-[160px] opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #713DAD, transparent)" }}
        />
      </div>

      <div className="container mx-auto px-6 lg:px-20 md:px-12 relative z-10 text-center">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-8">
          {/* Eyebrow */}
          <div ref={eyebrowRef} className="flex items-center gap-3">
            <div className="w-8 h-px bg-gradient-to-r from-transparent to-[#713DAD]" />
            <span className="text-[10px] font-black tracking-[0.5em] uppercase text-white/30">
              {t.cta.eyebrow}
            </span>
            <div className="w-8 h-px bg-gradient-to-l from-transparent to-[#713DAD]" />
          </div>

          {/* Heading */}
          <div ref={headingRef}>
            <h2
              ref={headingTextRef}
              className="ar-display-clamp font-black tracking-tighter leading-[0.9]"
              style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}
            >
              <span className="block prox-gradient-cta">{copy.headingTop}</span>
              <span className="block text-white mt-1">{copy.headingBottom}</span>
            </h2>
          </div>

          {/* Sub */}
          <p ref={subRef} className="text-white/50 text-lg leading-relaxed max-w-md">
            {copy.sub}
          </p>

          {/* Button */}
          <Link href="/contact" asChild>
            <a ref={btnRef} data-cursor-grow="" className="cta-button px-6 text-sm font-bold">
              {copy.button}
            </a>
          </Link>
        </div>
      </div>
    </section>
  );
});
