/**
 * CaseStudyDetail — /case-studies/$slug
 *
 * Renders the same editorial layout as the project detail page, built from the
 * shared case-study data (see src/data/caseStudies.ts).
 */
import { Link, useParams } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";
import { ProjectDetailView, type ProjectDetailModel } from "./ProjectDetailView";

/**
 * The page accent: a light tint of the client's brand colour (`amount` of the
 * way to white), so every project page carries its own colour softly.
 */
function lightTint(hex: string, amount = 0.35): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  const [r, g, b] = [mix((n >> 16) & 255), mix((n >> 8) & 255), mix(n & 255)];
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

export default function CaseStudyDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useI18n();
  const caseStudies = useCaseStudies();

  const idx = caseStudies.findIndex(cs => cs.slug === slug);
  const study = idx >= 0 ? caseStudies[idx] : undefined;

  if (!study) {
    return (
      <div className="bg-[#050505] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 mb-4">{t.projectDetail.notFound}</p>
          <Link href="/case-studies" className="text-[#713DAD] hover:underline">
            {t.projectPage.backToWork}
          </Link>
        </div>
      </div>
    );
  }

  const terms = t.projectPage.terms as Record<string, string | undefined>;
  const groups = t.projectPage.groups as Record<string, string | undefined>;
  const color = lightTint(study.brandColor);
  const next = caseStudies[(idx + 1) % caseStudies.length];

  const model: ProjectDetailModel = {
    num: study.num,
    name: study.title,
    tagline: study.tagline,
    desc: study.overview,
    category: (study.industry && terms[study.industry]) || (study.category && terms[study.category]) || study.tagline,
    year: study.year,
    tags: study.services,
    color,
    image: study.image,
    gallery: study.gallery,
    challenge: study.challenge,
    solution: study.solution,
    features: study.features,
    research: study.built,
    designProcess: t.projectPage.process.map(step => `${step.label} — ${step.body}`),
    devProcess: undefined,
    technologies: study.stack?.map(item => ({
      name: item.name,
      category: groups[item.group] ?? item.group,
    })),
    results: study.metrics.map(metric => ({ metric: metric.label, value: metric.value })),
    backHref: "/case-studies",
    backLabel: t.projectPage.backToWork,
    next: {
      href: `/case-studies/${next.slug}`,
      name: next.title,
      tagline: next.tagline,
      image: next.image,
      color: lightTint(next.brandColor),
    },
  };

  return <ProjectDetailView project={model} />;
}
