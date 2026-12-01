import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useI18n } from "@/i18n";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";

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

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeIO = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
export const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Where the pages of the new design live while the old site stays up. Empty once it takes over the root. */
export const BASE = "/new";
export const to = (path: string) => (path === "/" ? BASE || "/" : `${BASE}${path}`);
export const pad2 = (n: number) => String(n).padStart(2, "0");

const COPY = {
  en: {
    eyebrow: "SHIFT UP · SOFTWARE FOR WHAT COMES NEXT",
    h1a: "From an",
    pill: "idea",
    h1b: "to a",
    h1c: "digital product.",
    scroll: "Scroll",
    upNext: "Up next",
    theEnd: "The end",
    seeWork: "See our work",
    drag: "Drag", allWork: "All projects", prev: "Previous", next: "Next", toDark: "Switch to dark mode", toLight: "Switch to light mode",
    workTitle: ["Ideas that already", "became products."],
    workSub: "Real platforms for academies, startups and companies. Drag to look around, and open any of them for the full story.",
    faqTag: "FAQ",
    faqTitle: ["Good", "questions"],
    ask: "Ask a question",
    reachTitle: [["Your", 0], ["Idea", 1], ["In", 0]] as [string, number][],
    reachTitle2: "Our Inbox",
    cardTitle: "Start a project",
    cardText: "One short message is enough to begin. We read every one and reply within 24 hours.",
    whatsapp: "Chat on WhatsApp",
    note: ["Reply within", "24 hours"],
    hours: "hrs", nextTitle: "What happens next",
    steps: ["Send us the idea", "We reply within a day", "We plan it together"],
    footTitle: ["Got an idea?", "Let's shift it up."],
    touch: "Get in touch",
    copy: "Copy",
    copied: "Copied",
    custom: "Need something custom?",
    start: "Start a project",
    top: "Back to top",
    intro: ["An idea", "A design", "Your product"],
    menu: "Menu",
    close: "Close",
  },
  ar: {
    eyebrow: "SHIFT UP · برمجيات تنمو مع أعمالك",
    h1a: "من",
    pill: "فكرة",
    h1b: "إلى",
    h1c: "منتج رقمي.",
    scroll: "مرّر",
    upNext: "التالي",
    theEnd: "النهاية",
    seeWork: "شاهد أعمالنا",
    drag: "اسحب", allWork: "كل المشاريع", prev: "السابق", next: "التالي", toDark: "الوضع الغامق", toLight: "الوضع الفاتح",
    workTitle: ["أفكار أصبحت", "منتجات حقيقية."],
    workSub: "منصّات حقيقية لأكاديميات وشركات ناشئة ومؤسسات. اسحب لتتصفّح، وافتح أي مشروع لتقرأ قصّته كاملة.",
    faqTag: "الأسئلة",
    faqTitle: ["أسئلة", "مهمّة"],
    ask: "اسأل سؤالك",
    reachTitle: [["فكرتك", 1], ["تبدأ", 0]] as [string, number][],
    reachTitle2: "برسالة واحدة",
    cardTitle: "ابدأ مشروعك",
    cardText: "رسالة قصيرة تكفي للبداية. نقرأ كل رسالة ونردّ خلال 24 ساعة.",
    whatsapp: "راسلنا على واتساب",
    note: ["نردّ خلال", "24 ساعة"],
    hours: "ساعة", nextTitle: "ماذا يحدث بعدها",
    steps: ["أرسل لنا فكرتك", "نردّ خلال يوم واحد", "نخطّط لها معًا"],
    footTitle: ["عندك فكرة؟", "لنرتقِ بها معًا."],
    touch: "تواصل معنا",
    copy: "نسخ",
    copied: "تم النسخ",
    custom: "تحتاج حلًّا مخصّصًا؟",
    start: "ابدأ مشروعك",
    top: "للأعلى",
    intro: ["فكرة", "تصميم", "منتجك"],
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
.nc :focus-visible{outline:2px solid ${PURPLE};outline-offset:3px;border-radius:6px}
.nc .nc-grain{background-image:radial-gradient(var(--nc-grain) .6px,transparent .7px);background-size:4px 4px}
@keyframes ncBlobA{from{transform:translate3d(-18%,-12%,0) scale(1)}to{transform:translate3d(22%,16%,0) scale(1.18)}}
@keyframes ncBlobB{from{transform:translate3d(26%,18%,0) scale(1.1)}to{transform:translate3d(-14%,-22%,0) scale(.9)}}
@keyframes ncBlobC{from{transform:translate3d(-8%,26%,0)}to{transform:translate3d(18%,-18%,0)}}
@keyframes ncFloat{from{transform:translateY(-7px) rotate(-2deg)}to{transform:translateY(7px) rotate(2deg)}}
@keyframes ncSpin{to{transform:rotate(360deg)}}
@keyframes ncPop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ncDraw{to{stroke-dashoffset:0}}
@keyframes ncMarq{to{transform:translateX(-50%)}}
.nc .nc-rise{display:inline-block;overflow:hidden;vertical-align:top;padding-block:.08em;margin-block:-.08em}
.nc .nc-rise>span{display:inline-block;transform:translateY(112%)}
.nc .nc-late{opacity:0}
.nc [data-reveal]{opacity:0}
.nc .nc-split{visibility:hidden}
.nc .nc-line-mask{padding-block:.16em;margin-block:-.16em}
.nc .nc-sticker{transition:rotate .3s ease-out,scale .3s ease-out}
.nc .nc-sticker:hover{rotate:8deg;scale:1.08}
@media (prefers-reduced-motion:reduce){.nc *{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}.nc .nc-rise>span{transform:none}.nc .nc-late,.nc [data-reveal]{opacity:1}.nc .nc-split{visibility:visible}}
`;

/** Fades `[data-reveal]` descendants up as they scroll into view (ScrollTrigger batch, staggered). */
export function useReveal(root: RefObject<HTMLElement | null>) {
  // Re-run per language: lists keyed by translated text get new elements when the language switches.
  const { lang } = useI18n();
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", el);
    gsap.set(items, { y: 36 });
    ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: "ncOut", stagger: 0.08, overwrite: true }),
    });
  }, { scope: root, dependencies: [lang], revertOnUpdate: true });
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
        return gsap.from(self.lines, { yPercent: 118, duration: 1.15, ease: "ncOut", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      },
    });
  }, { dependencies: [lang], revertOnUpdate: true });
  return <Tag key={lang} ref={ref as RefObject<HTMLHeadingElement & HTMLParagraphElement>} className={`nc-split ${className}`}>{children}</Tag>;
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

/** Three frames (idea, design, product) fill in while a counter runs to 100, then the sheet lifts. Once per session. */
export function Intro({ onDone }: { onDone: () => void }) {
  const c = useCopy();
  const { t } = useI18n();
  const [phase, setPhase] = useState<"run" | "gone">("run");
  const sheetRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const numRef = useRef<HTMLSpanElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("shiftup:intro") === "1"; } catch { /* private mode */ }
    if (seen || prefersReduced()) { setPhase("gone"); done.current(); return; }
    try { sessionStorage.setItem("shiftup:intro", "1"); } catch { /* private mode */ }
    const count = { v: 0 };
    const tl = gsap.timeline();
    tl.to(count, {
      v: 100,
      duration: 2.1,
      ease: "power2.out",
      onUpdate: () => {
        if (numRef.current) numRef.current.textContent = String(Math.round(count.v)).padStart(3, "0");
        setStep(count.v < 45 ? 0 : count.v < 82 ? 1 : 2);
      },
    })
      .call(() => { done.current(); }, [], "+=0.25")
      .to(sheetRef.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.85, ease: "expo.inOut" })
      .call(() => setPhase("gone"));
    return () => { tl.kill(); };
  }, []);

  if (phase === "gone") return null;
  const services = t.footer.serviceLinks;
  return (
    <div ref={sheetRef} aria-hidden="true" className="fixed inset-0 z-[120] flex flex-col items-center justify-center" style={{ background: PAPER, clipPath: "inset(0% 0% 0% 0%)" }}>
      <div className="flex items-end gap-3 md:gap-6">
        {c.intro.map((label, i) => (
          <div key={label} className="flex flex-col items-center gap-3" style={{ opacity: step >= i ? 1 : 0.28, transition: "opacity .4s ease" }}>
            <div className="relative h-[112px] w-[88px] overflow-hidden rounded-2xl border border-black/10 bg-white/70 md:h-[190px] md:w-[150px] md:rounded-3xl">
              {i === 0 && <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full md:h-7 md:w-7" style={{ background: PURPLE, scale: step >= 0 ? "1" : "0", transition: "scale .5s cubic-bezier(.3,1.6,.5,1)" }} />}
              {i === 1 && (
                <svg viewBox="0 0 150 190" className="absolute inset-0 h-full w-full" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="4 4" style={{ opacity: step >= 1 ? 1 : 0, transition: "opacity .4s ease" }}>
                  <rect x="16" y="18" width="118" height="26" rx="6" />
                  <rect x="16" y="56" width="70" height="60" rx="6" />
                  <rect x="96" y="56" width="38" height="60" rx="6" />
                  <path d="M16 134h118M16 150h86M16 166h60" />
                </svg>
              )}
              {i === 2 && (
                <div className="absolute inset-0 flex flex-col gap-[6%] p-[10%]" style={{ opacity: step >= 2 ? 1 : 0, transform: step >= 2 ? "none" : "translateY(10px)", transition: "opacity .4s ease, transform .5s ease" }}>
                  <span className="h-[14%] rounded-md" style={{ background: INK }} />
                  <div className="flex h-[34%] gap-[6%]">
                    <span className="flex-[1.8] rounded-md" style={{ background: PURPLE }} />
                    <span className="flex-1 rounded-md" style={{ background: YELLOW }} />
                  </div>
                  <span className="h-[6%] w-full rounded-full bg-black/15" />
                  <span className="h-[6%] w-2/3 rounded-full bg-black/15" />
                  <span className="mt-auto h-[13%] w-1/2 rounded-full" style={{ background: ORANGE }} />
                </div>
              )}
            </div>
            <span className="nc-mono text-[10px] uppercase text-black/70 md:text-xs">
              <span className="text-black/35">{pad2(i + 1)} </span>
              {label}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-6 md:inset-x-10 md:bottom-8">
        <span dir="ltr" className="nc-mono text-5xl font-medium leading-none md:text-7xl">
          <span ref={numRef}>000</span>
          <span style={{ color: ORANGE }}>%</span>
        </span>
        <div dir="ltr" className="nc-mono hidden w-[38vw] overflow-hidden whitespace-nowrap text-xs uppercase text-black/45 md:block">
          <div className="inline-flex gap-8" style={{ animation: "ncMarq 14s linear infinite" }}>
            {[...services, ...services].map((s, i) => <span key={i}>{s} ·</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Flying pointers ───────────────────────── */

type Flyer = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; until: number; color: string; trail: number[]; speed: number };

/** Two pointer arrows wander across the page and leave a dashed, fading trail; now and then one heads for the mouse. */
export function Flyers() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || prefersReduced()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1;
    let mx = -1, my = -1, mouseAt = 0;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
    };
    size();
    const small = () => w < 768;
    const mk = (color: string, i: number): Flyer => ({ x: w * (0.3 + i * 0.4), y: h * (0.35 + i * 0.25), vx: i ? -120 : 140, vy: i ? 60 : -80, tx: w / 2, ty: h / 2, until: 0, color, trail: [], speed: 250 + i * 50 });
    const flyers = [mk(PURPLE, 0), mk(ORANGE, 1)];
    const retarget = (f: Flyer, now: number) => {
      const chase = mx >= 0 && now - mouseAt < 2500 && Math.random() < 0.4;
      if (chase) { f.tx = mx + (Math.random() - 0.5) * 160; f.ty = my + (Math.random() - 0.5) * 160; }
      else { f.tx = w * (-0.05 + Math.random() * 1.1); f.ty = h * (0.04 + Math.random() * 0.92); }
      f.until = now + 2200 + Math.random() * 2600;
    };
    const shape = (s: number) => { ctx.beginPath(); ctx.moveTo(17 * s, 0); ctx.lineTo(-13 * s, -11 * s); ctx.lineTo(-6 * s, 0); ctx.lineTo(-13 * s, 11 * s); ctx.closePath(); };
    const frame = (_time: number, delta: number) => {
      if (document.hidden) return;
      const now = performance.now();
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
        ctx.save(); ctx.translate(f.x + 9 * s, f.y + 13 * s); ctx.rotate(a); ctx.fillStyle = "rgba(70,70,70,.42)"; shape(s * 0.92); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(a); ctx.fillStyle = f.color; shape(s); ctx.fill(); ctx.restore();
      }
    };
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; mouseAt = performance.now(); };
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove, { passive: true });
    gsap.ticker.add(frame);
    return () => { gsap.ticker.remove(frame); window.removeEventListener("resize", size); window.removeEventListener("pointermove", onMove); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}

/** The soft grey light that drifts behind the light part of the page, with a fine dot grain on top. */
export function Backdrop() {
  const blob = (anim: string, pos: string, a: number) => (
    <span className={`absolute aspect-square w-[78vmax] rounded-full ${pos}`} style={{ background: `radial-gradient(closest-side, color-mix(in srgb, var(--nc-blob) ${a * 100}%, transparent), transparent)`, animation: anim, willChange: "transform" }} />
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <div className="sticky top-0 h-[100lvh] w-full overflow-hidden">
        {blob("ncBlobA 19s ease-in-out infinite alternate", "left-[-18%] top-[-30%]", 0.2)}
        {blob("ncBlobB 24s ease-in-out infinite alternate", "right-[-24%] top-[10%]", 0.17)}
        {blob("ncBlobC 28s ease-in-out infinite alternate", "left-[20%] bottom-[-50%]", 0.15)}
        <div className="nc-grain absolute inset-0" />
      </div>
    </div>
  );
}
