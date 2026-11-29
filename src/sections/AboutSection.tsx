import { useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";

const milestones = [
  { year: "2019", title: "Vision", desc: "We saw a gap between ideas and execution" },
  { year: "2020", title: "First Product", desc: "Shipped our first SaaS platform" },
  { year: "2021", title: "First 10 Clients", desc: "Built trust across 3 continents" },
  { year: "2022", title: "Team Expansion", desc: "Grew to a specialized team of builders" },
  { year: "2023", title: "AI Integration", desc: "Added AI to every product layer" },
  { year: "2024+", title: "Scale", desc: "Powering the next generation of startups" }
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!sectionRef.current) return;

    const items = gsap.utils.toArray('.milestone-item');
    
    gsap.from(items, {
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top center",
        end: "bottom center",
        scrub: 1
      },
      y: 50,
      opacity: 0.2,
      stagger: 0.1,
      ease: "power2.out"
    });

    if (lineRef.current) {
      gsap.fromTo(lineRef.current, 
        { height: "0%" },
        {
          height: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 60%",
            end: "bottom 80%",
            scrub: true
          }
        }
      );
    }
  }, { scope: sectionRef });

  return (
    <section 
      id="about" 
      ref={sectionRef} 
      className="relative py-32 bg-[#050505] overflow-hidden"
      data-testid="section-about"
    >
      <div className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none flex justify-center opacity-5">
        <h2 className="text-[20vw] font-black whitespace-nowrap leading-none tracking-tighter">ABOUT US</h2>
      </div>

      <div className="container mx-auto px-6 lg:px-20 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          
          {/* Timeline Left */}
          <div className="relative pl-8" ref={itemsRef}>
            {/* The animated line */}
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-white/10">
              <div ref={lineRef} className="absolute top-0 left-0 w-full bg-gradient-brand shadow-[0_0_10px_#713DAD]" />
            </div>

            <div className="flex flex-col gap-12">
              {milestones.map((m, i) => (
                <div key={i} className="milestone-item relative">
                  <div className="absolute -left-10 top-2 w-3 h-3 rounded-full bg-[#050505] border-2 border-white/30 z-10" />
                  <div className="text-xl font-bold text-gradient mb-1">{m.year}: {m.title}</div>
                  <div className="text-white/60">{m.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Manifesto Right */}
          <div className="flex items-center">
            <h3 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              We are architects of <span className="text-gradient">digital transformation</span> — turning ideas into products that scale.
            </h3>
          </div>

        </div>
      </div>
    </section>
  );
}
