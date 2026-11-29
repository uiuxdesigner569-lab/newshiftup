import { useParams, Link } from "@/lib/router-compat";
import { SPHERE_PROJECT_STYLES, useProjects } from "./Projects";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";
import { ProjectDetailView, type ProjectDetailModel } from "./ProjectDetailView";
import heroBigHero from "@/assets/cover-big-hero.jpg.asset.json";
import heroBitWByte from "@/assets/cover-bit-w-byte.jpg.asset.json";
import heroSherbiniAsset from "@/assets/cover-sherbeni.jpg.asset.json";
import heroSigma from "@/assets/cover-sigma.jpg.asset.json";

export { SPHERE_PROJECT_STYLES as projects };

/** Bundled hero covers, so the detail hero never depends on external assets. */
const HERO_COVERS: Record<string, string> = {
  "big-hero": heroBigHero.url,
  "bit-w-byte": heroBitWByte.url,
  "sherbini-academy": heroSherbiniAsset.url,
  sigma: heroSigma.url,
};

/** Project id → case-study slug, used to reuse its solution + feature copy. */
const CASE_STUDY_SLUGS: Record<string, string> = {
  "big-hero": "big-hero",
  "bit-w-byte": "bit-w-byte",
  "sherbini-academy": "sherbinis-academy",
  sigma: "sigma",
};

// ── Per-project gallery images ───────────────────────────────────────────────
const GALLERY_IMAGES: Record<string, string[]> = {
  "big-hero": [
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1555421689-d68471e189f2?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=1400&q=85&fit=crop",
  ],
  "bit-w-byte": [
    "https://images.unsplash.com/photo-1550439062-609e1531270e?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1596496181848-3091d4878b24?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1400&q=85&fit=crop",
  ],
  "sherbini-academy": [
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1400&q=85&fit=crop",
  ],
  sigma: [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1400&q=85&fit=crop",
    "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=1400&q=85&fit=crop",
  ],
};

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const projects = useProjects();
  const caseStudies = useCaseStudies();

  const project = projects.find(p => p.id === id);
  const studies = t.projectDetail.studies as Record<string, typeof t.projectDetail.studies["sigma"] | undefined>;
  const study = id ? (studies[id] ?? null) : null;

  if (!project || !study) {
    return (
      <div className="bg-[#050505] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 mb-4">{t.projectDetail.notFound}</p>
          <Link href="/projects" className="text-[#713DAD] hover:underline">{t.projectDetail.backToProjects}</Link>
        </div>
      </div>
    );
  }

  // Solution + key-feature copy is shared with the matching case study.
  const linked = caseStudies.find(cs => cs.slug === CASE_STUDY_SLUGS[project.id]);
  const currentIdx = projects.findIndex(p => p.id === project.id);
  const next = projects[(currentIdx + 1) % projects.length];

  const model: ProjectDetailModel = {
    num: project.num,
    name: project.name,
    tagline: project.tagline,
    desc: project.desc,
    category: project.category,
    year: project.year,
    tags: project.tags,
    color: project.color,
    image: HERO_COVERS[project.id] ?? project.image,
    gallery: GALLERY_IMAGES[project.id] ?? [],
    challenge: study.challenge,
    solution: linked?.solution,
    features: linked?.features,
    research: study.research,
    designProcess: study.designProcess,
    devProcess: study.devProcess,
    technologies: study.technologies,
    results: study.results,
    backHref: "/projects",
    backLabel: t.projectDetail.breadcrumb,
    next: {
      href: `/projects/${next.id}`,
      name: next.name,
      tagline: next.tagline,
      image: next.image,
      color: next.color,
    },
  };

  return <ProjectDetailView project={model} />;
}
