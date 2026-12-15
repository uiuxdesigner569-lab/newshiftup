import { useRef } from "react";
import { INK, ORANGE, PURPLE, YELLOW, gsap, prefersReduced, useGSAP } from "@/sections/home-new/shared";
import { Frame, TALL } from "./Frames";

/**
 * PREVIEW: four other ways to show the things we build around the Services hero, in the same four places
 * as the drawn mockups (website, LMS, mobile app, ERP):
 *   b Code       each one as the code behind it, in a small editor or terminal window
 *   c Stickers   each one as a die-cut word sticker in its own shape
 *   d Blueprints each one as an empty frame on the canvas: outline, handles, name and size
 *   e Tickets    each one as a ticket on the team's board: id, title, who is on it, where it stands
 */

export const FRAME_LOOKS = ["a", "b", "c", "d", "e"] as const;
export type FrameLook = (typeof FRAME_LOOKS)[number];
export const readFrames = (): FrameLook => {
  const v = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.frames;
  return v && (FRAME_LOOKS as readonly string[]).includes(v) ? (v as FrameLook) : "a";
};

const GREEN = "#2fbf71";
const LILAC = "#b79cf2";
const WIDE = "hidden min-[1180px]:block";
// The same four places as the mockups.
const AT = { web: `start-[2.2vw] top-[36%] ${WIDE}`, lms: `end-[2.2vw] top-[18%] ${WIDE}`, app: `start-[6vw] bottom-[6%] hidden ${TALL}`, erp: `end-[3.5vw] bottom-[10%] hidden ${TALL}` };
const NAMES = {
  en: { web: "Website", app: "Mobile app", lms: "LMS", erp: "ERP" },
  ar: { web: "موقع إلكتروني", app: "تطبيق موبايل", lms: "منصة LMS", erp: "نظام ERP" },
};
type Names = (typeof NAMES)["en"];
const NUM = '"Inter Tight",sans-serif';

/* ───────── b · Code ───────── */
const K = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ color: c }}>{children}</span>;
const Caret = () => <span data-caret="" className="ms-[0.2em] inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em]" style={{ background: ORANGE }} />;
function Win({ file, children }: { file: string; children: React.ReactNode }) {
  return (
    <div dir="ltr" className="nc-keep nc-mono overflow-hidden rounded-[12px] border border-white/15 bg-[#101014] text-start text-[clamp(8.5px,0.7vw,11px)] text-white shadow-[0_34px_50px_-30px_rgba(0,0,0,.6)]" style={{ lineHeight: 1.7 }}>
      <div className="flex items-center gap-1 border-b border-white/10 px-2.5 py-1.5">
        {[ORANGE, YELLOW, GREEN].map((c) => <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />)}
        <span className="ms-1.5 rounded-[4px] bg-white/10 px-1.5 text-[0.9em] text-white/70">{file}</span>
      </div>
      <div className="whitespace-pre px-2.5 py-2">{children}</div>
    </div>
  );
}
function Code({ l }: { l: Names }) {
  const w = "clamp(160px,13.6vw,236px)";
  return (
    <>
      <Frame name={l.web} tone={ORANGE} at={AT.web} width={w} tilt={-6} depth={22}>
        <Win file="site.tsx">
          <K c="rgba(255,255,255,.45)">{"<"}</K><K c={LILAC}>Hero</K><K c="rgba(255,255,255,.45)">{">"}</K>{"\n"}
          {"  <"}<K c={ORANGE}>h1</K>{">"}Launch{"</"}<K c={ORANGE}>h1</K>{">\n"}
          {"  <"}<K c={LILAC}>Button</K> <K c={YELLOW}>go</K>{" />\n"}
          <K c="rgba(255,255,255,.45)">{"</"}</K><K c={LILAC}>Hero</K><K c="rgba(255,255,255,.45)">{">"}</K><Caret />
        </Win>
      </Frame>
      <Frame name={l.lms} tone={PURPLE} at={AT.lms} width={w} tilt={5} depth={-18}>
        <Win file="lesson.json">
          {"{\n"}
          {"  "}<K c={LILAC}>"course"</K>: <K c={YELLOW}>"Math 101"</K>,{"\n"}
          {"  "}<K c={LILAC}>"lesson"</K>: <K c={ORANGE}>4</K>,{"\n"}
          {"  "}<K c={LILAC}>"progress"</K>: <K c={ORANGE}>0.72</K>{"\n"}
          {"}"}<Caret />
        </Win>
      </Frame>
      <Frame name={l.app} tone={YELLOW} at={AT.app} width="clamp(132px,10.6vw,184px)" tilt={7} depth={-26}>
        <Win file="zsh">
          <K c={GREEN}>$</K> flutter run{"\n"}
          <K c={GREEN}>done</K> iOS{"\n"}
          <K c={GREEN}>done</K> Android{"\n"}
          <K c={GREEN}>$</K><Caret />
        </Win>
      </Frame>
      <Frame name={l.erp} tone={GREEN} at={AT.erp} width={w} tilt={-4} depth={24}>
        <Win file="report.sql">
          <K c={LILAC}>SELECT</K> month,{"\n"}
          {"  "}<K c={YELLOW}>SUM</K>(sales){"\n"}
          <K c={LILAC}>FROM</K> orders{"\n"}
          <K c={LILAC}>GROUP BY</K> month;<Caret />
        </Win>
      </Frame>
    </>
  );
}

/* ───────── c · Stickers ───────── */
const ring = (n: number, r: (k: number) => number) => `${Array.from({ length: n }, (_, k) => { const a = (-90 + (k * 360) / n) * (Math.PI / 180); return `${k ? "L" : "M"}${(100 + r(k) * Math.cos(a)).toFixed(1)} ${(100 + r(k) * Math.sin(a)).toFixed(1)}`; }).join("")}Z`;
const SCALLOP = ring(240, (k) => 86 + 7 * Math.cos((12 * k * 2 * Math.PI) / 240));
const BURST = ring(28, (k) => (k % 2 ? 76 : 94));
const shadow = { filter: "drop-shadow(0 16px 14px rgba(0,0,0,.3))" };
function Cut({ d, fill, ink, children }: { d: string; fill: string; ink: string; children: React.ReactNode }) {
  return (
    <div className="relative aspect-square" style={shadow}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible"><path d={d} fill={fill} stroke="#fff" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke" /></svg>
      <span className="absolute inset-0 flex items-center justify-center font-semibold [container-type:inline-size]" style={{ color: ink }}>{children}</span>
    </div>
  );
}
function Stickers({ ar }: { ar: boolean }) {
  const word = (text: string, size: string) => <span style={{ fontFamily: ar && /[؀-ۿ]/.test(text) ? undefined : NUM, letterSpacing: ar ? 0 : "-0.05em", fontSize: size, lineHeight: 1 }}>{text}</span>;
  return (
    <>
      <Frame at={AT.web} width="clamp(150px,13vw,224px)" tilt={-9} depth={22}>
        <div className="nc-keep" style={shadow}>
          <div className="flex items-center justify-center rounded-full border-[5px] border-white py-[0.16em] font-semibold [container-type:inline-size]" style={{ background: ORANGE, color: INK, fontSize: "clamp(34px,3.6vw,62px)" }}>{word(ar ? "موقع" : "WEB", "1em")}</div>
        </div>
      </Frame>
      <Frame at={AT.lms} width="clamp(128px,11vw,190px)" tilt={8} depth={-18}>
        <div data-turn="" className="nc-keep"><Cut d={SCALLOP} fill={PURPLE} ink="#fff">{word("LMS", "30cqw")}</Cut></div>
      </Frame>
      <Frame at={AT.app} width="clamp(104px,8.6vw,150px)" tilt={10} depth={-26}>
        <div className="nc-keep" style={shadow}>
          <div className="flex aspect-square items-center justify-center rounded-[30%] border-[5px] border-white font-semibold [container-type:inline-size]" style={{ background: YELLOW, color: INK }}>{word(ar ? "تطبيق" : "APP", ar ? "27cqw" : "36cqw")}</div>
        </div>
      </Frame>
      <Frame at={AT.erp} width="clamp(132px,11.4vw,198px)" tilt={-7} depth={24}>
        <div data-turn="" className="nc-keep"><Cut d={BURST} fill="#0a0a0a" ink="#fff">{word("ERP", "30cqw")}</Cut></div>
      </Frame>
    </>
  );
}

/* ───────── d · Blueprints ───────── */
const HANDLES = ["-left-[4px] -top-[4px]", "-right-[4px] -top-[4px]", "-bottom-[4px] -left-[4px]", "-bottom-[4px] -right-[4px]"];
const hair = "border border-black/25";
const Cross = ({ className = "" }: { className?: string }) => (
  <span className={`relative block ${hair} ${className}`}>
    <svg aria-hidden="true" viewBox="0 0 10 10" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-black/25"><path d="M0 0 10 10M10 0 0 10" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" /></svg>
  </span>
);
const Rule = ({ w }: { w: string }) => <span className={`block h-[3px] rounded-full bg-black/25 ${w}`} />;
function Blueprint({ name, size, tone, ink, ratio, children }: { name: string; size: string; tone: string; ink: string; ratio: string; children: React.ReactNode }) {
  return (
    <div className="relative pb-7 pt-6">
      <span className="nc-keep nc-mono absolute start-0 top-0 whitespace-nowrap rounded-[4px] px-1.5 py-[3px] text-[9px] font-medium" style={{ background: tone, color: ink, lineHeight: 1.2 }}>{name}</span>
      <div className="relative border-[1.5px] p-[7%]" style={{ borderColor: tone, aspectRatio: ratio, background: `color-mix(in srgb, ${tone} 8%, transparent)` }}>
        {HANDLES.map((at) => <span key={at} className={`absolute h-[7px] w-[7px] border-[1.5px] bg-white ${at}`} style={{ borderColor: tone }} />)}
        <div className="flex h-full flex-col gap-[6%]">{children}</div>
      </div>
      <span dir="ltr" className="nc-keep nc-mono absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[4px] px-1.5 py-[3px] text-[9px] font-medium" style={{ background: tone, color: ink, lineHeight: 1.2 }}>{size}</span>
    </div>
  );
}
function Blueprints({ l }: { l: Names }) {
  return (
    <>
      <Frame at={AT.web} width="clamp(150px,13.2vw,232px)" tilt={-5} depth={22}>
        <Blueprint name={l.web} size="1440 × 900" tone={ORANGE} ink={INK} ratio="16 / 10">
          <div className="flex items-center justify-between"><Rule w="w-1/5" /><Rule w="w-2/5" /></div>
          <div className="grid flex-1 grid-cols-[1fr_0.9fr] gap-[6%]"><div className="flex flex-col justify-center gap-1.5"><Rule w="w-full" /><Rule w="w-3/4" /><span className={`mt-1 block h-2.5 w-9 rounded-full ${hair}`} /></div><Cross /></div>
        </Blueprint>
      </Frame>
      <Frame at={AT.lms} width="clamp(150px,13.2vw,232px)" tilt={5} depth={-18}>
        <Blueprint name={l.lms} size="1024 × 768" tone={PURPLE} ink="#fff" ratio="4 / 3">
          <Cross className="flex-[1.4]" />
          <div className="flex flex-1 flex-col justify-center gap-1.5"><Rule w="w-3/4" /><Rule w="w-1/2" /><Rule w="w-2/3" /></div>
        </Blueprint>
      </Frame>
      <Frame at={AT.app} width="clamp(96px,7.6vw,134px)" tilt={7} depth={-26}>
        <Blueprint name={l.app} size="390 × 844" tone={YELLOW} ink={INK} ratio="9 / 17">
          <div className="flex items-center gap-1.5"><span className={`h-3 w-3 shrink-0 rounded-full ${hair}`} /><Rule w="w-1/2" /></div>
          <Cross className="flex-[1.2]" />
          <div className="flex flex-1 flex-col justify-center gap-1.5"><Rule w="w-2/3" /><Rule w="w-1/2" /><Rule w="w-3/5" /></div>
          <span className={`block h-3 rounded-full ${hair}`} />
        </Blueprint>
      </Frame>
      <Frame at={AT.erp} width="clamp(168px,14vw,244px)" tilt={-4} depth={24}>
        <Blueprint name={l.erp} size="1920 × 1080" tone={GREEN} ink={INK} ratio="16 / 9">
          <div className="grid flex-1 grid-cols-[0.22fr_1fr] gap-[5%]">
            <span className={`block ${hair}`} />
            <div className="flex flex-col gap-[8%]"><div className="grid grid-cols-3 gap-[6%]">{[0, 1, 2].map((i) => <span key={i} className={`block h-4 ${hair}`} />)}</div><Cross className="flex-1" /></div>
          </div>
        </Blueprint>
      </Frame>
    </>
  );
}

/* ───────── e · Tickets ───────── */
const STATUS = {
  en: { review: "In review", shipped: "Shipped", doing: "In progress", testing: "Testing" },
  ar: { review: "قيد المراجعة", shipped: "تم الإطلاق", doing: "قيد التنفيذ", testing: "قيد الاختبار" },
};
function Ticket({ id, title, status, tone, ink, crew, done }: { id: string; title: string; status: string; tone: string; ink: string; crew: string[]; done: number }) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-black/10 bg-white text-start shadow-[0_34px_50px_-30px_rgba(0,0,0,.5)]">
      <span aria-hidden="true" className="block h-[5px]" style={{ background: tone }} />
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <span dir="ltr" className="nc-mono text-[9.5px] font-medium text-black/45">{id}</span>
          <span className="flex -space-x-1 rtl:space-x-reverse">{crew.map((c, i) => <span key={i} className="h-4 w-4 rounded-full border-2 border-white" style={{ background: c }} />)}</span>
        </div>
        <p className="mt-2 text-[clamp(14px,1.2vw,19px)] font-medium text-black" style={{ lineHeight: 1.15 }}>{title}</p>
        <span className="mt-3 block h-[4px] overflow-hidden rounded-full bg-black/10"><span data-fill="" className="block h-full origin-left rounded-full rtl:origin-right" style={{ width: `${done}%`, background: tone }} /></span>
        <span className="nc-keep nc-mono mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] font-medium uppercase" style={{ background: tone, color: ink, lineHeight: 1.2 }}>{status}</span>
      </div>
    </div>
  );
}
function Tickets({ l, ar }: { l: Names; ar: boolean }) {
  const s = STATUS[ar ? "ar" : "en"];
  const w = "clamp(150px,12.6vw,222px)";
  return (
    <>
      <Frame at={AT.web} width={w} tilt={-6} depth={22}><Ticket id="WEB-128" title={l.web} status={s.review} tone={ORANGE} ink={INK} crew={[ORANGE, PURPLE]} done={82} /></Frame>
      <Frame at={AT.lms} width={w} tilt={5} depth={-18}><Ticket id="LMS-064" title={l.lms} status={s.shipped} tone={PURPLE} ink="#fff" crew={[PURPLE, YELLOW, "#0a0a0a"]} done={100} /></Frame>
      <Frame at={AT.app} width={w} tilt={7} depth={-26}><Ticket id="APP-042" title={l.app} status={s.doing} tone={YELLOW} ink={INK} crew={[YELLOW, ORANGE]} done={56} /></Frame>
      <Frame at={AT.erp} width={w} tilt={-4} depth={24}><Ticket id="ERP-207" title={l.erp} status={s.testing} tone={GREEN} ink={INK} crew={["#0a0a0a", PURPLE]} done={70} /></Frame>
    </>
  );
}

export function ServiceFrameLooks({ lang, look }: { lang: string; look: Exclude<FrameLook, "a"> }) {
  const ar = lang === "ar";
  const l = NAMES[ar ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    // What keeps each look alive: carets blink, the round stickers turn slowly, the tickets' bars fill once.
    gsap.to("[data-caret]", { autoAlpha: 0, duration: 0.55, ease: "steps(1)", repeat: -1, yoyo: true, stagger: 0.2 });
    gsap.utils.toArray<HTMLElement>("[data-turn] svg", root.current).forEach((el, i) => gsap.to(el, { rotation: i % 2 ? -360 : 360, transformOrigin: "50% 50%", duration: 40, ease: "none", repeat: -1 }));
    gsap.fromTo("[data-fill]", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.out", stagger: 0.12, delay: 1.6 });
  }, { scope: root, dependencies: [look, lang] });
  return (
    <div ref={root} className="contents">
      {look === "b" ? <Code l={l} /> : look === "c" ? <Stickers ar={ar} /> : look === "d" ? <Blueprints l={l} /> : <Tickets l={l} ar={ar} />}
    </div>
  );
}
