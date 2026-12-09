import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useI18n } from "@/i18n";
import { BigTitle, Crumbs, Shell } from "@/sections/home-new/Shell";
import { PURPLE, ScrollTrigger, gsap, pad2, prefersReduced, to, useEntrance, useGSAP } from "@/sections/home-new/shared";
import { GROUPS, PEOPLE, Photo, type Group, type Person } from "@/sections/team/people";

/**
 * The Team page. The seven project stages form an axis, and every person is a bar covering the stages their job
 * is on your project for, in the colour of their kind of work. Scrolling moves a needle along the axis, and the
 * needle paints each bar as it crosses it: a bar is tinted before its turn, fills while the person is with you,
 * and settles back once their part is done.
 *
 * Where the whole chart fits on screen it holds still while the needle sweeps across it (`pinned`); on screens too
 * short for that, the chart scrolls by as usual and the needle moves with it.
 */

// Arabic counts its nouns differently for 2, for 3 to 10, and for 11 and up.
const peopleAr = (n: number) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصان" : n <= 10 ? `${n} أشخاص` : `${n} شخصًا`);

const WORDS = {
  en: {
    crumb: "Team", title: "The team",
    lede: "Scroll through a project from first call to scale, and see who is beside you at each stage.",
    at: "At", before: "", count: (n: number) => (n === 1 ? "1 person" : `${n} people`), after: "from our team are on your project.", short: "with you.",
    groups: "Kinds of work",
  },
  ar: {
    crumb: "الفريق", title: "الفريق",
    lede: "تصفّح رحلة المشروع من أول مكالمة حتى التوسّع، واعرف من يكون بجانبك في كل مرحلة.",
    at: "في مرحلة", before: "يعمل على مشروعك", count: peopleAr, after: "من فريقنا.", short: "معك.",
    groups: "أنواع العمل",
  },
};

function useTeam() {
  const { t, lang, isRTL } = useI18n();
  const ar = lang === "ar";
  return { w: WORDS[ar ? "ar" : "en"], say: (l: { en: string; ar: string }) => l[ar ? "ar" : "en"], stages: t.engine.stages, isRTL };
}

const STAGES = 7;
const onAt = (p: Person, stage: number) => p.from <= stage && stage <= p.to;
const ORDER: Group[] = ["lead", "design", "dev", "quality"];

// `--p` is how far the needle is along the axis (0 to 1). A bar's fill follows it: `--f` is the share of the bar
// the needle has crossed, and the fill lets go a moment after the needle leaves the bar's last stage.
// On wider screens a bar is as tall as the screen allows, so that all of the chart fits and can be pinned.
const TEAM_CSS = `
.nc ::selection{background:${PURPLE};color:#fff}
.nc .tm-bar{height:clamp(28px, calc((100svh - 226px) / ${PEOPLE.length} - 6px), 40px);--k:calc(var(--p) * ${STAGES});--f:clamp(0%, calc((var(--k) - var(--from)) / var(--span) * 100%), 100%)}
.nc .tm-fill{clip-path:inset(0 calc(100% - var(--f)) 0 0 round 999px);opacity:clamp(0, calc((var(--from) + var(--span) - var(--k)) * 5 + 1), 1)}
[dir="rtl"] .nc .tm-fill,.nc [dir="rtl"] .tm-fill{clip-path:inset(0 0 0 calc(100% - var(--f)) round 999px)}
@media (min-width:768px){.nc .tm-bar{height:clamp(32px, calc((100svh - 262px) / ${PEOPLE.length} - 9px), 56px)}}
`;
const HAIR: CSSProperties = { borderColor: "var(--nc-hair)" };
const GLASS: CSSProperties = { background: "color-mix(in srgb, var(--nc-paper) 80%, transparent)" };
// The needle is ink with a paper edge, so it reads on a bar of any colour.
const NEEDLE: CSSProperties = { insetInlineStart: "calc(var(--p) * 100%)", background: "var(--nc-ink)", boxShadow: "0 0 0 1.5px var(--nc-paper)" };
const COLS = "grid grid-cols-7";

// Where the page header ends, and so where the chart holds while it is pinned.
const topEdge = () => (window.matchMedia("(min-width: 768px)").matches ? 86 : 74);
// How much scrolling one stage takes while the chart is pinned, as a share of the screen height.
const PER_STAGE = 0.42;

/**
 * Scrolling walks the needle: `--p` on `chart` runs from just inside the first stage to the end of the last, and
 * `set` hears the stage the needle is in. Pinned, the scroll room is the spacer under the chart inside `room`;
 * otherwise it is the chart's own height passing through the screen.
 * Returns `jump`, which scrolls the page to where the needle sits in the middle of a stage. The arrow keys use it too.
 */
function useNeedle(room: RefObject<HTMLElement | null>, chart: RefObject<HTMLElement | null>, pinned: boolean, isRTL: boolean, set: (stage: number) => void) {
  const trigger = useRef<ScrollTrigger | null>(null);
  const FIRST = 0.03;
  useGSAP(() => {
    const el = chart.current, box = room.current;
    if (!el || !box) return;
    const state = { p: FIRST };
    let current = 0;
    const walk = gsap.to(state, {
      p: 0.999, ease: "none",
      scrollTrigger: pinned
        ? { trigger: box, start: () => `top ${topEdge()}px`, end: () => `+=${box.offsetHeight - el.offsetHeight}`, scrub: prefersReduced() ? true : 0.6, invalidateOnRefresh: true }
        : { trigger: el, start: "top 58%", end: "bottom 82%", scrub: prefersReduced() ? true : 0.6 },
      onUpdate: () => {
        el.style.setProperty("--p", state.p.toFixed(4));
        const next = Math.floor(state.p * STAGES);
        if (next !== current) { current = next; set(next); }
      },
    });
    trigger.current = walk.scrollTrigger ?? null;
  }, { dependencies: [pinned], revertOnUpdate: true });
  const jump = (i: number) => {
    const t = trigger.current;
    if (!t) return;
    const share = Math.max(0, ((i + 0.5) / STAGES - FIRST) / (0.999 - FIRST));
    window.scrollTo({ top: t.start + share * (t.end - t.start), behavior: prefersReduced() ? "auto" : "smooth" });
  };

  // The arrow keys walk the needle a stage at a time, next to the wheel and touch, which keep scrolling freely.
  // Left and right always step while the chart is around. Down and up step only while the chart is pinned, and
  // hand back to the page's own scrolling past the last stage and before the first, so the keys never trap you.
  const aim = useRef({ stage: -1, at: 0 });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = trigger.current;
      const along = e.key === "ArrowRight" || e.key === "ArrowLeft";
      if (!t || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!along && !(pinned && (e.key === "ArrowDown" || e.key === "ArrowUp"))) return;
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
      const forward = along ? (e.key === "ArrowRight") !== isRTL : e.key === "ArrowDown";
      const y = window.scrollY, screen = window.innerHeight;
      if (y < t.start - screen || y > t.end + screen) return;
      // Where the needle is, or where the last key press sent it if that scroll is still on its way.
      const share = (y - t.start) / (t.end - t.start);
      const from = performance.now() - aim.current.at < 900 && aim.current.stage >= 0 ? aim.current.stage : y < t.start - 4 ? -1 : y > t.end + 4 ? STAGES : Math.floor((FIRST + Math.min(1, Math.max(0, share)) * (0.999 - FIRST)) * STAGES);
      const next = from + (forward ? 1 : -1);
      if (next < 0 || next >= STAGES) { aim.current.stage = -1; if (along) e.preventDefault(); return; }
      e.preventDefault();
      aim.current = { stage: next, at: performance.now() };
      jump(next);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return jump;
}

// A bar of one or two stages is too short to hold a name until the screen is wide enough: `in` hides the name
// inside the bar below that width, and `out` shows it after the bar instead.
const tight = (p: Person) =>
  p.to === p.from ? { in: "max-[1399px]:hidden!", out: "min-[1400px]:hidden" } : p.to - p.from === 1 ? { in: "max-lg:hidden!", out: "lg:hidden" } : null;

/** A stage name or a count in the sentence. Ink only: on this page colour belongs to the kinds of work. */
function Chip({ children, solid = false }: { children: ReactNode; solid?: boolean }) {
  return <span className="inline-block rounded-full px-[0.34em] pb-[0.05em]" style={solid ? { background: "var(--nc-ink)", color: "var(--nc-paper)" } : { boxShadow: "inset 0 0 0 1.5px var(--nc-ink)" }}>{children}</span>;
}

/** A name and its job: on one line where there is room, stacked on phones. */
function Label({ person, className = "", style }: { person: Person; className?: string; style?: CSSProperties }) {
  const { say } = useTeam();
  return (
    <p className={`min-w-0 max-md:flex max-md:flex-col max-md:justify-center md:truncate ${className}`} style={style}>
      <span className="text-[12px] font-semibold leading-[1.2] max-md:truncate md:text-[15px]">{say(person.name)}</span>
      <span className="nc-mono text-[8px] uppercase leading-[1.3] opacity-75 max-md:truncate md:ms-2.5 md:text-[10px] rtl:text-[9.5px] md:rtl:text-[11px]">{say(person.role)}</span>
    </p>
  );
}

/** What sits inside a bar: the face, the name and job, and the stages covered. Drawn twice, once resting and once lit. */
function Inside({ person, lit = false }: { person: Person; lit?: boolean }) {
  const short = tight(person);
  return (
    <div className="flex h-full items-center p-1">
      <Photo person={person} round className={`h-full w-auto shrink-0 ${lit ? "" : "grayscale"}`} />
      <Label person={person} className={`flex-1 px-2 md:px-3 ${lit ? "" : "opacity-60"} ${short?.in ?? ""}`} />
      {person.to > person.from && (
        <span dir="ltr" className={`nc-mono me-1 ms-auto shrink-0 rounded-full px-2.5 py-1.5 text-[10px] font-medium leading-none ${short ? "max-lg:hidden" : "max-md:hidden"} ${lit ? "" : "opacity-60"}`} style={{ background: "color-mix(in srgb, currentColor 14%, transparent)" }}>
          {pad2(person.from + 1)} – {pad2(person.to + 1)}
        </span>
      )}
    </div>
  );
}

function Track() {
  const { w, say, stages, isRTL } = useTeam();
  const [stage, setStage] = useState(0);
  const [pinned, setPinned] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const chart = useRef<HTMLDivElement>(null);
  const jump = useNeedle(room, chart, pinned, isRTL, setStage);
  const here = PEOPLE.filter((p) => onAt(p, stage)).length;

  // Pin the chart only where all of it fits under the page header.
  // A phone's screen grows and shrinks as its address bar hides, so there only a change of width counts.
  useEffect(() => {
    let width = 0;
    const fit = () => {
      if (!chart.current || (window.innerWidth === width && window.matchMedia("(pointer: coarse)").matches)) return;
      width = window.innerWidth;
      setPinned(chart.current.offsetHeight + topEdge() + 10 <= window.innerHeight);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [isRTL]);

  // The key to the colours, and the head-count split by kind of work: a kind with nobody on at this stage steps back.
  const legend = (className: string) => (
    <ul aria-label={w.groups} className={`flex flex-wrap gap-y-1 ${className}`}>
      {ORDER.map((g) => {
        const on = PEOPLE.filter((p) => p.group === g && onAt(p, stage)).length;
        return (
          <li key={g} className={`nc-mono flex items-center gap-1.5 text-[8.5px] font-medium uppercase transition-opacity duration-300 md:gap-2 md:text-[11px] rtl:text-[10px] md:rtl:text-[12px] ${on ? "" : "opacity-35"}`}>
            <span aria-hidden="true" className="nc-keep h-2.5 w-2.5 rounded-full md:h-3 md:w-3" style={{ background: GROUPS[g].bg }} />
            {say(GROUPS[g].name)}
            <span dir="ltr" className="text-black/55">{pad2(on)}</span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section className="relative z-10 px-5 pb-24 pt-8 md:px-12 md:pb-36 md:pt-12">
      <div ref={room} className="mx-auto max-w-[1500px]">
        <div ref={chart} data-in="" className={`tm-chart relative ${pinned ? "sticky top-[74px] md:top-[86px]" : ""}`} style={{ "--p": 0 } as CSSProperties}>
          {/* Who is here now, and the stage names. In view the whole time: the needle's head rides along the bottom edge. */}
          <div className={`z-20 rounded-b-2xl backdrop-blur-md ${pinned ? "relative" : "sticky top-[70px] md:top-[78px]"}`} style={GLASS}>
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-2 pt-2 md:pb-4">
              <p aria-live="polite" className="nc-tight text-[clamp(1.05rem,1.9vw,1.7rem)] font-medium leading-[1.4]">
                {w.at} <Chip solid>{stages[stage].name}</Chip> <span className="max-md:hidden">{w.before}</span> <Chip>{w.count(here)}</Chip> <span className="max-md:hidden">{w.after}</span><span className="md:hidden">{w.short}</span>
              </p>
              {legend("gap-x-2 max-lg:w-full max-md:justify-between md:gap-x-5")}
            </div>
            <div className={`relative ${COLS}`}>
              {stages.map((s, i) => (
                <button key={s.name} type="button" aria-pressed={i === stage} onClick={() => jump(i)} className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1.5 border-s px-0.5 py-2 text-center md:flex-row md:justify-start md:gap-2.5 md:px-3 md:text-start" style={HAIR}>
                  <span dir="ltr" className={`nc-mono text-[11px] ${i === stage ? "font-medium text-black" : "text-black/45"}`}>{pad2(i + 1)}</span>
                  <span className={`nc-mono hidden rounded-full px-2.5 py-1.5 text-[11px] font-medium uppercase leading-none transition-colors duration-200 lg:block ${i === stage ? "nc-keep bg-[#0a0a0a] text-white" : "text-black/60"}`}>{s.name}</span>
                </button>
              ))}
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full rtl:translate-x-1/2" style={NEEDLE} />
            </div>
          </div>
          <div className="relative">
          {/* Behind the bars: a soft band on the stage the needle is in, and the column rules. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="absolute inset-y-0 transition-[inset-inline-start] duration-500 ease-out motion-reduce:transition-none" style={{ insetInlineStart: `${(stage / STAGES) * 100}%`, width: `${100 / STAGES}%`, background: "color-mix(in srgb, var(--nc-ink) 5%, transparent)" }} />
            <div className={`h-full ${COLS}`}>{stages.map((s) => <span key={s.name} className="border-s" style={HAIR} />)}</div>
          </div>
          <ul className="relative grid gap-y-1.5 pb-2 pt-3 md:gap-y-[9px] md:pb-3 md:pt-4">
            {PEOPLE.map((p) => {
              const g = GROUPS[p.group];
              return (
                <li key={p.id} data-row="" className={COLS}>
                  <div data-bar="" className="tm-bar relative row-start-1 rounded-full text-black" style={{ gridColumn: `${p.from + 1} / ${p.to + 2}`, "--from": p.from, "--span": p.to - p.from + 1, background: `color-mix(in srgb, ${g.bg} 15%, var(--nc-paper))` } as CSSProperties}>
                    <Inside person={p} />
                    <div aria-hidden="true" className="tm-fill nc-keep absolute inset-0 rounded-full" style={{ background: g.bg, color: g.on }}><Inside person={p} lit /></div>
                  </div>
                  {/* A bar too short to hold its name has the name beside it instead, on the side with more room. */}
                  {tight(p) && (p.from > STAGES - 1 - p.to
                    ? <Label person={p} className={`row-start-1 self-center pe-2 text-end md:pe-3 ${tight(p)?.out}`} style={{ gridColumn: `1 / ${p.from + 1}` }} />
                    : <Label person={p} className={`row-start-1 self-center ps-2 md:ps-3 ${tight(p)?.out}`} style={{ gridColumn: `${p.to + 2} / -1` }} />)}
                </li>
              );
            })}
          </ul>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 rtl:translate-x-1/2" style={NEEDLE} />
          </div>
        </div>
        {/* The scroll room: while this passes, the chart above stays where it is and the needle does the moving. */}
        {pinned && <div aria-hidden="true" style={{ height: `${STAGES * PER_STAGE * 100}svh` }} />}
      </div>
    </section>
  );
}

export function Body() {
  const { t, isRTL } = useI18n();
  const { w } = useTeam();
  const root = useRef<HTMLDivElement>(null);

  // Arrival: the title rises and the head-count pops onto its shoulder, then each bar is drawn out from its first stage.
  useEntrance(root, (tl) => {
    const hidden = isRTL ? "inset(0 0 0 100% round 999px)" : "inset(0 100% 0 0 round 999px)";
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-big] .nc-rise > span", { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1.1, ease: "ncOut", stagger: 0.045 }, 0.1)
      .fromTo("[data-count]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.8)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.12 }, 0.6)
      .fromTo("[data-row]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "none", stagger: 0.06 }, 0.8)
      .fromTo("[data-bar]", { clipPath: hidden }, { clipPath: "inset(0 0% 0 0% round 999px)", duration: 1, ease: "ncOut", stagger: 0.06, clearProps: "clipPath" }, 0.8);
  });

  return (
    <div ref={root}>
      <style>{TEAM_CSS}</style>
      <section className="relative z-10 px-5 pt-28 md:px-12 md:pt-40">
        <div className="mx-auto flex max-w-[1500px] flex-col">
          <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: w.crumb }]} />
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mt-7">
            <BigTitle text={w.title} count={pad2(PEOPLE.length)} className={isRTL ? "text-[clamp(3.6rem,12vw,12rem)] !leading-[1.25]" : "text-[clamp(3.2rem,11.5vw,12.5rem)]"} />
            <p data-in="" data-lede="" className="max-w-[25rem] pb-2 text-[15px] leading-snug text-black/70 md:pb-5 md:text-[17px]">{w.lede}</p>
          </div>
        </div>
      </section>
      <Track />
    </div>
  );
}

export default function TeamNew() {
  return <Shell reach={2} scene="about"><Body /></Shell>;
}
