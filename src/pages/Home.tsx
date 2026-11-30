import { useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/sections/HeroSection";
import { OurClientsSection } from "@/sections/OurClientsSection";
import { BenefitsSection } from "@/sections/BenefitsSection";
import { ShiftEngineSection } from "@/sections/ShiftEngineSection";
import { ServicesSection } from "@/sections/ServicesSection";
import { WorkSection } from "@/sections/WorkSection";
import { TestimonialsSection } from "@/sections/TestimonialsSection";
import { HomeFaqSection } from "@/sections/HomeFaqSection";
import { CTASection } from "@/sections/CTASection";
export default function Home() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="bg-[#050505] text-white min-h-screen">
      <Navigation />
      <HeroSection />
      <OurClientsSection />
      <BenefitsSection />
      <ServicesSection />
      <WorkSection />
      <ShiftEngineSection />
      <TestimonialsSection />
      <HomeFaqSection />
      <CTASection />
      <Footer />
    </main>
  );
}
