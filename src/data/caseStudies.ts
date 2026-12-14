import coverSherbeni from "@/assets/cover-sherbeni.jpg.asset.json";
import coverSherbo from "@/assets/cover-sherbo-assistant.jpg.asset.json";
import coverBitWByte from "@/assets/cover-bit-w-byte.jpg.asset.json";
import coverBigHero from "@/assets/cover-big-hero.jpg.asset.json";
import coverKitopia from "@/assets/cover-kitopia-lab.jpg.asset.json";
import coverSigma from "@/assets/cover-sigma.jpg.asset.json";
import coverNash from "@/assets/cover-nash-academy.jpg.asset.json";
import coverPerfect from "@/assets/cover-perfect.jpg.asset.json";
import coverCeo from "@/assets/cover-ceo-business-school.jpg.asset.json";
import coverDevSet from "@/assets/cover-development-set.jpg.asset.json";
import coverHopeTeam from "@/assets/cover-hope-team.jpg.asset.json";
import coverTheBest from "@/assets/cover-the-best.jpg.asset.json";
import coverHesham from "@/assets/cover-hesham.jpg.asset.json";
import coverGhonem from "@/assets/cover-ghonem.jpg.asset.json";
import coverHeshamApp from "@/assets/cover-hesham-app.jpg.asset.json";

import { useI18n } from "@/i18n";
import { PDF_PROJECT_CONTENT, type ProjectLocale } from "@/data/pdfProjectContent";

const IMAGES = [
  coverSherbeni.url, coverSherbo.url, coverBitWByte.url, coverBigHero.url, coverKitopia.url,
  coverSigma.url, coverNash.url, coverPerfect.url, coverCeo.url, coverDevSet.url,
  coverHopeTeam.url, coverTheBest.url, coverHesham.url, coverGhonem.url, coverHeshamApp.url,
  coverCeo.url,
];


export interface CaseStudyMetric {
  label: string;
  value: string;
}

/** One row of the editorial technology table. */
export interface StackItem {
  /** Technology name — kept in English in every language (proper nouns). */
  name: string;
  /** Translation key under `projectPage.roles`. */
  role: string;
  /** Translation key under `projectPage.groups`. */
  group: string;
}

/** A single tier of the architecture diagram (rendered top → bottom). */
export interface ArchitectureLayer {
  /** Translation keys under `projectPage.architectureNodes`. */
  nodes: string[];
}

export interface CaseStudy {
  num: string;
  slug: string;
  /** The client brand's main colour, taken from the project cover. */
  brandColor: string;
  title: string;
  tagline: string;
  built: string;
  services: string[];
  image: string;
  gallery: string[];
  /** Optional walkthrough video; it goes first in the project file, with `poster` as its still. */
  video?: { src: string; poster?: string };
  client: string;
  year: string;
  overview: string;
  challenge: string;
  solution: string;
  outcome: string;
  metrics: CaseStudyMetric[];

  // ── Optional editorial-detail fields ──────────────────────────────────
  // Every field below is optional: when it is undefined the matching section
  // simply does not render, so blanking a value is a safe way to hide it.
  /** Translation key under `projectPage.terms`. */
  category?: string;
  /** Translation key under `projectPage.terms`. */
  industry?: string;
  /** Translation key under `projectPage.terms`. */
  projectType?: string;
  /** Delivery length in weeks. */
  durationWeeks?: number;
  /** Translation keys under `projectPage.terms`. */
  platforms?: string[];
  stack?: StackItem[];
  architecture?: ArchitectureLayer[];
  /** Localized feature list, resolved from the active dictionary. */
  features?: string[];
  /** Optional before/after pair — the comparison section stays hidden without it. */
  beforeAfter?: { before: string; after: string };
}


/**
 * Slugs stay derived from the ENGLISH titles in every language, so
 * /case-studies/sherbinis-academy resolves identically in Arabic and any
 * already-shared link keeps working after a language switch.
 */
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// ─────────────────────────────────────────────────────────────────────────
// PLACEHOLDER — replace with real project data.
// Everything from here to the end of `buildCaseStudies` (technology stacks,
// architecture layers, project type, industry, duration, platforms) is
// representative engineering data, not verified per client. Swap in the real
// values per project; any field left out simply hides its section.
// ─────────────────────────────────────────────────────────────────────────

type PresetKey = "lms" | "mobile" | "commerce" | "ops";

const STACK_PRESETS: Record<PresetKey, StackItem[]> = {
  lms: [
    { name: "React", role: "frontend", group: "frontend" },
    { name: "TypeScript", role: "frontend", group: "frontend" },
    { name: "Node.js", role: "backend", group: "backend" },
    { name: "PostgreSQL", role: "database", group: "database" },
    { name: "Redis", role: "infrastructure", group: "infrastructure" },
    { name: "Cloudflare Stream", role: "integration", group: "integrations" },
    { name: "JWT / OAuth", role: "auth", group: "auth" },
    { name: "Docker", role: "deployment", group: "deployment" },
  ],
  mobile: [
    { name: "React Native", role: "frontend", group: "frontend" },
    { name: "TypeScript", role: "frontend", group: "frontend" },
    { name: "Node.js", role: "backend", group: "backend" },
    { name: "PostgreSQL", role: "database", group: "database" },
    { name: "OpenAI API", role: "integration", group: "integrations" },
    { name: "Firebase Messaging", role: "integration", group: "integrations" },
    { name: "OAuth 2.0", role: "auth", group: "auth" },
    { name: "Fastlane", role: "deployment", group: "deployment" },
  ],
  commerce: [
    { name: "Next.js", role: "frontend", group: "frontend" },
    { name: "TypeScript", role: "frontend", group: "frontend" },
    { name: "Node.js", role: "backend", group: "backend" },
    { name: "PostgreSQL", role: "database", group: "database" },
    { name: "Stripe / Paymob", role: "integration", group: "integrations" },
    { name: "Cloudflare CDN", role: "infrastructure", group: "infrastructure" },
    { name: "Session auth", role: "auth", group: "auth" },
    { name: "Vercel", role: "deployment", group: "deployment" },
  ],
  ops: [
    { name: "React", role: "frontend", group: "frontend" },
    { name: "TypeScript", role: "frontend", group: "frontend" },
    { name: "Node.js", role: "backend", group: "backend" },
    { name: "PostgreSQL", role: "database", group: "database" },
    { name: "REST API", role: "api", group: "apis" },
    { name: "AWS", role: "infrastructure", group: "infrastructure" },
    { name: "Role-based auth", role: "auth", group: "auth" },
    { name: "Docker", role: "deployment", group: "deployment" },
  ],
};

const ARCHITECTURE_PRESETS: Record<PresetKey, ArchitectureLayer[]> = {
  lms: [
    { nodes: ["client"] },
    { nodes: ["frontend"] },
    { nodes: ["api", "auth"] },
    { nodes: ["database", "storage", "queue"] },
  ],
  mobile: [
    { nodes: ["client"] },
    { nodes: ["frontend"] },
    { nodes: ["api", "auth"] },
    { nodes: ["database", "external"] },
  ],
  commerce: [
    { nodes: ["client"] },
    { nodes: ["frontend"] },
    { nodes: ["api"] },
    { nodes: ["database", "external", "storage"] },
  ],
  ops: [
    { nodes: ["client"] },
    { nodes: ["frontend"] },
    { nodes: ["api", "auth"] },
    { nodes: ["database", "queue"] },
  ],
};

interface RowMeta {
  num: string;
  year: string;
  preset: PresetKey;
  category: string;
  industry: string;
  projectType: string;
  durationWeeks: number;
  platforms: string[];
}

/** Non-translated per-row metadata, index-matched to the dictionary rows. */
const ROW_META: RowMeta[] = [
  { num: "01", year: "2024", preset: "lms", category: "web-ai", industry: "education", projectType: "type-lms", durationWeeks: 22, platforms: ["p-web", "p-android", "p-admin"] },
  { num: "02", year: "2025", preset: "mobile", category: "mobile", industry: "edtech", projectType: "type-mobile", durationWeeks: 14, platforms: ["p-ios", "p-android"] },
  { num: "03", year: "2024", preset: "lms", category: "web-saas", industry: "education", projectType: "type-lms", durationWeeks: 18, platforms: ["p-web", "p-admin"] },
  { num: "04", year: "2023", preset: "ops", category: "ops", industry: "education", projectType: "type-ops", durationWeeks: 20, platforms: ["p-web", "p-android", "p-admin"] },
  { num: "05", year: "2025", preset: "commerce", category: "commerce", industry: "retail", projectType: "type-commerce", durationWeeks: 12, platforms: ["p-web", "p-admin"] },
  { num: "06", year: "2024", preset: "lms", category: "web-ai", industry: "healthcare", projectType: "type-lms", durationWeeks: 16, platforms: ["p-web", "p-admin"] },
  { num: "07", year: "2025", preset: "lms", category: "web-saas", industry: "education", projectType: "type-lms", durationWeeks: 24, platforms: ["p-web", "p-admin"] },
  { num: "08", year: "2023", preset: "ops", category: "ops", industry: "engineering", projectType: "type-ops", durationWeeks: 19, platforms: ["p-web", "p-admin"] },
  { num: "09", year: "2024", preset: "commerce", category: "commerce", industry: "education", projectType: "type-commerce", durationWeeks: 13, platforms: ["p-web", "p-admin"] },
  { num: "10", year: "2023", preset: "commerce", category: "web-saas", industry: "tourism", projectType: "type-commerce", durationWeeks: 21, platforms: ["p-web", "p-admin"] },
  { num: "11", year: "2024", preset: "ops", category: "ops", industry: "realestate", projectType: "type-ops", durationWeeks: 15, platforms: ["p-web", "p-admin"] },
  { num: "12", year: "2025", preset: "commerce", category: "commerce", industry: "retail", projectType: "type-commerce", durationWeeks: 11, platforms: ["p-web", "p-admin"] },
  { num: "13", year: "2025", preset: "lms", category: "web-saas", industry: "education", projectType: "type-lms", durationWeeks: 17, platforms: ["p-web", "p-ios", "p-android"] },
  { num: "14", year: "2025", preset: "ops", category: "ops", industry: "healthcare", projectType: "type-ops", durationWeeks: 18, platforms: ["p-web", "p-android", "p-admin"] },
  { num: "15", year: "2026", preset: "ops", category: "ops", industry: "logistics", projectType: "type-ops", durationWeeks: 23, platforms: ["p-web", "p-android", "p-admin"] },
  { num: "16", year: "2026", preset: "lms", category: "web-saas", industry: "education", projectType: "type-lms", durationWeeks: 18, platforms: ["p-web", "p-admin"] },
];

/**
 * Each client's brand colour, index-matched to the dictionary rows (picked from
 * the project covers and brightened so it reads on the dark site).
 */
const BRAND_COLORS = [
  "#FF7A1A", // Sherbini's Academy
  "#FF5A1F", // Sherbo Assistant
  "#22C7E6", // Bit W Byte
  "#E3262B", // Big Hero
  "#3B9BFF", // Kitopia Lab
  "#8B5CF6", // Sigma
  "#D7263D", // NashAcademy
  "#2B9BE0", // Perfect
  "#D6A86A", // CEO Business School
  "#F26B1D", // Development Set
  "#D9B25A", // Hope Team
  "#9B3FD1", // The Best
  "#10B981", // HEST ENGLIZY
  "#D61F69", // Mr. Ghoniem
  "#10B981", // Dr. Hesham
  "#D6A86A", // CEO Entrepreneurs Institute
];

/** A project's own design shots and walkthrough video, by slug. Projects not listed use the covers. */
const PROJECT_MEDIA: Record<string, { cover?: string; gallery: string[]; video?: { src: string; poster?: string } }> = {
  sigma: {
    gallery: [1, 2, 3, 4, 5].map((n) => `/media/projects/sigma/sigma-0${n}.jpg`),
    video: { src: "/media/projects/sigma/sigma-walkthrough.mp4", poster: "/media/projects/sigma/sigma-walkthrough-poster.jpg" },
  },
  "big-hero": {
    cover: "/media/projects/big-hero/big-hero-shot-04.jpg",
    gallery: [1, 2, 3, 4].map((n) => `/media/projects/big-hero/big-hero-shot-0${n}.jpg`),
    video: { src: "/media/projects/big-hero/big-hero-walkthrough.mp4", poster: "/media/projects/big-hero/big-hero-walkthrough-poster.jpg" },
  },
  "mr-ghoniem": {
    gallery: [1, 2, 3, 4, 5].map((n) => `/media/projects/mr-ghoniem/mr-ghoniem-0${n}.jpg`),
    video: { src: "/media/projects/mr-ghoniem/mr-ghoniem-walkthrough.mp4", poster: "/media/projects/mr-ghoniem/mr-ghoniem-walkthrough-poster.jpg" },
  },
};

/** Stable slugs, computed once from the English titles. */
const SLUGS = PDF_PROJECT_CONTENT.en.map((project) => slugify(project.title));

function buildCaseStudies(locale: ProjectLocale): CaseStudy[] {
  return PDF_PROJECT_CONTENT[locale].map((content, index) => {
    const meta = ROW_META[index];
    if (!meta) throw new Error(`Missing metadata for PDF project ${index + 1}`);
    return {
      num: meta.num,
      slug: SLUGS[index],
      brandColor: BRAND_COLORS[index % BRAND_COLORS.length],
      title: content.title,
      tagline: content.tagline,
      built: content.overview,
      services: content.services,
      year: meta.year,
      client: content.title,
      image: PROJECT_MEDIA[SLUGS[index]]?.cover ?? IMAGES[index % IMAGES.length],
      gallery: PROJECT_MEDIA[SLUGS[index]]?.gallery ?? [
        IMAGES[index % IMAGES.length],
        IMAGES[(index + 1) % IMAGES.length],
        IMAGES[(index + 2) % IMAGES.length],
        IMAGES[(index + 3) % IMAGES.length],
      ],
      video: PROJECT_MEDIA[SLUGS[index]]?.video,
      overview: content.overview,
      challenge: content.challenge,
      solution: content.solution,
      outcome: content.outcome,
      metrics: [],
      category: meta.category,
      industry: meta.industry,
      projectType: meta.projectType,
      durationWeeks: meta.durationWeeks,
      platforms: meta.platforms,
      stack: STACK_PRESETS[meta.preset],
      architecture: ARCHITECTURE_PRESETS[meta.preset],
      features: content.features,
    };
  });
}


/** Case studies in the active language. */
export function useCaseStudies(): CaseStudy[] {
  const { lang } = useI18n();
  return buildCaseStudies(lang);
}

/** Looks up a single case study by its (language-independent) slug. */
export function useCaseStudy(slug?: string): CaseStudy | undefined {
  return useCaseStudies().find((item) => item.slug === slug);
}
