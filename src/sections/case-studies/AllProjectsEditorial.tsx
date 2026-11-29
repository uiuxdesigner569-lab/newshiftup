import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { RevealImageMask } from "@/components/ui/reveal-image-mask";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";

export function AllProjectsEditorial() {
  const sectionRef = useRef<HTMLElement>(null);
  const projects = useCaseStudies();
  const { t } = useI18n();
  const terms = (t.projectPage as unknown as { terms: Record<string, string> }).terms;
  const c = t.caseStudiesPage;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        section.querySelectorAll<HTMLElement>(".complete-work-heading"),
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 84%", once: true },
        },
      );

      gsap.utils.toArray<HTMLElement>(".complete-work-item").forEach((item, index) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            delay: Math.min(index * 0.025, 0.12),
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 92%", once: true },
          },
        );
      });
    },
    { scope: sectionRef, dependencies: [projects.length] },
  );

  return (
    <section ref={sectionRef} className="border-b border-white/10 bg-[#050505] py-20 md:py-28">
      <div className="container mx-auto max-w-[1400px] px-6 lg:px-20">
        <div className="complete-work-heading max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b35]" />
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.42em] text-white/55">
              {c.allEyebrow}
            </span>
          </div>
          <h2 className="font-black uppercase leading-[0.9] tracking-[-0.04em] text-white">
            <span className="block text-[clamp(2.4rem,6vw,5rem)]">{c.allTitleA}</span>
            <span className="block text-[clamp(2.4rem,6vw,5rem)] text-[#ff6b35]">
              {c.allTitleB}
            </span>
          </h2>
          <p className="mt-6 max-w-2xl text-sm font-light leading-relaxed text-white/55 md:text-base">
            {c.allDesc}
          </p>
        </div>

        <div className="mt-12 md:mt-16">
          {projects.map((project, index) => {
            const imageRight = index % 2 === 0;
            const category = (project.category && terms?.[project.category]) || project.services[0];

            return (
              <article
                key={project.slug}
                className="complete-work-item grid grid-cols-1 items-center gap-8 border-t border-white/10 py-12 md:grid-cols-12 md:gap-14 md:py-20"
              >
                <div
                  className={`relative ${
                    imageRight
                      ? "md:order-1 md:col-span-5"
                      : "md:order-2 md:col-span-5 md:col-start-8"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -start-2 -top-10 select-none font-display text-[clamp(70px,8vw,140px)] font-black leading-none tracking-tighter text-white/[0.08] md:-top-16"
                  >
                    {project.num}
                  </span>
                  <div className="relative">
                    <h3 className="font-display text-[clamp(1.9rem,3.4vw,3.2rem)] font-black uppercase leading-[0.92] tracking-tight text-white">
                      {project.title}
                    </h3>
                    <p className="mt-4 text-[0.68rem] font-bold uppercase tracking-[0.32em] text-[#ffb100]">
                      {category}
                    </p>
                    <p className="mt-5 max-w-md text-sm font-light leading-relaxed text-white/55">
                      {project.built}
                    </p>
                    <Link
                      href={`/case-studies/${project.slug}`}
                      className="mt-8 inline-flex rounded-[32px] border border-[#2b184c] px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#2b184c]"
                    >
                      {c.viewCaseStudy}
                    </Link>
                  </div>
                </div>

                <Link
                  href={`/case-studies/${project.slug}`}
                  data-cursor-text={project.title}
                  className={`group relative block w-full overflow-hidden rounded-[32px] border border-white/10 ${
                    imageRight ? "md:order-2 md:col-span-7" : "md:order-1 md:col-span-7"
                  }`}
                >
                  <RevealImageMask
                    src={project.image}
                    alt={`${project.title}, ${project.tagline}`}
                    shape={index % 2 === 0 ? "rounded" : "circle"}
                    className="bg-[#080808]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-6 pb-5 pt-16 text-[0.65rem] font-bold uppercase tracking-[0.3em] text-white/85">
                    {c.viewCaseStudy}
                  </span>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
