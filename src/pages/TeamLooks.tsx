import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { BigTitle, Crumbs, Pile, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, YELLOW, ScrollTrigger, gsap, pad2, prefersReduced, to, useEntrance, useGSAP, useReveal } from "@/sections/home-new/shared";
import { PEOPLE, photoUrl, type Group, type L, type Person } from "@/sections/team/people";

/**
 * REVIEW ONLY. Five other ways to draw the Team page, opened with `/team?look=1..5`; `/team` itself is unchanged.
 *   1 Faces    a grid of portraits standing out of colour blocks, filtered by kind of work
 *   2 Reel     one long strip of tall cards that the scroll pulls sideways
 *   3 Floors   one coloured floor per kind of work, sliding over each other
 *   4 Ring     everyone on a turning ring; the person facing you is named
 *   5 Lineup   the team as a football side: who keeps goal, who defends, who attacks
 * When one is chosen it replaces `TeamNew.tsx`; delete this file and the `look` switch in `routes/team.tsx`.
 */

const NAMES: L[] = [
  { en: "Faces", ar: "وجوه" },
  { en: "Reel", ar: "شريط" },
  { en: "Floors", ar: "أقسام" },
  { en: "Ring", ar: "حلقة" },
  { en: "Lineup", ar: "تشكيلة" },
];

// Fixed colours, so a block looks the same in the light and the dark theme.
const TONE: Record<Group, { name: L; bg: string; on: string; blurb: L }> = {
  lead: { name: { en: "Management", ar: "الإدارة" }, bg: ORANGE, on: "#0a0a0a", blurb: { en: "Set the direction and stay beside you from the first call to the last release.", ar: "يحددون الاتجاه ويبقون بجانبك من أول مكالمة حتى آخر إصدار." } },
  design: { name: { en: "Design", ar: "التصميم" }, bg: YELLOW, on: "#0a0a0a", blurb: { en: "Turn what you need into screens people understand at first glance.", ar: "يحوّلون احتياجك إلى واجهات تُفهم من أول نظرة." } },
  dev: { name: { en: "Development", ar: "التطوير" }, bg: PURPLE, on: "#ffffff", blurb: { en: "Build it for web and mobile, ship it, and keep it running.", ar: "يبنون المنتج للويب والموبايل، يطلقونه، ويحافظون على عمله." } },
  quality: { name: { en: "Quality", ar: "الجودة" }, bg: "#141414", on: "#ffffff", blurb: { en: "Tries to break it before your users can.", ar: "يحاول كسره قبل أن يفعل مستخدموك." } },
};
const ORDER: Group[] = ["lead", "design", "dev", "quality"];

const WORDS = {
  en: {
    crumb: "Team", title: "The team", lede: "Thirteen people, one team. Meet who you will be working with.",
    all: "Everyone", filter: "Show", of: "of", live: "Live page", looks: "Looks to choose from",
    eleven: "Our starting eleven", staff: "On the touchline",
    lines: ["Goal · Quality", "Defence · Full stack", "Midfield · Design and AI", "Attack · Frontend and mobile"],
    staffRoles: ["Club president", "Head coach"],
  },
  ar: {
    crumb: "الفريق", title: "الفريق", lede: "ثلاثة عشر شخصًا، فريق واحد. تعرّف على من سيعمل معك.",
    all: "الكل", filter: "اعرض", of: "من", live: "الصفحة الحالية", looks: "أشكال للاختيار",
    eleven: "تشكيلتنا الأساسية", staff: "على الخط",
    lines: ["المرمى · الجودة", "الدفاع · Full Stack", "الوسط · التصميم والذكاء الاصطناعي", "الهجوم · الواجهات والموبايل"],
    staffRoles: ["رئيس النادي", "المدير الفني"],
  },
};

function useWords() {
  const { lang, isRTL } = useI18n();
  const ar = lang === "ar";
  return { w: WORDS[ar ? "ar" : "en"], say: (l: L) => l[ar ? "ar" : "en"], isRTL };
}

const LOOKS_CSS = `
.nc ::selection{background:${PURPLE};color:#fff}
.nc .tl-ring{--w:clamp(175px,20vw + 100px,340px);--r:calc(var(--w) * 2.2)}
@media (max-width:767px){.nc .tl-face{background:var(--ring)}}
.nc .tl-player{position:absolute;inset-inline-start:var(--y);bottom:var(--x);translate:-50% 50%}
[dir="rtl"] .nc .tl-player,.nc [dir="rtl"] .tl-player{translate:50% 50%}
@media (min-width:768px){
.nc .tl-player{inset-inline-start:var(--x);top:var(--y);bottom:auto;translate:-50% -50%}
[dir="rtl"] .nc .tl-player,.nc [dir="rtl"] .tl-player{translate:50% -50%}
}
`;

/**
 * A cut-out portrait on a block of its group's colour. With `poke` (square tiles only) the block starts lower than
 * the picture, so the head stands out above it. Decorative: the name is always written beside it.
 */
function Tile({ person, poke = false, className = "", imgClass = "" }: { person: Person; poke?: boolean; className?: string; imgClass?: string }) {
  const tone = TONE[person.group];
  return (
    <span aria-hidden="true" className={`nc-keep relative block ${className}`}>
      <span className="absolute inset-x-0 bottom-0 rounded-[22px] md:rounded-[28px]" style={{ top: poke ? "17%" : 0, background: tone.bg }} />
      <span className="absolute inset-0 overflow-hidden rounded-b-[22px] md:rounded-b-[28px]">
        <img src={photoUrl(person)} alt="" loading="lazy" decoding="async" draggable={false} className={`absolute inset-0 h-full w-full ${poke ? "object-cover object-top" : "object-contain object-bottom"} ${imgClass}`} />
      </span>
    </span>
  );
}

/**
 * For the two looks that hold still while you scroll (Reel and Ring): the arrow keys move one person at a time.
 * They only act while the look is pinned, and past the last person the page scrolls on as usual.
 */
function useArrowSteps(room: RefObject<HTMLElement | null>, n: number, isRTL: boolean) {
  const aim = useRef({ at: -1, time: 0 });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = room.current;
      const along = e.key === "ArrowRight" || e.key === "ArrowLeft";
      if (!el || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !(along || e.key === "ArrowDown" || e.key === "ArrowUp")) return;
      const top = el.getBoundingClientRect().top + window.scrollY, span = el.offsetHeight - window.innerHeight, y = window.scrollY;
      if (span <= 0 || y < top - 4 || y > top + span + 4) return;
      const forward = along ? (e.key === "ArrowRight") !== isRTL : e.key === "ArrowDown";
      const from = performance.now() - aim.current.time < 900 && aim.current.at >= 0 ? aim.current.at : Math.round(((y - top) / span) * (n - 1));
      const next = from + (forward ? 1 : -1);
      if (next < 0 || next > n - 1) { aim.current.at = -1; if (along) e.preventDefault(); return; }
      e.preventDefault();
      aim.current = { at: next, time: performance.now() };
      window.scrollTo({ top: top + (next / (n - 1)) * span, behavior: prefersReduced() ? "auto" : "smooth" });
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [room, n, isRTL]);
}

/* ───────────────────────── 1 Faces ───────────────────────── */

function Faces() {
  const { w, say } = useWords();
  const [only, setOnly] = useState<Group | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const chip = (on: boolean) => `nc-mono flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase transition-colors duration-200 ${on ? "border-black bg-black text-white" : "border-black/20 text-black/70 hover:border-black hover:text-black"}`;
  return (
    <section ref={root} className="relative z-10 px-5 pb-28 pt-10 md:px-12 md:pb-40 md:pt-14">
      <div className="mx-auto max-w-[1500px]">
        <div role="group" aria-label={w.filter} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={only === null} onClick={() => setOnly(null)} className={chip(only === null)}>{w.all}<span dir="ltr" className="opacity-60">{pad2(PEOPLE.length)}</span></button>
          {ORDER.map((g) => (
            <button key={g} type="button" aria-pressed={only === g} onClick={() => setOnly(only === g ? null : g)} className={chip(only === g)}>
              <span aria-hidden="true" className="nc-keep h-2.5 w-2.5 rounded-full" style={{ background: TONE[g].bg, boxShadow: "0 0 0 1.5px #fff" }} />
              {say(TONE[g].name)}
              <span dir="ltr" className="opacity-60">{pad2(PEOPLE.filter((p) => p.group === g).length)}</span>
            </button>
          ))}
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-14 md:grid-cols-4 md:gap-x-7 md:gap-y-14">
          {PEOPLE.map((p, i) => {
            const big = i === 0;
            return (
              <li key={p.id} data-reveal="" className={`group transition-[opacity,filter] duration-500 ${big ? "col-span-2 md:row-span-2" : ""} ${only && only !== p.group ? "opacity-20! grayscale" : ""}`}>
                <Tile person={p} poke className="aspect-square w-full" imgClass="origin-bottom transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transition-none" />
                <h2 className={`nc-tight mt-3.5 font-medium leading-tight ${big ? "text-[1.9rem] md:text-[3.4rem]" : "text-[1.1rem] md:text-[1.45rem]"}`}>{say(p.name)}</h2>
                <p className="nc-mono mt-1 text-[10px] uppercase text-black/60 md:text-[11px]">{say(p.role)}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 2 Reel ───────────────────────── */

function Reel() {
  const { w, say, isRTL } = useWords();
  const room = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const n = PEOPLE.length;
  useArrowSteps(room, n, isRTL);

  // The page scrolls down; the strip answers by sliding sideways, one screen of scrolling for every two people or so.
  useGSAP(() => {
    const el = track.current, box = room.current;
    if (!el || !box) return;
    const far = () => Math.max(0, el.scrollWidth - (el.parentElement?.clientWidth ?? 0));
    gsap.to(el, {
      x: () => (isRTL ? far() : -far()), ease: "none",
      scrollTrigger: {
        trigger: box, start: "top top", end: "bottom bottom", scrub: prefersReduced() ? true : 0.5, invalidateOnRefresh: true,
        onUpdate: (s) => { setAt(Math.round(s.progress * (n - 1))); if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`; },
      },
    });
  }, { dependencies: [isRTL], revertOnUpdate: true });

  return (
    <section ref={room} className="relative z-10" style={{ height: `${n * 42}svh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-[68px] pt-[70px] md:pb-[70px] md:pt-[80px]">
        <ul ref={track} className="flex w-max flex-1 items-center gap-4 px-5 md:gap-6 md:px-12">
          {PEOPLE.map((p, i) => (
            <li key={p.id} className="w-[min(72vw,46svh)] shrink-0">
              <div className="relative">
                <Tile person={p} className="aspect-[3/4] w-full" />
                <span dir="ltr" className="nc-mono absolute start-4 top-4 text-[12px] font-medium md:start-5 md:top-5" style={{ color: TONE[p.group].on }}>{pad2(i + 1)}</span>
                <span className="nc-mono absolute end-4 top-4 rounded-full px-2.5 py-1.5 text-[10px] font-medium uppercase leading-none md:end-5 md:top-5" style={{ color: TONE[p.group].on, boxShadow: `inset 0 0 0 1.5px ${TONE[p.group].on}` }}>{say(TONE[p.group].name)}</span>
              </div>
              <h2 className="nc-tight mt-3 truncate text-[clamp(1.5rem,3.4svh,2.4rem)] font-medium leading-[1.15]">{say(p.name)}</h2>
              <p className="nc-mono truncate text-[10px] uppercase text-black/60 md:text-[11px]">{say(p.role)}</p>
            </li>
          ))}
        </ul>
        <div className="mx-5 mt-5 flex items-center gap-4 md:mx-12">
          <p dir="ltr" aria-live="polite" className="nc-mono text-[11px] font-medium tabular-nums">{pad2(at + 1)} <span className="text-black/45">/ {pad2(n)}</span></p>
          <span aria-hidden="true" className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-black/12">
            <span ref={bar} className="absolute inset-0 origin-left rounded-full bg-black rtl:origin-right" style={{ transform: "scaleX(0)" }} />
          </span>
          <p className="nc-mono text-[11px] font-medium uppercase text-black/60 max-md:hidden">{w.title}</p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 3 Floors ───────────────────────── */

function Floors() {
  const { say } = useWords();
  return (
    <section className="relative z-10 px-2.5 pb-28 pt-10 md:px-3 md:pb-40 md:pt-14">
      <Pile top={84}>
        {ORDER.map((g) => {
          const tone = TONE[g];
          const crew = PEOPLE.filter((p) => p.group === g);
          const few = crew.length <= 4;
          return (
            <article key={g} className="nc-keep relative flex min-h-[58svh] flex-col overflow-hidden md:min-h-[min(74svh,680px)] rounded-[26px] px-5 pt-7 max-md:pb-7 md:rounded-[36px] md:px-11 md:pt-11" style={{ background: tone.bg, color: tone.on }}>
              <header className="flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
                <h2 className="nc-tight text-[clamp(2.7rem,8.6vw,8rem)] font-medium uppercase leading-[0.9]">
                  {say(tone.name)}
                  <sup dir="ltr" className="nc-mono ms-[0.5em] inline-block -translate-y-[1.6em] rounded-full px-[0.8em] py-[0.55em] align-top text-[0.13em] font-medium leading-none" style={{ boxShadow: `inset 0 0 0 1.5px ${tone.on}`, letterSpacing: ".04em" }}>{pad2(crew.length)}</sup>
                </h2>
                <p className="max-w-[21rem] text-[15px] leading-snug md:pt-3 md:text-[17px]">{say(tone.blurb)}</p>
              </header>
              {/* On wide screens everyone stands on the floor's bottom edge. On phones there is no room for that, so each face sits in a ring. */}
              <ul className={`grid items-start gap-x-3 gap-y-5 pt-8 md:mt-auto md:flex md:items-end md:justify-center md:gap-0 ${few ? "grid-cols-2" : "grid-cols-4"}`}>
                {crew.map((p) => (
                  <li key={p.id} className={`flex min-w-0 flex-col items-center text-center max-md:flex-col-reverse ${few ? "md:w-[30%]" : "md:-mx-[2.3%] md:w-[17%]"}`}>
                    <p className="max-md:mt-2 md:mb-1">
                      <span className={`block font-semibold leading-tight ${few ? "text-[15px] md:text-[19px]" : "text-[11px] md:text-[14px]"}`}>{say(p.name)}</span>
                      <span className={`nc-mono mt-0.5 block uppercase leading-tight opacity-80 ${few ? "text-[9.5px] md:text-[10.5px]" : "text-[8px] md:text-[9.5px]"}`}>{say(p.role)}</span>
                    </p>
                    <span className={`tl-face block aspect-square w-full overflow-hidden max-md:rounded-full ${few ? "max-md:w-[70%]" : ""}`} style={{ "--ring": `color-mix(in srgb, ${tone.on} 14%, transparent)` } as CSSProperties}>
                      <img src={photoUrl(p)} alt="" loading="lazy" decoding="async" draggable={false} className="block h-full w-full object-cover object-top" />
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </Pile>
    </section>
  );
}

/* ───────────────────────── 4 Ring ───────────────────────── */

function Ring() {
  const { say, isRTL } = useWords();
  const room = useRef<HTMLElement>(null);
  const ring = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const n = PEOPLE.length, step = 360 / n;
  const here = PEOPLE[at];
  useArrowSteps(room, n, isRTL);

  // Scrolling turns the ring one place per person; whoever faces the front is the one named underneath.
  useGSAP(() => {
    if (!ring.current || !room.current) return;
    gsap.to(ring.current, {
      rotationY: -(n - 1) * step, ease: "none",
      scrollTrigger: { trigger: room.current, start: "top top", end: "bottom bottom", scrub: prefersReduced() ? true : 0.7, onUpdate: (s) => setAt(Math.round(s.progress * (n - 1))) },
    });
  });

  return (
    <section ref={room} className="relative z-10" style={{ height: `${n * 36}svh` }}>
      <div className="tl-ring sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden pt-[70px]">
        <div style={{ perspective: "1500px" }}>
          <div style={{ transformStyle: "preserve-3d", transform: "translateZ(calc(var(--r) * -1)) rotateX(-5deg)" }}>
            <ul ref={ring} className="relative" style={{ width: "var(--w)", aspectRatio: "3 / 4", transformStyle: "preserve-3d" }}>
              {PEOPLE.map((p, i) => {
                const away = Math.min(Math.abs(i - at), n - Math.abs(i - at));
                return (
                  <li key={p.id} aria-hidden={i !== at} className="absolute inset-0 transition-opacity duration-500" style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r))`, backfaceVisibility: "hidden", opacity: away === 0 ? 1 : away === 1 ? 0.8 : 0.45 }}>
                    <Tile person={p} className="h-full w-full" />
                    <span dir="ltr" className="nc-mono absolute start-3 top-3 text-[11px] font-medium" style={{ color: TONE[p.group].on }}>{pad2(i + 1)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div aria-live="polite" className="mt-12 px-5 text-center md:mt-16">
          <h2 key={here.id} className="tl-name nc-tight text-[clamp(2.2rem,6.4vw,5.4rem)] font-medium leading-[1.05]">{say(here.name)}</h2>
          <p className="nc-mono mt-2 flex items-center justify-center gap-2.5 text-[11px] font-medium uppercase md:text-[12px]">
            <span aria-hidden="true" className="nc-keep h-2.5 w-2.5 rounded-full" style={{ background: TONE[here.group].bg }} />
            {say(here.role)}
            <span dir="ltr" className="text-black/45">{pad2(at + 1)} / {pad2(n)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 5 Lineup ───────────────────────── */

// Where each player stands: `x` along the pitch from our goal to theirs, `y` across it, both in percent.
const SPOTS: Record<string, { x: number; y: number; line: number }> = {
  "mohamed-emad": { x: 8, y: 50, line: 0 },
  "eslam-amr": { x: 31, y: 18, line: 1 },
  "ahmed-mohamed": { x: 25, y: 37, line: 1 },
  "abdallah-momen": { x: 25, y: 63, line: 1 },
  "abdallah-taha": { x: 31, y: 84, line: 1 },
  "ali-adel": { x: 54, y: 24, line: 2 },
  "beshoy-qulta": { x: 48, y: 50, line: 2 },
  "mohamed-magdy": { x: 54, y: 78, line: 2 },
  "estabraq-soliman": { x: 77, y: 22, line: 3 },
  "karim-mohamed": { x: 83, y: 50, line: 3 },
  "ahmed-el-banna": { x: 77, y: 80, line: 3 },
};
const STAFF = ["qusai-gamal", "mariam-tourky"];
const CHALK = "pointer-events-none absolute border-white/40";

function Lineup() {
  const { w, say } = useWords();
  const root = useRef<HTMLDivElement>(null);
  const squad = PEOPLE.filter((p) => SPOTS[p.id]);
  const staff = STAFF.map((id) => PEOPLE.find((p) => p.id === id)).filter((p): p is Person => !!p);

  // The side runs out line by line, from the keeper forward, the first time the pitch comes into view.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const players = gsap.utils.toArray<HTMLElement>("[data-player]", el);
    gsap.set(players, { scale: 0, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: el, start: "top 70%", once: true,
      onEnter: () => gsap.to(players, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(1.9)", stagger: (i) => Number(players[i].dataset.player) * 0.28 + (i % 4) * 0.06 }),
    });
  }, { scope: root });

  return (
    <section className="relative z-10 px-5 pb-28 pt-10 md:px-12 md:pb-40 md:pt-14">
      <div ref={root} className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="nc-tight text-[clamp(2rem,5vw,4.2rem)] font-medium leading-[1.05]">{w.eleven}</h2>
          <p dir="ltr" className="nc-mono pb-2 text-[13px] font-medium md:text-[15px]">4 – 3 – 3</p>
        </div>
        <div className="nc-keep relative mt-6 aspect-[10/15] overflow-hidden rounded-[26px] text-white md:mt-8 md:aspect-[16/9] md:rounded-[36px]" style={{ background: PURPLE }}>
          {/* The chalk: touchlines, halfway line, centre circle and the two boxes. Lying down on wide screens, standing up on phones. */}
          <span aria-hidden="true" className={`${CHALK} inset-3 rounded-[16px] border-2 md:inset-5 md:rounded-[20px]`} />
          <span aria-hidden="true" className={`${CHALK} inset-x-3 top-1/2 border-t-2 md:inset-x-auto md:inset-y-5 md:left-1/2 md:border-s-2 md:border-t-0`} />
          <span aria-hidden="true" className={`${CHALK} left-1/2 top-1/2 aspect-square w-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 md:h-[28%] md:w-auto`} />
          <span aria-hidden="true" className={`${CHALK} inset-x-[24%] bottom-3 h-[11%] border-2 border-b-0 md:inset-x-auto md:inset-y-[26%] md:start-5 md:h-auto md:w-[11%] md:border-b-2 md:border-s-0`} />
          <span aria-hidden="true" className={`${CHALK} inset-x-[24%] top-3 h-[11%] border-2 border-t-0 md:inset-x-auto md:inset-y-[26%] md:end-5 md:h-auto md:w-[11%] md:border-e-0 md:border-t-2`} />
          {w.lines.map((line, i) => (
            <p key={line} className="nc-mono absolute top-9 w-max -translate-x-1/2 text-center text-[10px] font-medium uppercase text-white/75 max-md:hidden rtl:translate-x-1/2" style={{ insetInlineStart: `${[8, 28, 52, 79][i]}%` }}>{line}</p>
          ))}
          <ul>
            {squad.map((p) => {
              const spot = SPOTS[p.id];
              return (
                <li key={p.id} data-player={spot.line} className="tl-player group flex w-[clamp(52px,6.4vw,96px)] flex-col items-center" style={{ "--x": `${spot.x}%`, "--y": `${spot.y}%` } as CSSProperties}>
                  <span className="block aspect-square w-full overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" style={{ background: "#efefed", boxShadow: `0 0 0 3px #fff, 0 10px 18px -6px rgba(0,0,0,.45)` }}>
                    <img src={photoUrl(p)} alt="" loading="lazy" decoding="async" draggable={false} className="block h-full w-full object-cover object-top" />
                  </span>
                  <p className="mt-1.5 w-max max-w-[30vw] rounded-full bg-white px-2 py-[3px] text-center text-[9.5px] font-semibold leading-tight text-black md:mt-2.5 md:max-w-none md:px-3 md:py-1 md:text-[13px]">{say(p.name)}</p>
                  <p className="nc-mono mt-1 w-max text-center text-[9.5px] font-medium uppercase leading-tight text-white/85 max-md:hidden">{say(p.role)}</p>
                </li>
              );
            })}
          </ul>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 md:hidden">
          {w.lines.map((line) => <li key={line} className="nc-mono text-[9.5px] font-medium uppercase text-black/60">{line}</li>)}
        </ul>
        {/* Not on the pitch, and never far from it. */}
        <h3 className="nc-mono mt-10 text-[11px] font-medium uppercase text-black/60 md:mt-14">{w.staff}</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 md:gap-6">
          {staff.map((p, i) => (
            <li key={p.id} className="flex items-center gap-4 rounded-[22px] border border-black/12 p-3 md:gap-6 md:rounded-[28px] md:p-4">
              <Tile person={p} className="aspect-square w-[84px] shrink-0 md:w-[120px]" />
              <div className="min-w-0">
                <p className="nc-mono text-[10px] font-medium uppercase text-black/60 md:text-[11px]">{w.staffRoles[i]}</p>
                <h3 className="nc-tight mt-1 text-[1.5rem] font-medium leading-tight md:text-[2.2rem]">{say(p.name)}</h3>
                <p className="nc-mono mt-1 text-[10px] uppercase text-black/60 md:text-[11px]">{say(p.role)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── The page ───────────────────────── */

const LOOKS = [Faces, Reel, Floors, Ring, Lineup];

/** Review only: flips between the looks, and back to the page that is live today. */
function Bar({ index }: { index: number }) {
  const { w, say } = useWords();
  return (
    <nav aria-label={w.looks} className="nc-keep fixed bottom-3 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full bg-black p-1.5 text-white shadow-[0_14px_30px_-10px_rgba(0,0,0,.55)]">
      {NAMES.map((name, i) => (
        <Link key={name.en} href={`${to("/team")}?look=${i + 1}`} aria-current={i === index ? "page" : undefined} className={`nc-mono flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] font-medium uppercase transition-colors duration-200 ${i === index ? "bg-white text-black" : "text-white/70 hover:text-white"}`}>
          <span dir="ltr">{i + 1}</span><span className="max-md:hidden">{say(name)}</span>
        </Link>
      ))}
      <Link href={to("/team")} className="nc-mono flex h-9 cursor-pointer items-center rounded-full px-3 text-[11px] font-medium uppercase text-white/70 transition-colors duration-200 hover:text-white" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,.3)" }}>{w.live}</Link>
    </nav>
  );
}

function Body({ index }: { index: number }) {
  const { t, isRTL } = useI18n();
  const { w } = useWords();
  const root = useRef<HTMLDivElement>(null);
  const Look = LOOKS[index];

  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-big] .nc-rise > span", { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1.1, ease: "ncOut", stagger: 0.045 }, 0.1)
      .fromTo("[data-count]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.8)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut" }, 0.6);
  });

  return (
    <div ref={root}>
      <style>{LOOKS_CSS}</style>
      <section className="relative z-10 px-5 pt-28 md:px-12 md:pt-40">
        <div className="mx-auto flex max-w-[1500px] flex-col">
          <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: w.crumb }]} />
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mt-7">
            <BigTitle text={w.title} count={pad2(PEOPLE.length)} className={isRTL ? "text-[clamp(3.6rem,12vw,12rem)] !leading-[1.25]" : "text-[clamp(3.2rem,11.5vw,12.5rem)]"} />
            <p data-in="" data-lede="" className="max-w-[25rem] pb-2 text-[15px] leading-snug text-black/70 md:pb-5 md:text-[17px]">{w.lede}</p>
          </div>
        </div>
      </section>
      <Look key={index} />
      <Bar index={index} />
    </div>
  );
}

export default function TeamLooks({ look }: { look: number }) {
  const index = Math.min(LOOKS.length, Math.max(1, look)) - 1;
  return <Shell reach={2} scene="about"><Body index={index} /></Shell>;
}
