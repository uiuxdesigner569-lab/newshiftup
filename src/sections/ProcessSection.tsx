import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";

const steps = [
  { num: "01", title: "Discover", desc: "Deep dive into your vision and market" },
  { num: "02", title: "Strategize", desc: "Blueprint the path to your product" },
  { num: "03", title: "Design", desc: "Craft interfaces users fall in love with" },
  { num: "04", title: "Develop", desc: "Build powerful, scalable solutions" },
  { num: "05", title: "Launch", desc: "Ship to the world with confidence" },
  { num: "06", title: "Scale", desc: "Grow, iterate, and dominate" }
];

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!sectionRef.current || !wrapperRef.current) return;

    // Horizontal scroll pinning setup
    const sections = gsap.utils.toArray('.process-step');
    
    gsap.to(sections, {
      xPercent: -100 * (sections.length - 1),
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        pin: true,
        scrub: 1,
        snap: 1 / (sections.length - 1),
        end: () => "+=" + wrapperRef.current!.offsetWidth
      }
    });
  }, { scope: sectionRef });

  return (
    <section 
      id="process" 
      ref={sectionRef} 
      className="bg-[#050505] overflow-hidden h-screen flex flex-col justify-center"
      data-testid="section-process"
    >
      <div className="container mx-auto px-6 lg:px-20 md:px-12 mb-12 flex-shrink-0">
        <h2 className="text-5xl md:text-7xl font-bold tracking-tighter">HOW WE WORK</h2>
      </div>

      <div ref={wrapperRef} className="flex w-[600vw] h-96 items-center px-12">
        {steps.map((step, i) => (
          <div key={i} className="process-step w-screen flex-shrink-0 px-12 flex items-center">
            <div className="relative w-full max-w-3xl glass p-12 rounded-3xl overflow-hidden border border-white/10">
              <div className="absolute -top-10 -right-10 text-[200px] font-black text-white/5 select-none leading-none">
                {step.num}
              </div>
              <div className="relative z-10">
                <div className="text-gradient font-bold text-2xl mb-4">{step.num}</div>
                <h3 className="text-4xl md:text-6xl font-bold mb-6">{step.title}</h3>
                <p className="text-xl text-white/70 max-w-lg">{step.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
