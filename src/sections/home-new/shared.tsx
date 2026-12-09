import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useI18n } from "@/i18n";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { PiCursorFill, PiHandPointingFill } from "react-icons/pi";
import { Wake, type WakeLook } from "./Wake";

// Browser only, same reason as in lib/gsap: registering wakes GSAP's ticker.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollToPlugin, ScrambleTextPlugin, SplitText, CustomEase, MorphSVGPlugin);
  // The page's own curves: a long soft landing, a symmetric glide, and a settle that overshoots once.
  CustomEase.create("ncOut", "0.16,1,0.3,1");
  CustomEase.create("ncInOut", "0.76,0,0.24,1");
  CustomEase.create("ncSnap", "M0,0 C0.14,0.36 0.2,1.09 0.42,1.05 0.62,1.015 0.72,1 1,1");
}
export { gsap, ScrollTrigger, useGSAP, SplitText, MorphSVGPlugin };

/**
 * Shared pieces of the new home page: palette, copy that is not in the dictionary yet,
 * the scoped stylesheet, small maths helpers, the intro, and the flying pointers.
 * Everything visual is scoped under the `.nc` wrapper so the rest of the site is untouched.
 */

export const PAPER = "#efefed";
export const INK = "#0a0a0a";
export const PURPLE = "#713DAD";
export const ORANGE = "#FF6B35";
export const YELLOW = "#FFB100";

/**
 * The two looks of the light "sheet". Every colour inside it reads one of these variables,
 * including Tailwind's own black and white, so the whole sheet flips by swapping this set.
 * The black frame, the contact scene and the footer are dark in both.
 */
export type Theme = "light" | "dark";
export const THEMES: Record<Theme, Record<string, string>> = {
  light: {
    "--nc-paper": "#efefed", "--nc-ink": "#0a0a0a", "--color-black": "#000000", "--color-white": "#ffffff",
    "--nc-blob": "#282828", "--nc-grain": "rgba(0,0,0,0.075)", "--nc-hair": "rgba(0,0,0,0.16)", "--nc-cap": "#ffffff",
    "--nc-ring": "#c6c6c3", "--nc-tick": "#4a4a48", "--nc-tick2": "#b3b3b0", "--nc-faint": "rgba(0,0,0,0.09)", "--nc-halo": "rgba(0,0,0,0.45)",
  },
  dark: {
    "--nc-paper": "#121212", "--nc-ink": "#f2f2ee", "--color-black": "#f2f2ee", "--color-white": "#1e1e1e",
    "--nc-blob": "#7d5fb4", "--nc-grain": "rgba(255,255,255,0.05)", "--nc-hair": "rgba(255,255,255,0.2)", "--nc-cap": "#f2f2ee",
    "--nc-ring": "#3b3b3b", "--nc-tick": "#c2c2bd", "--nc-tick2": "#5a5a58", "--nc-faint": "rgba(255,255,255,0.1)", "--nc-halo": "rgba(255,255,255,0.6)",
  },
};
const vars = (theme: Theme) => Object.entries(THEMES[theme]).map(([k, v]) => `${k}:${v}`).join(";");
export const THEME_KEY = "shiftup:theme";
export const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({ theme: "light", toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);
/** Whether the page may start moving (`ready`), and whether it was handed over by the opening sequence. */
export const StageContext = createContext<{ ready: boolean; viaIntro: boolean }>({ ready: true, viaIntro: false });
export const useStage = () => useContext(StageContext);

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeIO = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
export const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Slow-device check for the purely decorative motion (the living background and the paper darts).
 * A machine with few cores and little memory counts as slow straight away. Otherwise the frame rate is sampled
 * for a couple of seconds once the page has settled: under ~35 fps the decoration is dropped so scrolling and
 * the content animations get the whole frame budget. Callers subscribe and switch to their light version.
 */
let slowDevice = false;
let slowWatch = false;
const slowSubs = new Set<() => void>();
const markSlow = () => { if (slowDevice) return; slowDevice = true; slowSubs.forEach((cb) => cb()); slowSubs.clear(); };
export function onSlowDevice(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (slowDevice) { cb(); return () => {}; }
  slowSubs.add(cb);
  if (!slowWatch) {
    slowWatch = true;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4 && (nav.deviceMemory ?? 8) <= 4) || nav.connection?.saveData) markSlow();
    else {
      const sample = () => {
        if (document.hidden) { window.setTimeout(sample, 2000); return; }
        let frames = 0, start = 0;
        const tick = (t: number) => {
          if (!start) start = t;
          frames++;
          if (t - start < 2500) requestAnimationFrame(tick);
          else if ((frames * 1000) / (t - start) < 35 && !document.hidden) markSlow();
        };
        requestAnimationFrame(tick);
      };
      window.setTimeout(sample, 1500);
    }
  }
  return () => { slowSubs.delete(cb); };
}
/** Prefix of every page link. Empty: the pages live at the root. */
export const BASE = "";
export const to = (path: string) => (path === "/" ? BASE || "/" : `${BASE}${path}`);
export const pad2 = (n: number) => String(n).padStart(2, "0");

const COPY = {
  en: {
    eyebrow: "SHIFT UP · SOFTWARE FOR WHAT COMES NEXT",
    h1a: "From an",
    pill: "idea",
    h1b: "to",
    h1c: "working software.",
    scroll: "Scroll",
    upNext: "Up next",
    theEnd: "The end",
    seeWork: "See our work",
    drag: "Drag", allWork: "All projects", prev: "Previous", next: "Next", toDark: "Switch to dark mode", toLight: "Switch to light mode",
    workTitle: ["Ideas that already", "became software."],
    workSub: "Real platforms we designed, coded and launched for academies, startups and companies. Drag to look around, and open any of them for the full story.",
    faqTag: "FAQ",
    faqTitle: ["Good", "questions"],
    ask: "Ask a question",
    reachTitle: [["Your", 0], ["Idea", 1], ["In", 0]] as [string, number][],
    reachTitle2: "Our Inbox",
    cardTitle: "Start a project",
    cardText: "Tell us what you want built in a few lines. We read every message and reply within 24 hours.",
    whatsapp: "Chat on WhatsApp",
    note: ["Reply within", "24 hours"],
    you: "You", open: "Open", view: "View", send: "Send", pick: "Pick",
    hours: "hrs", nextTitle: "What happens next",
    steps: ["Send us the idea", "We reply within a day", "We scope the build together"],
    footTitle: ["Got an idea?", "Let's shift it up."],
    touch: "Get in touch",
    copy: "Copy",
    copied: "Copied",
    custom: "Need custom software?",
    start: "Start a project",
    top: "Back to top",
    intro: ["An idea", "The code", "Your product"],
    introLine: ["From an idea", "to working software"],
    menu: "Menu",
    close: "Close",
  },
  ar: {
    eyebrow: "SHIFT UP · برمجيات تنمو مع أعمالك",
    h1a: "من",
    pill: "فكرة",
    h1b: "إلى",
    h1c: "برنامج يعمل.",
    scroll: "مرّر",
    upNext: "التالي",
    theEnd: "النهاية",
    seeWork: "شاهد أعمالنا",
    drag: "اسحب", allWork: "كل المشاريع", prev: "السابق", next: "التالي", toDark: "الوضع الغامق", toLight: "الوضع الفاتح",
    workTitle: ["أفكار أصبحت", "برمجيات حقيقية."],
    workSub: "منصّات حقيقية صمّمناها وبرمجناها وأطلقناها لأكاديميات وشركات ناشئة ومؤسسات. اسحب لتتصفّح، وافتح أي مشروع لتقرأ قصّته كاملة.",
    faqTag: "الأسئلة",
    faqTitle: ["أسئلة", "مهمّة"],
    ask: "اسأل سؤالك",
    reachTitle: [["فكرتك", 1], ["تبدأ", 0]] as [string, number][],
    reachTitle2: "برسالة واحدة",
    cardTitle: "ابدأ مشروعك",
    cardText: "اكتب لنا ما تريد بناءه في سطور قليلة. نقرأ كل رسالة ونردّ خلال 24 ساعة.",
    whatsapp: "راسلنا على واتساب",
    note: ["نردّ خلال", "24 ساعة"],
    you: "أنت", open: "افتح", view: "شاهد", send: "أرسل", pick: "اختر",
    hours: "ساعة", nextTitle: "ماذا يحدث بعدها",
    steps: ["أرسل لنا فكرتك", "نردّ خلال يوم واحد", "نحدّد نطاق التنفيذ معًا"],
    footTitle: ["عندك فكرة؟", "لنرتقِ بها معًا."],
    touch: "تواصل معنا",
    copy: "نسخ",
    copied: "تم النسخ",
    custom: "تحتاج برنامجًا مخصّصًا؟",
    start: "ابدأ مشروعك",
    top: "للأعلى",
    intro: ["فكرة", "كود", "منتجك"],
    introLine: ["من فكرة", "إلى برنامج يعمل"],
    menu: "القائمة",
    close: "إغلاق",
  },
};

export function useCopy() {
  const { lang } = useI18n();
  return COPY[lang === "ar" ? "ar" : "en"];
}

export const WHATSAPP = "https://api.whatsapp.com/send/?phone=201000115851&text&type=phone_number&app_absent=0";

export const NC_CSS = `
.nc{--nc-sans:"Inter Tight","Inter",system-ui,sans-serif;--nc-mono:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,"Thmanyah Sans",monospace;font-family:var(--nc-sans);color:${INK};-webkit-font-smoothing:antialiased}
.nc .nc-sheet{${vars("light")};background:var(--nc-paper);color:var(--nc-ink)}
.nc[data-theme="dark"] .nc-sheet{${vars("dark")}}
.nc .nc-keep,.nc .nc-sheet [data-state="now"]{--color-black:#000;--color-white:#fff}
.nc h1,.nc h2,.nc h3,.nc h4{font-family:var(--nc-sans)}
.nc .nc-mono{font-family:var(--nc-mono);letter-spacing:.04em}
.nc .nc-tight{letter-spacing:-.05em}
html[lang="ar"] .nc .nc-tight{letter-spacing:0}
html[lang="ar"] .nc{--nc-sans:"Inter Tight","Thmanyah Serif Display","Thmanyah Sans","IBM Plex Sans Arabic",system-ui,sans-serif;--nc-mono:"Geist Mono","Thmanyah Serif Display","Thmanyah Sans",ui-monospace,monospace}
html[lang="ar"] .nc button,html[lang="ar"] .nc a{font-family:inherit}
html[lang="ar"] .nc .nc-mono{font-family:var(--nc-mono);letter-spacing:0}
html[lang="ar"] .nc .nc-latin{font-family:"Inter Tight","Inter",system-ui,sans-serif;letter-spacing:-.05em}
.nc a,.nc button{-webkit-tap-highlight-color:transparent}
html.nc-has-cursor .nc,html.nc-has-cursor .nc *{cursor:none!important}
html.nc-has-cursor .nc input,html.nc-has-cursor .nc textarea{cursor:text!important}
.nc :focus-visible{outline:2px solid ${PURPLE};outline-offset:3px;border-radius:6px}
.nc .nc-grain{background-image:radial-gradient(var(--nc-grain) .6px,transparent .7px);background-size:4px 4px}
@keyframes ncBlobA{from{transform:translate3d(-18%,-12%,0) scale(1)}to{transform:translate3d(22%,16%,0) scale(1.18)}}
@keyframes ncBlobB{from{transform:translate3d(26%,18%,0) scale(1.1)}to{transform:translate3d(-14%,-22%,0) scale(.9)}}
@keyframes ncBlobC{from{transform:translate3d(-8%,26%,0)}to{transform:translate3d(18%,-18%,0)}}
@keyframes ncFloat{from{transform:translateY(-7px) rotate(-2deg)}to{transform:translateY(7px) rotate(2deg)}}
@keyframes ncSpin{to{transform:rotate(360deg)}}
@keyframes ncTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(.72) rotate(40deg)}}
@keyframes ncPop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ncDraw{to{stroke-dashoffset:0}}
@keyframes ncMarq{to{transform:translateX(-50%)}}
.nc .nc-rise{display:inline-block;overflow:hidden;vertical-align:top;padding:.1em .12em;margin:-.1em -.12em}
.nc .nc-rise>span{display:inline-block;transform:translateY(125%)}
/* Arabic hangs dots and tails well below the line (the two dots of ي, the tail of م). The room for them is added to the
   rising word itself, so the mask grows with it and the word still clears the mask when it is parked below. */
html[lang="ar"] .nc .nc-rise{margin-bottom:-.4em}
html[lang="ar"] .nc .nc-rise>span{padding-bottom:.32em}
html[lang="ar"] .nc [data-word-pill]{padding-top:.14em;padding-bottom:.2em}
.nc .nc-late{opacity:0}
.nc[data-ready="0"] [data-head],.nc[data-ready="0"] [data-foot],.nc [data-in]{visibility:hidden}
.nc [data-reveal]{opacity:0}
.nc .nc-split{visibility:hidden}
/* Room inside each line's mask for what the letters hang outside their box: descenders below, a tight-tracked last letter to the side. */
.nc .nc-line-mask{padding:.24em .12em;margin:-.24em -.12em}
.nc .nc-sticker{transition:rotate .3s ease-out,scale .3s ease-out}
/* The call-to-action arrow: the Shift key's block arrow laid on its side. On hover it shoots out ahead and a second one
   slides in behind it. In a right-to-left page it is mirrored with scale, so the same translate runs the other way. */
.nc .nc-go{position:relative;display:flex;flex-shrink:0;align-items:center;justify-content:center;overflow:hidden;border-radius:9999px}
.nc .nc-go>svg{width:50%;height:50%;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.nc .nc-go>svg+svg{position:absolute;transform:translateX(-170%)}
.nc .group:hover .nc-go>svg:first-child,.nc .group:focus-visible .nc-go>svg:first-child{transform:translateX(170%)}
.nc .group:hover .nc-go>svg+svg,.nc .group:focus-visible .nc-go>svg+svg{transform:none}
.nc .nc-go-mark{display:inline-block;width:.95em;height:.95em;vertical-align:-.12em;flex-shrink:0}
html[dir="rtl"] .nc .nc-go>svg,html[dir="rtl"] .nc .nc-go-mark,.nc [dir="rtl"] .nc-go>svg,.nc [dir="rtl"] .nc-go-mark{scale:-1 1}
.nc .nc-sticker:hover{rotate:8deg;scale:1.08}
@media (prefers-reduced-motion:reduce){.nc *{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}.nc .nc-rise>span{transform:none}.nc .nc-late,.nc [data-reveal]{opacity:1}.nc .nc-split,.nc [data-in]{visibility:visible}}
`;

/**
 * How a `[data-reveal]` piece arrives. The bare attribute fades up; a name picks another light move, so
 * neighbouring sections do not all come in the same way:
 *   deal  cards rise with a small alternating tilt and settle       pop   chips and badges spring out of nothing
 *   side  slides in from the reading side                           kids  the piece stays put, its children follow one another
 */
const ARRIVE: Record<string, { from: (i: number, dir: number) => gsap.TweenVars; to: gsap.TweenVars; stagger: number }> = {
  "": { from: () => ({ y: 36 }), to: { y: 0, duration: 1, ease: "ncOut" }, stagger: 0.08 },
  deal: { from: (i) => ({ y: 90, rotation: i % 2 ? 4 : -4, scale: 0.94 }), to: { y: 0, rotation: 0, scale: 1, duration: 1, ease: "back.out(1.4)" }, stagger: 0.11 },
  pop: { from: () => ({ scale: 0.4, rotation: -14 }), to: { scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.2)" }, stagger: 0.06 },
  side: { from: (_i, dir) => ({ x: -64 * dir }), to: { x: 0, duration: 1, ease: "ncOut" }, stagger: 0.09 },
  kids: { from: () => ({ y: 26 }), to: { y: 0, duration: 0.8, ease: "ncOut" }, stagger: 0.06 },
};

/** Brings `[data-reveal]` descendants in as they scroll into view (ScrollTrigger batch, staggered). See `ARRIVE` for the moves. */
export function useReveal(root: RefObject<HTMLElement | null>) {
  // Re-run per language: lists keyed by translated text get new elements when the language switches.
  const { lang, isRTL } = useI18n();
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const dir = isRTL ? -1 : 1;
    const groups = new Map<string, HTMLElement[]>();
    gsap.utils.toArray<HTMLElement>("[data-reveal]", el).forEach((node) => {
      const kind = node.dataset.reveal && ARRIVE[node.dataset.reveal] ? node.dataset.reveal : "";
      if (kind === "kids") {
        // The holder shows at once and hands the entrance to its children.
        const kids = Array.from(node.children) as HTMLElement[];
        gsap.set(node, { autoAlpha: 1 });
        gsap.set(kids, { autoAlpha: 0, ...ARRIVE.kids.from(0, dir) });
        ScrollTrigger.create({ trigger: node, start: "top 88%", once: true, onEnter: () => gsap.to(kids, { autoAlpha: 1, ...ARRIVE.kids.to, stagger: ARRIVE.kids.stagger, overwrite: "auto" }) });
        return;
      }
      groups.set(kind, [...(groups.get(kind) ?? []), node]);
    });
    groups.forEach((items, kind) => {
      const move = ARRIVE[kind];
      items.forEach((item, i) => gsap.set(item, move.from(i, dir)));
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, ...move.to, stagger: move.stagger, overwrite: "auto" }),
      });
    });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });
}

/**
 * A page's own way of arriving. `build` gets a paused-until-ready timeline and lays the page's pieces on it;
 * pieces marked `data-in` stay hidden until their tween shows them. Runs once the frame says the page may start.
 */
export function useEntrance(root: RefObject<HTMLElement | null>, build: (tl: gsap.core.Timeline, stage: { viaIntro: boolean }) => void) {
  const stage = useStage();
  const { lang } = useI18n();
  const fn = useRef(build);
  fn.current = build;
  useGSAP(() => {
    const el = root.current;
    if (!el || !stage.ready) return;
    if (prefersReduced()) { gsap.set(el.querySelectorAll("[data-in]"), { visibility: "visible" }); return; }
    const tl = gsap.timeline({ delay: 0.12 });
    fn.current(tl, stage);
    // Anything the page did not place itself still fades up, so nothing marked `data-in` can stay hidden.
    const rest = gsap.utils.toArray<HTMLElement>("[data-in]", el).filter((node) => !gsap.getTweensOf(node).length);
    if (rest.length) tl.fromTo(rest, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.06 }, 0.3);
  }, { scope: root, dependencies: [stage.ready, lang], revertOnUpdate: true });
}

/** Scrubs every `[data-par]` piece inside the section: `data-par` is the travel in px, `data-rot` an optional turn in degrees. */
export function useParallax(root: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const phone = window.innerWidth < 768;
    gsap.utils.toArray<HTMLElement>("[data-par]", el).forEach((piece) => {
      if (phone && piece.dataset.parDesk !== undefined) return;
      const travel = Number(piece.dataset.par ?? 0);
      const rot = Number(piece.dataset.rot ?? 0);
      gsap.fromTo(piece, { y: travel, rotation: -rot }, { y: -travel, rotation: rot, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
    });
  }, { scope: root });
}

/**
 * A heading that rises line by line from behind a mask when it scrolls into view (SplitText).
 * The element is keyed by language so React replaces it whole instead of patching split markup.
 */
export function Split({ as: Tag = "h2", className = "", children }: { as?: "h1" | "h2" | "h3" | "p"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { lang } = useI18n();
  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced()) { gsap.set(el, { visibility: "visible" }); return; }
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "nc-line",
      autoSplit: true,
      onSplit: (self) => {
        gsap.set(el, { visibility: "visible" });
        return gsap.from(self.lines, { yPercent: 135, duration: 1.15, ease: "ncOut", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      },
    });
  }, { dependencies: [lang], revertOnUpdate: true });
  return <Tag key={lang} ref={ref as RefObject<HTMLHeadingElement & HTMLParagraphElement>} className={`nc-split ${className}`}>{children}</Tag>;
}

/** Text that rises out of a mask: letter by letter in Latin, word by word in Arabic (its letters join). */
export function Rise({ text, color, pill = false }: { text: string; color?: string; pill?: boolean }) {
  const arabic = /[؀-ۿ]/.test(text);
  // Latin letters are split one per box; under an RTL page those boxes would be laid out right to left
  // and spell the word backwards, so a Latin run always carries its own direction.
  return (
    <span dir={arabic ? undefined : "ltr"}>
      {text.split(" ").map((word, i, all) => (
        <span key={i}>
          <span className="nc-rise" data-own="" data-pilltext={pill ? "" : undefined} style={{ color }}>
            {(arabic ? [word] : Array.from(word)).map((ch, j) => <span key={j}>{ch}</span>)}
          </span>
          {i < all.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/** Resolves `text` out of random glyphs (ScrambleText). Latin only: random letters read as noise in Arabic. */
export function scramble(el: HTMLElement, text: string, seconds = 0.9) {
  if (prefersReduced() || /[\u0600-\u06FF]/.test(text)) { el.textContent = text; return () => {}; }
  const tween = gsap.to(el, { duration: seconds, ease: "none", scrambleText: { text, chars: "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/", speed: 0.6 } });
  return () => { tween.kill(); };
}

/** The small numbered label that names each section of the page. */
export function SectionTag({ n, children, dark = false }: { n: number; children: ReactNode; dark?: boolean }) {
  return (
    <span className="nc-keep nc-mono inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[11px] font-medium uppercase leading-none text-white md:text-xs" style={{ background: ORANGE }}>
      <span className={dark ? "text-black/55" : "text-white/65"}>{pad2(n)}</span>
      {children}
    </span>
  );
}

const SUN = "M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10Z";
const MOON = "M20.2 14.3A8.6 8.6 0 0 1 9.7 3.8a8.6 8.6 0 1 0 10.5 10.5Z";

/** Light / dark switch: the sun's disc morphs into a crescent (MorphSVG) while its rays fold away. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const c = useCopy();
  const ref = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  useGSAP(() => {
    const dark = theme === "dark";
    const instant = first.current || prefersReduced();
    first.current = false;
    gsap.to("[data-disc]", { morphSVG: dark ? MOON : SUN, duration: instant ? 0 : 0.6, ease: "ncInOut", overwrite: true });
    gsap.to("[data-rays]", { scale: dark ? 0 : 1, rotation: dark ? -90 : 0, autoAlpha: dark ? 0 : 1, transformOrigin: "50% 50%", duration: instant ? 0 : 0.5, ease: "ncInOut", overwrite: true });
  }, { dependencies: [theme], scope: ref });
  return (
    <button ref={ref} type="button" onClick={toggle} aria-pressed={theme === "dark"} aria-label={theme === "dark" ? c.toLight : c.toDark} title={theme === "dark" ? c.toLight : c.toDark} className={`flex h-10 w-10 cursor-pointer items-center justify-center !rounded-full border border-white/20 text-white/85 transition-colors duration-200 hover:border-white/50 hover:text-white ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] overflow-visible" aria-hidden="true">
        <path data-disc="" d={SUN} fill="currentColor" />
        <g data-rays="" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 1.6v2.2M12 20.2v2.2M1.6 12h2.2M20.2 12h2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
        </g>
      </svg>
    </button>
  );
}

/* ───────────────────────── Intro ───────────────────────── */

// Once per full page load: coming back to the home page inside the app goes straight to the hero.
let introPlayed = false;

/** One column of a rolling counter: the ten digits stacked, moved so the right one shows. */
function Digit({ at }: { at: number }) {
  return (
    <span className="relative inline-block h-[1em] overflow-hidden text-center align-top" style={{ fontVariantNumeric: "tabular-nums" }}>
      <span data-digit={at} className="flex flex-col" style={{ willChange: "transform" }}>
        {Array.from({ length: 10 }, (_, d) => <span key={d} className="block h-[1em]">{d}</span>)}
      </span>
    </span>
  );
}

/**
 * The opening: on a dark screen an idea is a dot, the dot stretches into a line, the line opens into a
 * frame where the page is sketched in outline, the real page floods the frame from below, and the frame
 * grows until it is the page. The frame is a window onto the real hero, held at a smaller scale, so the
 * hand-over at the end is exact. A counter rolls to 100 through the three steps.
 */
export function Intro({ onDone }: { onDone: (played: boolean) => void }) {
  const c = useCopy();
  const [gone, setGone] = useState(() => introPlayed);
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  // The timeline is built once; the language can still settle after that, so the labels read the latest copy.
  const copy = useRef(c);
  copy.current = c;
  const step = useRef(0);

  useEffect(() => {
    const last = root.current?.querySelector("[data-step]")?.lastElementChild;
    if (last) last.textContent = c.intro[step.current];
  }, [c]);

  useEffect(() => {
    const el = root.current;
    if (!el) { done.current(false); return; }
    let skip = prefersReduced();
    try { skip = skip || sessionStorage.getItem("shiftup:intro") === "1"; } catch { /* private mode */ }
    if (skip) { setGone(true); done.current(false); return; }

    const q = gsap.utils.selector(el);
    const sheet = document.querySelector<HTMLElement>(".nc .nc-sheet");
    const flyers = document.querySelector<HTMLElement>("[data-flyers]");
    const box = q("[data-box]")[0] as HTMLElement, dark = q("[data-dark]")[0] as HTMLElement, cover = q("[data-cover]")[0] as HTMLElement;
    const wire = q("[data-wire]")[0] as unknown as SVGSVGElement;
    const W = window.innerWidth, H = window.innerHeight;
    const S = W < 768 ? 0.56 : 0.44; // how small the page is held while it is still a sketch
    const cx = W / 2, cy = H / 2;
    const st = { w: 0, h: 0, r: 5, s: S, fill: 0, count: 0 };
    let shown = -1;

    // The dark surround is one layer with a hole cut where the frame is; the hole and the frame move together.
    const place = () => {
      const { w, h } = st, r = Math.min(st.r, w / 2, h / 2), x = cx - w / 2, y = cy - h / 2;
      box.style.width = `${w}px`; box.style.height = `${h}px`; box.style.left = `${x}px`; box.style.top = `${y}px`; box.style.borderRadius = `${r}px`;
      dark.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z")`;
      cover.style.clipPath = `inset(0 0 ${st.fill}% 0)`;
      const n = Math.round(st.count);
      if (n !== shown) {
        shown = n;
        [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10].forEach((d, i) => gsap.to(q(`[data-digit="${i}"]`), { yPercent: -d * 10, duration: 0.42, ease: "power3.out", overwrite: true }));
      }
    };
    const zoom = () => {
      if (sheet) gsap.set(sheet, { scale: st.s, transformOrigin: `${cx}px ${cy}px` });
      if (flyers) gsap.set(flyers, { scale: st.s });
    };
    // Outlines of what is already on the real page (the pill, the scroll button, the dial), placed where they will be.
    const sketch = () => {
      const real = (r: DOMRect) => ({ x: cx + (r.left - cx) / S, y: cy + (r.top - cy) / S, w: r.width / S, h: r.height / S });
      const put = (name: string, target: string, round: boolean) => {
        const src = document.querySelector(`[data-intro="${target}"]`), shape = q(`[data-w="${name}"]`)[0];
        if (!src || !shape) return;
        const b = real(src.getBoundingClientRect());
        if (round) { shape.setAttribute("cx", String(b.x + b.w / 2)); shape.setAttribute("cy", String(b.y + b.h / 2)); shape.setAttribute("r", String(b.w / 2)); }
        else { shape.setAttribute("x", String(b.x)); shape.setAttribute("y", String(b.y)); shape.setAttribute("width", String(b.w)); shape.setAttribute("height", String(b.h)); shape.setAttribute("rx", String(b.h / 2)); }
      };
      wire.setAttribute("viewBox", `0 0 ${W} ${H}`);
      put("pill", "pill", false); put("cap", "cap", false); put("ring", "ring", true);
    };
    const label = (i: number) => {
      const row = q("[data-step]")[0];
      if (!row) return;
      gsap.timeline().to(row, { yPercent: -110, autoAlpha: 0, duration: 0.22, ease: "power2.in" })
        .call(() => { step.current = i; (row.firstElementChild as HTMLElement).textContent = `(${pad2(i + 1)}/03)`; (row.lastElementChild as HTMLElement).textContent = copy.current.intro[i]; })
        .fromTo(row, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, ease: "power3.out" });
    };
    const block = (e: Event) => { if (!(e instanceof KeyboardEvent) || ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "End", "Home"].includes(e.key)) e.preventDefault(); };
    const lock = (on: boolean) => (["wheel", "touchmove", "keydown"] as const).forEach((type) => (on ? window.addEventListener(type, block, { passive: false }) : window.removeEventListener(type, block)));

    window.scrollTo(0, 0);
    lock(true);
    zoom(); place();
    if (flyers) gsap.set(flyers, { autoAlpha: 0 });
    gsap.set(box, { background: "#fff", scale: 0 });
    gsap.set(cover, { autoAlpha: 0 });
    const fw = W * S, fh = H * S;
    const tl = gsap.timeline({ onUpdate: place }).timeScale(1.12);
    tl.fromTo(q("[data-corner]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "ncOut", stagger: 0.05 }, 0)
      // 01 · an idea: a dot
      .set(st, { w: 10, h: 10 }, 0)
      .to(box, { scale: 1, duration: 0.55, ease: "back.out(3)" }, 0.1)
      .to(st, { count: 33, duration: 0.8, ease: "power2.out" }, 0.05)
      // …that stretches into a line
      .to(st, { w: fw, h: 2, r: 1, duration: 0.5, ease: "ncInOut" }, 0.95)
      .to(st, { count: 66, duration: 0.75, ease: "power2.inOut" }, 0.95)
      // 02 · a design: the line opens into a frame and the page is sketched inside it
      .call(label, [1], 1.3)
      .set(cover, { autoAlpha: 1 }, 1.5)
      .set(box, { background: "transparent", boxShadow: "0 0 0 1px rgba(255,255,255,.62)" }, 1.5)
      .call(sketch, [], 1.5)
      .to(st, { h: fh, r: W < 768 ? 10 : 8, duration: 0.5, ease: "ncInOut" }, 1.5)
      .to(q("rect[data-w]"), { strokeDashoffset: 0, duration: 0.55, ease: "power2.inOut", stagger: 0.12 }, 1.95)
      .to(q("circle[data-w]"), { strokeDasharray: "0.5 0.5", strokeDashoffset: 0.25, duration: 0.75, ease: "power2.inOut" }, 1.95)
      .to(st, { count: 94, duration: 0.7, ease: "power1.inOut" }, 1.95)
      // 03 · the product: the real page floods the frame from below
      .call(label, [2], 2.55)
      .to(st, { fill: 100, duration: 0.55, ease: "power2.inOut" }, 2.6)
      .to(st, { count: 100, duration: 0.45, ease: "power2.out" }, 2.7)
      .to(box, { boxShadow: "0 0 0 1px rgba(255,255,255,0)", duration: 0.3 }, 2.9)
      .call(() => window.dispatchEvent(new Event("nc:intro-filled")), [], 3.1)
      // The numbers leave and the frame grows into the page.
      .to(q("[data-corner]"), { autoAlpha: 0, y: -14, duration: 0.35, ease: "power2.in", stagger: 0.03 }, 3.55)
      .call(() => { if (flyers) gsap.set(flyers, { autoAlpha: 1 }); }, [], 3.8)
      .to(st, { w: W, h: H, r: 0, s: 1, duration: 0.85, ease: "power3.inOut", onUpdate: zoom }, 3.8)
      .call(() => {
        introPlayed = true;
        lock(false);
        if (sheet) gsap.set(sheet, { clearProps: "transform,transformOrigin,scale" });
        if (flyers) gsap.set(flyers, { clearProps: "transform,scale,opacity,visibility" });
        ScrollTrigger.refresh();
        setGone(true);
        done.current(true);
      });
    return () => {
      tl.kill(); lock(false);
      if (sheet) gsap.set(sheet, { clearProps: "transform,transformOrigin,scale" });
      if (flyers) gsap.set(flyers, { clearProps: "transform,scale,opacity,visibility" });
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} aria-hidden="true" className="fixed inset-0 z-[120] text-white">
      <div data-dark="" className="absolute inset-0 overflow-hidden bg-[#0b0b0b]">
        <span className="absolute left-[-20%] top-[-30%] aspect-square w-[80vmax] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,.1), transparent)", animation: "ncBlobA 14s ease-in-out infinite alternate" }} />
        <span className="absolute right-[-25%] top-[5%] aspect-square w-[85vmax] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,.085), transparent)", animation: "ncBlobB 17s ease-in-out infinite alternate" }} />
        <span className="absolute bottom-[-55%] left-[15%] aspect-square w-[80vmax] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,.07), transparent)", animation: "ncBlobC 20s ease-in-out infinite alternate" }} />
      </div>
      <div data-box="" className="absolute left-0 top-0 overflow-hidden" style={{ width: 0, height: 0 }}>
        <div data-cover="" className="absolute inset-0 bg-black">
          <svg data-wire="" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1">
            {(["ring", "pill", "cap"] as const).map((name) => name === "ring"
              ? <circle key={name} data-w={name} pathLength={1} strokeDasharray="0 1" strokeDashoffset="0" vectorEffect="non-scaling-stroke" style={{ transformBox: "fill-box", transformOrigin: "center", rotate: "-90deg" }} />
              : <rect key={name} data-w={name} pathLength={1} strokeDasharray="1" strokeDashoffset="1" vectorEffect="non-scaling-stroke" />)}
          </svg>
        </div>
      </div>
      <div data-corner="" className="absolute start-5 top-5 flex items-center gap-2.5 md:start-8 md:top-7">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><img src="/logo.png" alt="" width={512} height={262} className="h-3.5 w-auto" style={{ filter: "brightness(0) invert(1)" }} /></span>
        <span dir="ltr" className="nc-latin text-[15px] font-semibold" style={{ letterSpacing: "-0.03em" }}>Shift Up</span>
      </div>
      <div data-corner="" className="absolute end-5 top-6 overflow-hidden md:end-8 md:top-8">
        <p data-step="" className="flex items-center gap-2 text-[13px] font-medium md:text-sm">
          <span dir="ltr" className="nc-mono text-[10px] text-white/45 md:text-[11px]">(01/03)</span>
          <span>{c.intro[0]}</span>
        </p>
      </div>
      <p data-corner="" className="nc-mono absolute bottom-6 start-5 text-[9px] font-medium uppercase leading-[1.5] text-white/85 md:bottom-8 md:start-8 md:text-[10px]">
        {c.introLine.map((line) => <span key={line} className="block">{line}</span>)}
      </p>
      <div data-corner="" className="absolute bottom-3 end-5 md:bottom-4 md:end-8">
        <p dir="ltr" className="flex items-start font-semibold leading-none" style={{ fontFamily: '"Inter Tight","Inter",sans-serif', fontSize: "clamp(4.2rem,9.4vw,9.5rem)", letterSpacing: "-0.045em", lineHeight: 1 }}>
          <Digit at={0} /><Digit at={1} /><Digit at={2} />
          <span className="ms-1 mt-[0.12em] text-[0.2em] font-medium" style={{ letterSpacing: 0 }}>%</span>
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── Flying pointers ───────────────────────── */

// Kept between pages, so the pointers carry on from where they were instead of jumping back.
/** The Shift key's block arrow, pointing the way the page reads. */
const GO_PATH = "M2.5 9.2h9.3V4.4L21.5 12l-9.7 7.6v-4.8H2.5Z";
const GoSvg = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={GO_PATH} fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>;
/** The round arrow button on every call to action. Size and colours come in through `className` and `style`. */
export function Go({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`nc-go ${className}`} style={style}><GoSvg /><GoSvg /></span>;
}
/** The same arrow inline in a line of text. */
export function GoMark({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={`nc-go-mark ${className}`}><path d={GO_PATH} fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>;
}

let flock: Flyer[] | null = null;
type Flyer = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; until: number; color: string; trail: number[]; speed: number; heading: number; roll: number };

/** Two pointer arrows wander across the page and leave a dashed, fading trail; now and then one heads for the mouse. */
export function Flyers() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    // Touch screens skip the darts: there is no pointer for them to chase, and redrawing a full-screen canvas
    // on every frame was the single biggest cost on phones (it kept the main thread busy for most of each second).
    if (!cv || prefersReduced() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1;
    let mx = -1, my = -1, mouseAt = 0;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
    };
    size();
    const small = () => w < 768;
    const mk = (color: string, i: number): Flyer => ({ x: w * (0.3 + i * 0.4), y: h * (0.35 + i * 0.25), vx: i ? -120 : 140, vy: i ? 60 : -80, tx: w / 2, ty: h / 2, until: 0, color, trail: [], speed: 250 + i * 50, heading: 0, roll: 0 });
    const flyers = (flock ??= [mk(PURPLE, 0), mk(ORANGE, 1)]);
    const retarget = (f: Flyer, now: number) => {
      const chase = mx >= 0 && now - mouseAt < 2500 && Math.random() < 0.4;
      if (chase) { f.tx = mx + (Math.random() - 0.5) * 160; f.ty = my + (Math.random() - 0.5) * 160; }
      else { f.tx = w * (-0.05 + Math.random() * 1.1); f.ty = h * (0.04 + Math.random() * 0.92); }
      f.until = now + 2200 + Math.random() * 2600;
    };
    // A folded paper dart seen from above: two wings that meet on a centre crease. `roll` (-1…1) banks it,
    // so the wing on the inside of a turn narrows and the other opens, and the two take different light.
    const wing = (s: number, side: 1 | -1, roll: number) => {
      const half = 12.5 * s * Math.max(0.18, 1 + side * roll * 0.85);
      ctx.beginPath(); ctx.moveTo(19 * s, 0); ctx.lineTo(-14 * s, side * half); ctx.lineTo(-6.5 * s, 0); ctx.closePath();
    };
    const tone = (hex: string, amt: number) => {
      const n = parseInt(hex.slice(1), 16);
      const to = amt < 0 ? 0 : 255, k = Math.abs(amt);
      const ch = (v: number) => Math.round(v + (to - v) * k);
      return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
    };
    // The darts are guests, not residents. They fly only over a few marked places (`data-fly`: the home hero and
    // the closing call to action), one short pass each time such a place comes into view, then they leave.
    // The same place calls them back only after a rest. A busy section (`data-calm`) still sends them away.
    const PASS = 6500, REST = 25000;
    let on = false, zone: Element | null = null, passEnd = 0, checked = 0;
    const lastPass = new WeakMap<Element, number>();
    gsap.set(cv, { autoAlpha: 0 });
    const show = (yes: boolean) => {
      if (yes === on) return;
      on = yes;
      gsap.to(cv, { autoAlpha: yes ? 1 : 0, duration: yes ? 0.5 : 0.8, ease: "power2.out", overwrite: true });
    };
    // Each pass starts with the darts coming in from the sides, one from each.
    const enter = (f: Flyer, i: number) => {
      f.x = i ? w + 60 : -60; f.y = h * (0.2 + Math.random() * 0.45);
      f.vx = i ? -220 : 220; f.vy = 0; f.until = 0; f.trail = [];
    };
    const quiet = (now: number) => {
      if (now - checked < 250) return;
      checked = now;
      const covers = (el: Element, part: number) => { const box = el.getBoundingClientRect(); return Math.min(box.bottom, h) - Math.max(box.top, 0) > h * part; };
      let here: Element | null = null;
      document.querySelectorAll("[data-fly]").forEach((el) => { if (!here && covers(el, 0.4)) here = el; });
      let busy = false;
      document.querySelectorAll("[data-calm]").forEach((el) => { if (covers(el, 0.3)) busy = true; });
      if (here && here !== zone && !busy && now - (lastPass.get(here) ?? -1e9) > REST) {
        lastPass.set(here, now);
        passEnd = now + PASS;
        flyers.forEach(enter);
        show(true);
      }
      zone = here;
      if (on && (now > passEnd || busy || !here)) show(false);
    };
    const frame = (_time: number, delta: number) => {
      if (document.hidden) return;
      const now = performance.now();
      quiet(now);
      // Between passes nothing is drawn once the fade is done.
      if (!on && Number(gsap.getProperty(cv, "opacity")) === 0) return;
      const dt = Math.min(0.05, delta / 1000);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const s = small() ? 0.75 : 1;
      for (const f of flyers) {
        const dx = f.tx - f.x, dy = f.ty - f.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (now > f.until || dist < 50) retarget(f, now);
        const k = Math.min(1, dt * 1.7);
        f.vx += ((dx / dist) * f.speed * s - f.vx) * k;
        f.vy += ((dy / dist) * f.speed * s - f.vy) * k;
        f.x += f.vx * dt; f.y += f.vy * dt;
        const n = f.trail.length;
        if (!n || Math.hypot(f.x - f.trail[n - 2], f.y - f.trail[n - 1]) > 9) { f.trail.push(f.x, f.y); if (f.trail.length > 60) f.trail.splice(0, 2); }
        ctx.lineWidth = 1.4; ctx.setLineDash([7, 7]); ctx.strokeStyle = f.color;
        for (let i = 2; i < f.trail.length; i += 2) {
          ctx.globalAlpha = (i / f.trail.length) * 0.75;
          ctx.beginPath(); ctx.moveTo(f.trail[i - 2], f.trail[i - 1]); ctx.lineTo(f.trail[i], f.trail[i + 1]); ctx.stroke();
        }
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        const a = Math.atan2(f.vy, f.vx);
        // Bank into the turn: how fast the heading changes decides the roll.
        let turn = a - f.heading;
        if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
        f.heading = a;
        f.roll += (Math.max(-1, Math.min(1, (turn / Math.max(dt, 0.001)) * 0.38)) - f.roll) * Math.min(1, dt * 5);
        // The shadow falls on the page below, soft and a little smaller; the dart floats above it.
        ctx.save(); ctx.translate(f.x + 11 * s, f.y + 17 * s); ctx.rotate(a); ctx.scale(0.94, 0.78);
        // A canvas blur filter here cost more than everything else on the page put together on slower laptops
        // (it re-rasterises through an offscreen pass for every dart, every frame); a lighter flat shadow reads the same.
        ctx.fillStyle = "rgba(40,40,40,.22)";
        wing(s, -1, f.roll); ctx.fill(); wing(s, 1, f.roll); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(a);
        // Lit wing, shaded wing, then the crease and a rim of light on the leading edge.
        const lit = ctx.createLinearGradient(19 * s, 0, -14 * s, 0);
        lit.addColorStop(0, tone(f.color, 0.34)); lit.addColorStop(1, f.color);
        const shade = ctx.createLinearGradient(19 * s, 0, -14 * s, 0);
        shade.addColorStop(0, tone(f.color, -0.12)); shade.addColorStop(1, tone(f.color, -0.46));
        // Light comes from the top of the screen, so the wing that faces up is the bright one.
        const top: 1 | -1 = Math.cos(a) >= 0 ? -1 : 1;
        ctx.fillStyle = shade; wing(s, -top as 1 | -1, f.roll); ctx.fill();
        ctx.fillStyle = lit; wing(s, top, f.roll); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 0.9 * s; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(19 * s, 0); ctx.lineTo(-6.5 * s, 0); ctx.stroke();
        ctx.restore();
      }
    };
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; mouseAt = performance.now(); };
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove, { passive: true });
    gsap.ticker.add(frame);
    const stop = () => { gsap.ticker.remove(frame); gsap.killTweensOf(cv); gsap.set(cv, { autoAlpha: 0 }); };
    const unsubscribe = onSlowDevice(stop);
    return () => { unsubscribe(); gsap.ticker.remove(frame); window.removeEventListener("resize", size); window.removeEventListener("pointermove", onMove); };
  }, []);
  return <canvas ref={ref} data-flyers="" aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}

/**
 * The pointer, the way a shared design file shows it: a coloured arrow (a hand over anything that can be
 * pressed) with a name tag that trails behind it and sways. The tag reads "You", or whatever the thing under
 * it says it does (`data-cursor="Open"`). Mouse only; touch and reduced motion keep the system cursor.
 */
export function Cursor() {
  const c = useCopy();
  const head = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const copy = useRef(c);
  copy.current = c;
  useEffect(() => {
    const a = head.current, t = tag.current, label = text.current;
    if (!a || !t || !label || prefersReduced() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement;
    const tx = gsap.quickTo(t, "x", { duration: 0.5, ease: "power3.out" });
    const ty = gsap.quickTo(t, "y", { duration: 0.5, ease: "power3.out" });
    const sway = gsap.quickTo(t, "rotation", { duration: 0.6, ease: "power3.out" });
    let lx = 0, shown = false, current = "", hand = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) { shown = true; root.classList.add("nc-has-cursor"); gsap.set([a, t], { autoAlpha: 1 }); gsap.set(t, { x: e.clientX, y: e.clientY }); lx = e.clientX; }
      gsap.set(a, { x: e.clientX, y: e.clientY });
      tx(e.clientX); ty(e.clientY);
      sway(Math.max(-14, Math.min(14, (e.clientX - lx) * 0.8)));
      lx = e.clientX;
      const el = e.target instanceof Element ? e.target : null;
      // Text fields keep the system I-beam; the arrow steps aside there.
      a.style.opacity = el?.closest("input,textarea,select,[contenteditable]") ? "0" : "1";
      const press = !!el?.closest("a[href],button,[role=button],[role=tab],[role=radio],label,summary");
      if (press !== hand) { hand = press; a.dataset.hand = press ? "1" : "0"; }
      const next = el?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor || copy.current.you;
      if (next !== current) {
        current = next;
        label.textContent = next;
        gsap.fromTo(t, { scale: 0.8 }, { scale: 1, duration: 0.45, ease: "back.out(2.6)", overwrite: "auto" });
      }
    };
    const still = window.setInterval(() => sway(0), 220);
    const onLeave = () => { shown = false; gsap.set([a, t], { autoAlpha: 0 }); };
    const onDown = () => gsap.fromTo(a, { scale: 0.82 }, { scale: 1, duration: 0.4, ease: "back.out(3)" });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => { window.clearInterval(still); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown); document.removeEventListener("pointerleave", onLeave); root.classList.remove("nc-has-cursor"); };
  }, []);
  const ink = "[&_path]:[paint-order:stroke] [&_path]:[stroke:#fff] [&_path]:[stroke-linejoin:round] [&_path]:[stroke-width:22px]";
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[130] max-md:hidden" style={{ color: ORANGE }}>
      <div ref={head} data-hand="0" className="group invisible absolute left-0 top-0" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.3))" }}>
        <PiCursorFill className={`absolute -left-[3px] -top-[3px] h-[25px] w-[25px] overflow-visible group-data-[hand=1]:hidden ${ink}`} />
        <PiHandPointingFill className={`absolute -left-[11px] -top-[3px] hidden h-[28px] w-[28px] overflow-visible group-data-[hand=1]:block ${ink}`} />
      </div>
      <div ref={tag} className="invisible absolute left-0 top-0 ms-[26px] mt-[22px] flex h-8 items-center whitespace-nowrap rounded-full px-3.5 text-[14px] font-semibold leading-none text-white shadow-[0_8px_16px_-8px_rgba(0,0,0,.5)]" style={{ background: ORANGE, transformOrigin: "0% 0%" }}>
        <span ref={text}>{c.you}</span>
      </div>
    </div>
  );
}

/** The soft grey light that drifts behind the light part of the page, with a fine dot grain on top. */
/** What the living background is painted with, per theme: the clouds, and the light the cursor leaves behind. */
const WAKE: Record<Theme, WakeLook> = {
  light: { cloud: [0.157, 0.157, 0.157], cloudAlpha: 0.17, glow: [1, 1, 1], glowAlpha: 0.92 },
  dark: { cloud: [0.49, 0.373, 0.706], cloudAlpha: 0.19, glow: [0.66, 0.54, 0.9], glowAlpha: 0.22 },
};

/** The page's background: clouds the cursor stirs and lights up (see `Wake`). Plain drifting blobs where that cannot run. */
export function Backdrop() {
  const { theme } = useTheme();
  // The blobs stay for reduced motion, for browsers without the WebGL the wake needs, and for touch screens:
  // there is no cursor to stir the clouds there, and a fluid simulation on every frame costs a phone most of
  // its frame budget (and its battery) for a picture the blobs give just as well. Nothing is drawn until
  // that is decided, so a phone never starts the WebGL work only to drop it.
  const [mode, setMode] = useState<"" | "flat" | "wake">("");
  const flat = mode === "flat";
  const setFlat = (on: boolean) => setMode(on ? "flat" : "wake");
  useEffect(() => {
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    setMode(prefersReduced() || touch ? "flat" : "wake");
    // On a slow machine the fluid simulation gives way to the same drifting blobs phones get.
    return onSlowDevice(() => setMode("flat"));
  }, []);
  const blob = (anim: string, pos: string, a: number) => (
    <span className={`absolute aspect-square w-[78vmax] rounded-full ${pos}`} style={{ background: `radial-gradient(closest-side, color-mix(in srgb, var(--nc-blob) ${a * 100}%, transparent), transparent)`, animation: anim, willChange: "transform" }} />
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <div className="sticky top-0 h-[100lvh] w-full overflow-hidden">
        {flat ? (
          <>
            {blob("ncBlobA 19s ease-in-out infinite alternate", "left-[-18%] top-[-30%]", 0.2)}
            {blob("ncBlobB 24s ease-in-out infinite alternate", "right-[-24%] top-[10%]", 0.17)}
            {blob("ncBlobC 28s ease-in-out infinite alternate", "left-[20%] bottom-[-50%]", 0.15)}
          </>
        ) : mode === "wake" ? <Wake look={WAKE[theme]} onFail={() => setFlat(true)} /> : null}
        <div className="nc-grain absolute inset-0" />
      </div>
    </div>
  );
}
