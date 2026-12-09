import type { CSSProperties } from "react";
import { ORANGE, YELLOW } from "@/sections/home-new/shared";

/**
 * The people on the Team page.
 *
 * Names and roles are the real team. `from`/`to` (which project stages each person is on) are a first
 * guess from their role and should be confirmed with the team.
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
export type Craft = "lead" | "design" | "fullstack" | "frontend" | "mobile" | "ai" | "quality";

export type Person = {
  id: string;
  name: L;
  role: L;
  craft: Craft;
  /** The journey stages this person is on a project for (indexes into `t.engine.stages`). */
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

/** One colour per craft, with the text colour that reads on it. */
export const CRAFT_COLOR: Record<Craft, { bg: string; on: string }> = {
  lead: { bg: ORANGE, on: "#0a0a0a" },
  design: { bg: YELLOW, on: "#0a0a0a" },
  fullstack: { bg: "#43226b", on: "#fff" },
  frontend: { bg: "#1f9d55", on: "#fff" },
  mobile: { bg: "#b79be0", on: "#0a0a0a" },
  ai: { bg: "#0e7c86", on: "#fff" },
  quality: { bg: "#c9471a", on: "#fff" },
};

const ROLE = {
  ceo: { en: "CEO", ar: "CEO" },
  pm: { en: "Project manager", ar: "إدارة المشاريع" },
  design: { en: "UI/UX designer", ar: "تصميم واجهات وتجربة مستخدم" },
  fullstack: { en: "Full stack developer", ar: "تطوير Full Stack" },
  frontend: { en: "Frontend developer", ar: "تطوير الواجهات الأمامية" },
  flutter: { en: "Flutter developer", ar: "تطوير Flutter" },
  ai: { en: "AI engineer", ar: "الذكاء الاصطناعي" },
  tester: { en: "Tester", ar: "اختبار الجودة" },
} satisfies Record<string, L>;

// Listed by when each person's part of the project ends, so the lit bars move down the chart as you scroll it.
export const PEOPLE: Person[] = [
  { id: "qusai-gamal", name: { en: "Qusai Gamal", ar: "قصي جمال" }, role: ROLE.ceo, craft: "lead", from: 0, to: 1, photo: "qusai-gamal.webp" },
  { id: "mariam-tourky", name: { en: "Mariam Tourky", ar: "مريم تركي" }, role: ROLE.pm, craft: "lead", from: 0, to: 6, photo: "mariam-tourky.webp" },
  { id: "ali-adel", name: { en: "Ali Adel", ar: "علي عادل" }, role: ROLE.design, craft: "design", from: 0, to: 2, photo: "ali-adel.webp" },
  { id: "mohamed-magdy", name: { en: "Mohamed Magdy", ar: "محمد مجدي" }, role: ROLE.design, craft: "design", from: 1, to: 3, photo: "mohamed-magdy.webp" },
  { id: "ahmed-mohamed", name: { en: "Ahmed Mohamed", ar: "أحمد محمد" }, role: ROLE.fullstack, craft: "fullstack", from: 2, to: 4, photo: "ahmed-mohamed.webp" },
  { id: "karim-mohamed", name: { en: "Karim Mohamed", ar: "كريم محمد" }, role: ROLE.frontend, craft: "frontend", from: 2, to: 4, photo: "karim-mohamed.webp" },
  { id: "estabraq-soliman", name: { en: "Estabraq Soliman", ar: "استبرق سليمان" }, role: ROLE.flutter, craft: "mobile", from: 2, to: 4, photo: "estabraq-soliman.webp" },
  { id: "ahmed-el-banna", name: { en: "Ahmed El Banna", ar: "أحمد البنا" }, role: ROLE.flutter, craft: "mobile", from: 2, to: 5, photo: "ahmed-el-banna.webp" },
  { id: "beshoy-qulta", name: { en: "Beshoy Qulta", ar: "بيشوي قلته" }, role: ROLE.ai, craft: "ai", from: 2, to: 5, photo: "beshoy-qulta.webp" },
  { id: "abdallah-momen", name: { en: "Abdallah Momen", ar: "عبدالله مؤمن" }, role: ROLE.fullstack, craft: "fullstack", from: 2, to: 5, photo: "abdallah-momen.webp" },
  { id: "mohamed-emad", name: { en: "Mohamed Emad", ar: "محمد عماد" }, role: ROLE.tester, craft: "quality", from: 3, to: 5, photo: "mohamed-emad.webp" },
  { id: "eslam-amr", name: { en: "Eslam Amr", ar: "إسلام عمرو" }, role: ROLE.fullstack, craft: "fullstack", from: 1, to: 6, photo: "eslam-amr.webp" },
  { id: "abdallah-taha", name: { en: "Abdallah Taha", ar: "عبدالله طه" }, role: ROLE.fullstack, craft: "fullstack", from: 2, to: 6, photo: "abdallah-taha.webp" },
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
