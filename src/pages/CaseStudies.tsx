import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/i18n";
import { CaseStudiesHero } from "@/sections/case-studies/CaseStudiesHero";
import { SelectedWorkCircular } from "@/sections/case-studies/SelectedWorkCircular";
import { AllProjectsEditorial } from "@/sections/case-studies/AllProjectsEditorial";
import { CTASection } from "@/sections/CTASection";

export default function CaseStudies() {
  useI18n();

  return (
    <div className="min-h-screen bg-[#050505] text-foreground">
      <Navigation />
      <main>
        <CaseStudiesHero />
        <SelectedWorkCircular />
        <AllProjectsEditorial />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
