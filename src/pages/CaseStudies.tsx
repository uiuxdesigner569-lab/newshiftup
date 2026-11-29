import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/i18n";
import { WorkRibbonHero } from "@/sections/case-studies/WorkRibbonHero";
import { AllProjectsEditorial } from "@/sections/case-studies/AllProjectsEditorial";
import { CTASection } from "@/sections/CTASection";

export default function CaseStudies() {
  useI18n();

  return (
    <div className="min-h-screen bg-[#050505] text-foreground">
      <Navigation />
      <main>
        <WorkRibbonHero />
        <AllProjectsEditorial />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
