import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { Twitter, Linkedin, Github } from "lucide-react";

const team = [
  { name: "Alex Rivera", role: "CEO & Founder", bio: "10+ years building products", initials: "AR", color: "#713DAD" },
  { name: "Maya Chen", role: "Head of Design", bio: "Former Google, Figma contributor", initials: "MC", color: "#FF6B35" },
  { name: "Jordan Park", role: "Lead Engineer", bio: "Full-stack & AI specialist", initials: "JP", color: "#FFB100" },
  { name: "Sam Torres", role: "Strategy Lead", bio: "Built 3 unicorn startups", initials: "ST", color: "#3D136C" }
];

export function TeamSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!sectionRef.current) return;
    
    gsap.from('.team-card', {
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 75%",
      },
      y: 60,
      opacity: 0,
      stagger: 0.15,
      ease: "power2.out",
      duration: 0.8
    });
  }, { scope: sectionRef });

  return (
    <section 
      id="team" 
      ref={sectionRef} 
      className="py-32 bg-[#050505]"
      data-testid="section-team"
    >
      <div className="container mx-auto px-6 lg:px-20 md:px-12">
        <h2 className="text-5xl md:text-7xl font-bold mb-16 tracking-tighter">THE BUILDERS</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member, i) => (
            <div key={i} className="team-card glass-card p-6 rounded-2xl group overflow-hidden relative">
              <div 
                className="w-full aspect-square rounded-xl mb-6 flex items-center justify-center text-4xl font-black text-white/50"
                style={{
                  background: `linear-gradient(135deg, ${member.color} 0%, rgba(5,5,5,1) 100%)`
                }}
              >
                {member.initials}
              </div>
              
              <h3 className="text-xl font-bold mb-1">{member.name}</h3>
              <div className="text-gradient font-medium text-sm mb-3">{member.role}</div>
              <p className="text-white/60 text-sm">{member.bio}</p>
              
              <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-300 glass flex gap-4 justify-center">
                <Twitter className="w-5 h-5 hover:text-[#FF6B35] cursor-pointer transition-colors" />
                <Linkedin className="w-5 h-5 hover:text-[#713DAD] cursor-pointer transition-colors" />
                <Github className="w-5 h-5 hover:text-white cursor-pointer transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
