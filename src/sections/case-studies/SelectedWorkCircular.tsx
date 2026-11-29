import { HeroCarousel, type HeroCarouselItem } from "@/components/ui/hero-carousel";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";

const SELECTED_COUNT = 5;
const SHERBINI_SELECTED_IMAGE =
  "https://files.manuscdn.com/user_upload_by_module/session_file/310519663888300866/sESEFpcbMIuIcTcT.jpg";
const ACCENTS = ["#713DAD", "#FF6B35", "#8B5CF6", "#E05A33", "#A855F7"];

function editorialTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return title;
  return `${words.slice(0, -1).join(" ")}\n${words.at(-1)}`;
}

export function SelectedWorkCircular() {
  const sectionRef = useRef<HTMLElement>(null);
  const selectedIndexRef = useRef(0);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const allProjects = useCaseStudies();
  const projects = [
    allProjects.find((project) => project.slug === "sherbo-assistant"),
    ...allProjects
      .filter((project) => !["sherbo-assistant", "sherbinis-academy"].includes(project.slug))
      .slice(0, SELECTED_COUNT - 2),
    allProjects.find((project) => project.slug === "sherbinis-academy"),
  ].filter((project): project is (typeof allProjects)[number] => Boolean(project));
  const { t } = useI18n();
  const c = t.caseStudiesPage;

  const updateSelectedIndex = useCallback((next: number) => {
    selectedIndexRef.current = next;
    setSelectedIndex(next);
  }, []);

  const items: HeroCarouselItem[] = projects.map((project, index) => {
    const metric = project.metrics?.[0];

    return {
      id: project.slug,
      title: editorialTitle(project.title),
      image: project.slug === "sherbinis-academy" ? SHERBINI_SELECTED_IMAGE : project.image,
      credit: project.services[0],
      meta: [project.year, metric ? `${metric.value} ${metric.label}` : project.tagline],
      accent: ACCENTS[index % ACCENTS.length],
      href: `/case-studies/${project.slug}`,
      ctaLabel: c.viewCaseStudy,
    };
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || items.length < 2) return;

    const accumulator = { value: 0 };
    const cooldown = { until: 0 };
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;

      const current = selectedIndexRef.current;
      const atFirst = current === 0;
      const atLast = current === items.length - 1;
      const leavingSection = (delta < 0 && atFirst) || (delta > 0 && atLast);

      if (leavingSection) {
        accumulator.value = 0;
        return;
      }

      event.preventDefault();
      if (event.timeStamp < cooldown.until) return;
      accumulator.value += delta;
      if (Math.abs(accumulator.value) < 60) return;

      updateSelectedIndex(current + Math.sign(accumulator.value));
      accumulator.value = 0;
      cooldown.until = event.timeStamp + 420;
    };

    section.addEventListener("wheel", onWheel, { passive: false });
    return () => section.removeEventListener("wheel", onWheel);
  }, [items.length, updateSelectedIndex]);

  return (
    <section
      ref={sectionRef}
      id="selected-work"
      className="relative overflow-hidden border-y border-white/10 bg-[#050505]"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-[8%] top-[18rem] h-[38rem] w-[38rem] rounded-full bg-[#713DAD] opacity-[0.14] blur-[170px]" />
        <div className="absolute right-[8%] top-[30rem] h-[34rem] w-[34rem] rounded-full bg-[#FF6B35] opacity-[0.12] blur-[165px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1900px] px-0 pt-10 md:px-4 md:pt-16 lg:px-8">
        <div className="container mx-auto px-6 pb-6 md:px-8 md:pb-8 lg:px-12">
          <div className="inline-flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B35]" />
            <h2 className="text-sm font-bold uppercase tracking-[0.42em] text-white/65 md:text-base">
              {c.selectedEyebrow}
            </h2>
          </div>
        </div>

        <HeroCarousel
          items={items}
          index={selectedIndex}
          onIndexChange={updateSelectedIndex}
          scrollControlled
          className="border-y border-white/10"
        />
      </div>
    </section>
  );
}
