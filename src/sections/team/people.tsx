import type { CSSProperties } from "react";
import { ORANGE, PURPLE, YELLOW } from "@/sections/home-new/shared";

/**
 * The people on the Team page.
 *
 * Names and roles are the real team. Which stages a person is on comes from their job (`ROLES` below), so
 * everyone with the same job gets the same bar. Those rules are a first proposal to confirm with the team.
 *
 * Photos: put a cut-out portrait (transparent background, square, about 720px, the head filling about 70% of the height) in `public/media/team/`
 * and set `photo` to its file name. Every photo sits on the same backdrop, so the set always matches.
 * Without a photo, the person's initials stand in.
 *
 * STAND-IN PHOTOS: the files in `public/media/team/` today are stock studio portraits from Lummi (lummi.ai),
 * cut out and cropped to one framing, used only to judge the layout. They are not the team. Replace every
 * one with the real person's photo.
 *
 * REMOVING THE PAGE: it is self-contained and nothing else links to it. Delete `src/routes/team.tsx`,
 * `src/pages/TeamNew.tsx`, `src/sections/team/` and `public/media/team/`; the route tree regenerates on build.
 */

export type L = { en: string; ar: string };
export type Group = "lead" | "design" | "dev" | "quality";

export type Person = {
  id: string;
  name: L;
  role: L;
  group: Group;
  /** The journey stages this person is on a project for (indexes into `t.engine.stages`). They come from the role. */
  from: number;
  to: number;
  /** File name inside `public/media/team/`. */
  photo?: string;
};

/** `/media` is cached for a week, so bump this whenever a photo file is replaced. */
const PHOTOS_VERSION = 3;

/** The one backdrop behind every portrait: a studio grey, lit from above. */
export const BACKDROP = "radial-gradient(120% 95% at 50% 18%, #a9a8a4 0%, #94938f 55%, #7f7e7a 100%)";
const LINE = "#17130f";

/** The four kinds of work on a project. Each has one colour from the site's palette, and the text colour that reads on it. */
export const GROUPS: Record<Group, { name: L; bg: string; on: string }> = {
  lead: { name: { en: "Management", ar: "الإدارة" }, bg: ORANGE, on: "#0a0a0a" },
  design: { name: { en: "Design", ar: "التصميم" }, bg: YELLOW, on: "#0a0a0a" },
  dev: { name: { en: "Development", ar: "التطوير" }, bg: PURPLE, on: "#fff" },
  quality: { name: { en: "Quality", ar: "الجودة" }, bg: "var(--nc-ink)", on: "var(--nc-paper)" },
};

/**
 * One rule per job: its group, and the stages it is on a project for. Everyone with the same job gets the same bar.
 * Stages: 0 Understand, 1 Design, 2 Build, 3 Test, 4 Launch, 5 Support, 6 Scale.
 */
const ROLES = {
  // Opens the project: the first conversations and the direction.
  ceo: { title: { en: "CEO", ar: "CEO" }, group: "lead", from: 0, to: 0 },
  // Beside the client from the first call to the last stage.
  pm: { title: { en: "Project manager", ar: "إدارة المشاريع" }, group: "lead", from: 0, to: 6 },
  // Research with the client, design the product, then stay through the build to hand the designs over.
  design: { title: { en: "UI/UX designer", ar: "تصميم واجهات وتجربة مستخدم" }, group: "design", from: 0, to: 2 },
  // Every developer: build it, fix what testing finds, ship it, and keep it running.
  fullstack: { title: { en: "Full stack developer", ar: "تطوير Full Stack" }, group: "dev", from: 2, to: 5 },
  frontend: { title: { en: "Frontend developer", ar: "تطوير الواجهات الأمامية" }, group: "dev", from: 2, to: 5 },
  flutter: { title: { en: "Flutter developer", ar: "تطوير Flutter" }, group: "dev", from: 2, to: 5 },
  ai: { title: { en: "AI engineer", ar: "الذكاء الاصطناعي" }, group: "dev", from: 2, to: 5 },
  // Tests the build, then signs off the launch.
  tester: { title: { en: "Tester", ar: "اختبار الجودة" }, group: "quality", from: 3, to: 4 },
} satisfies Record<string, { title: L; group: Group; from: number; to: number }>;

const person = (id: string, en: string, ar: string, job: keyof typeof ROLES): Person => {
  const { title, group, from, to } = ROLES[job];
  return { id, name: { en, ar }, role: title, group, from, to, photo: `${id}.webp` };
};

// In the order the jobs join a project, so the chart steps down the page as the needle moves across it.
export const PEOPLE: Person[] = [
  person("qusai-gamal", "Qusai Gamal", "قصي جمال", "ceo"),
  person("mariam-tourky", "Mariam Tourky", "مريم تركي", "pm"),
  person("ali-adel", "Ali Adel", "علي عادل", "design"),
  person("mohamed-magdy", "Mohamed Magdy", "محمد مجدي", "design"),
  person("eslam-amr", "Eslam Amr", "إسلام عمرو", "fullstack"),
  person("ahmed-mohamed", "Ahmed Mohamed", "أحمد محمد", "fullstack"),
  person("abdallah-momen", "Abdallah Momen", "عبدالله مؤمن", "fullstack"),
  person("abdallah-taha", "Abdallah Taha", "عبدالله طه", "fullstack"),
  person("karim-mohamed", "Karim Mohamed", "كريم محمد", "frontend"),
  person("estabraq-soliman", "Estabraq Soliman", "استبرق سليمان", "flutter"),
  person("ahmed-el-banna", "Ahmed El Banna", "أحمد البنا", "flutter"),
  person("beshoy-qulta", "Beshoy Qulta", "بيشوي قلته", "ai"),
  person("mohamed-emad", "Mohamed Emad", "محمد عماد", "tester"),
];

const initials = (name: string) => {
  const parts = name.split(" ");
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const photoUrl = (person: Person) => `/media/team/${person.photo}?v=${PHOTOS_VERSION}`;

/** The cut-out portrait alone (or the person's initials), with no frame: the caller supplies the backdrop. */
export function Face({ person, className = "" }: { person: Person; className?: string }) {
  if (person.photo) return <img src={photoUrl(person)} alt="" loading="lazy" decoding="async" draggable={false} className={`block aspect-square object-cover object-top ${className}`} />;
  return (
    <svg viewBox="0 0 100 100" className={`block aspect-square ${className}`}><text x="50" y="52" textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize="38" fontWeight="600" style={{ fontFamily: "inherit", letterSpacing: "-0.02em" }}>{initials(person.name.en)}</text></svg>
  );
}

/**
 * A framed portrait on the shared backdrop. `round` makes it a circle; `sticker` adds the heavy outline and
 * white die-cut edge of the hero stickers. Decorative: always shown beside the person's written name.
 */
export function Photo({ person, round = false, sticker = false, className = "", style }: { person: Person; round?: boolean; sticker?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden="true" className={`nc-keep block aspect-square overflow-hidden ${round ? "rounded-full" : "rounded-[28%]"} ${className}`} style={{ background: BACKDROP, ...(sticker ? { border: `3px solid ${LINE}`, boxShadow: "0 0 0 4px #fff, 0 12px 14px -4px rgba(0,0,0,.28)" } : null), ...style }}>
      <Face person={person} className="h-full w-full" />
    </span>
  );
}
