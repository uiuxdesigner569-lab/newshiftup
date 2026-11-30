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
 * The page accent: the client's brand colour lifted to a light shade. Only the
 * lightness changes (hue and saturation stay), so red stays red instead of
 * washing out to pink the way a mix with white does.
 */
function lightTint(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  h = (h * 60 + 360) % 360;
  // Back to hex: the page appends hex alpha to this colour (e.g. `${color}25`).
  const L = Math.min(Math.max(l, 0.6), 0.66);
  const C = (1 - Math.abs(2 * L - 1)) * s;
  const X = C * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = L - C / 2;
  const [r1, g1, b1] =
    h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`.toUpperCase();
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
    brandColor: study.brandColor,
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
