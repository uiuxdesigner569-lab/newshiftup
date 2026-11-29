import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";

export function TechStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const orbit1Ref = useRef<HTMLDivElement>(null);
  const orbit2Ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (orbit1Ref.current) {
      gsap.to(orbit1Ref.current, {
        rotation: 360,
        duration: 40,
        repeat: -1,
        ease: "none"
      });
    }
    
    if (orbit2Ref.current) {
      gsap.to(orbit2Ref.current, {
        rotation: -360,
        duration: 60,
        repeat: -1,
        ease: "none"
      });
    }
  }, { scope: sectionRef });

  return (
    <section 
      id="stack" 
      ref={sectionRef} 
      className="py-32 bg-[#050505] overflow-hidden"
      data-testid="section-stack"
    >
      <div className="container mx-auto px-6 lg:px-20 md:px-12 text-center mb-20">
        <h2 className="text-5xl md:text-7xl font-bold tracking-tighter">OUR STACK</h2>
      </div>
      
      <div className="relative w-full h-[600px] flex items-center justify-center">
        {/* Center */}
        <div className="absolute z-30 flex items-center justify-center w-32 h-32 rounded-full glass glow-purple">
          <span className="font-bold text-xl text-gradient">Shift Up</span>
        </div>
        
        {/* Inner Orbit */}
        <div 
          ref={orbit1Ref}
          className="absolute z-20 w-[300px] h-[300px] rounded-full border border-white/10 flex items-center justify-center"
        >
          {['React', 'Node.js', 'Python', 'AI/ML'].map((tech, i) => (
            <div 
              key={tech}
              className="absolute w-20 h-8 -ml-10 -mt-4 rounded-full glass flex items-center justify-center text-xs font-semibold"
              style={{
                transform: `rotate(${i * 90}deg) translateX(150px) rotate(-${i * 90}deg)`
              }}
            >
              {tech}
            </div>
          ))}
        </div>
        
        {/* Outer Orbit */}
        <div 
          ref={orbit2Ref}
          className="absolute z-10 w-[500px] h-[500px] rounded-full border border-white/5 flex items-center justify-center"
        >
          {['Next.js', 'AWS', 'PostgreSQL', 'Docker', 'TensorFlow'].map((tech, i) => (
            <div 
              key={tech}
              className="absolute px-4 py-2 -ml-10 -mt-4 rounded-full glass flex items-center justify-center text-xs font-semibold whitespace-nowrap"
              style={{
                transform: `rotate(${i * (360/5)}deg) translateX(250px) rotate(-${i * (360/5)}deg)`
              }}
            >
              {tech}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
