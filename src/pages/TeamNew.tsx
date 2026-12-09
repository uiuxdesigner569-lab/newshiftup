import { useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { BigTitle, Crumbs, Pill, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, ScrollTrigger, gsap, pad2, prefersReduced, to, useEntrance, useGSAP } from "@/sections/home-new/shared";
import { CRAFT_COLOR, Face, PEOPLE, Photo, photoUrl, type Person } from "@/sections/team/people";

/**
 * The Team page. One idea: the seven project stages form an axis, and every person is a bar covering the
 * stages they are on your project for. Scrolling moves a needle along the axis and lights up whoever is
 * beside you at that stage. The idea is drawn five ways, and `look` picks one:
 *   1 Capsules   quiet black-and-white pills with the stage range at their end
 *   2 Bricks     chunky blocks in the craft colours, with the cut-out portraits standing in them
 *   3 Beads      one bead per stage on a string; the first bead is the face
 *   4 Columns    the chart turned upright: the stages run down the page and the bars hang from the faces
 *   5 Fan        the axis bent into a half circle, one ring per person, with a hand that sweeps across
 * Once one is chosen, delete the other four, the `look` switch and the `Looks` bar.
 */

// Arabic counts its nouns differently for 2, for 3 to 10, and for 11 and up.
const peopleAr = (n: number) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصان" : n <= 10 ? `${n} أشخاص` : `${n} شخصًا`);

const WORDS = {
  en: {
    crumb: "Team", title: "The team",
    lede: "Scroll through a project from first call to scale, and see who is beside you at each stage.",
    at: "At", before: "", count: (n: number) => (n === 1 ? "1 person" : `${n} people`), after: "from our team are on your project.",
    stages: "Stages", looks: "Look",
  },
  ar: {
    crumb: "الفريق", title: "الفريق",
    lede: "تصفّح رحلة المشروع من أول مكالمة حتى التوسّع، واعرف من يكون بجانبك في كل مرحلة.",
    at: "في مرحلة", before: "يعمل على مشروعك", count: peopleAr, after: "من فريقنا.",
    stages: "المراحل", looks: "شكل",
  },
};

function useTeam() {
  const { t, lang, isRTL } = useI18n();
  const ar = lang === "ar";
  return { w: WORDS[ar ? "ar" : "en"], say: (l: { en: string; ar: string }) => l[ar ? "ar" : "en"], stages: t.engine.stages, isRTL };
}

const onAt = (p: Person, stage: number) => p.from <= stage && stage <= p.to;
const crew = (stage: number) => PEOPLE.filter((p) => onAt(p, stage));
const span = (p: Person) => `${pad2(p.from + 1)} – ${pad2(p.to + 1)}`;

const TEAM_CSS = `.nc ::selection{background:${PURPLE};color:#fff}`;
const HAIR: CSSProperties = { borderColor: "var(--nc-hair)" };
const GLASS: CSSProperties = { background: "color-mix(in srgb, var(--nc-paper) 80%, transparent)" };
const WRAP = "relative z-10 px-5 pb-24 pt-10 md:px-12 md:pb-36 md:pt-14";
const NEEDLE: CSSProperties = { insetInlineStart: "calc(var(--p) * 100%)", background: ORANGE };
// Seven stage columns, and the same with a column for names in front of them on wider screens.
const COLS = "grid grid-cols-7";
const COLS_LEAD = "grid grid-cols-7 md:grid-cols-[15rem_repeat(7,minmax(0,1fr))]";

/**
 * Scrolling past `root` walks the needle: `--p` on it runs from 0 to 1, and `set` hears the stage the needle is in.
 * Returns `jump`, which scrolls the page to where the needle sits in the middle of a stage.
 */
function useNeedle(root: RefObject<HTMLElement | null>, count: number, set: (stage: number) => void, start = "top 55%", end = "bottom 86%") {
  const trigger = useRef<ScrollTrigger | null>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const state = { p: 0 };
    let current = 0;
    const walk = gsap.to(state, {
      p: 0.999, ease: "none",
      scrollTrigger: { trigger: el, start, end, scrub: prefersReduced() ? true : 0.5 },
      onUpdate: () => {
        el.style.setProperty("--p", String(state.p));
        const next = Math.floor(state.p * count);
        if (next !== current) { current = next; set(next); }
      },
    });
    trigger.current = walk.scrollTrigger ?? null;
  }, { dependencies: [count] });
  return (i: number) => {
    const t = trigger.current;
    if (t) window.scrollTo({ top: t.start + ((i + 0.5) / count) * (t.end - t.start), behavior: prefersReduced() ? "auto" : "smooth" });
  };
}

/** "At BUILD, 11 people from our team are on your project." */
function Line({ stage, small = false }: { stage: number; small?: boolean }) {
  const { w, stages } = useTeam();
  return (
    <p data-in="" data-lede="" aria-live="polite" className={`nc-tight font-medium ${small ? "text-[clamp(1.05rem,2vw,1.7rem)] leading-[1.45]" : "max-w-[26ch] text-[clamp(1.6rem,3.5vw,3.3rem)] leading-[1.25]"}`}>
      {w.at} <Pill>{stages[stage].name}</Pill> {w.before} <Pill color={ORANGE}>{w.count(crew(stage).length)}</Pill> {w.after}
    </p>
  );
}

/** The stage names, pinned above a chart while it scrolls under them. The needle's head rides along its top edge. */
function Head({ stage, jump, lead = false }: { stage: number; jump: (stage: number) => void; lead?: boolean }) {
  const { stages } = useTeam();
  return (
    <div className="sticky top-[70px] z-20 md:top-[78px]">
      <div className={`relative rounded-b-2xl backdrop-blur-md ${lead ? COLS_LEAD : COLS}`} style={GLASS}>
        {lead && <span className="max-md:hidden" />}
        {stages.map((s, i) => (
          <button key={s.name} type="button" aria-pressed={i === stage} onClick={() => jump(i)} className="flex min-h-11 cursor-pointer flex-col items-center gap-2 border-s px-0.5 pb-3 pt-2 text-center md:items-start md:px-3 md:pb-4 md:text-start" style={HAIR}>
            <span dir="ltr" className={`nc-mono text-[11px] ${i === stage ? "font-medium text-black" : "text-black/45"}`}>{pad2(i + 1)}</span>
            <span className={`nc-mono hidden rounded-full px-2.5 py-1.5 text-[11px] font-medium uppercase leading-none transition-colors duration-200 lg:block ${i === stage ? "nc-keep bg-[#0a0a0a] text-white" : "text-black/60"}`}>{s.name}</span>
          </button>
        ))}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 end-0 start-0 ${lead ? "md:start-[15rem]" : ""}`}>
          <span className="nc-keep absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full rtl:translate-x-1/2" style={NEEDLE} />
        </div>
      </div>
    </div>
  );
}

/** The column rules and the needle that run the full height of a chart. */
function Rules({ lead = false }: { lead?: boolean }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 end-0 start-0 ${lead ? "md:start-[15rem]" : ""}`}>
      <div className={`h-full ${COLS}`}>{Array.from({ length: 7 }, (_, i) => <span key={i} className="border-s" style={HAIR} />)}</div>
      <span className="nc-keep absolute bottom-0 top-0 w-[2px] -translate-x-1/2 rtl:translate-x-1/2" style={NEEDLE} />
    </div>
  );
}

/** On phones a bar is too short to hold a name, so the name sits on its own line, starting where the bar starts. */
function Above({ person, below = false }: { person: Person; below?: boolean }) {
  const { say } = useTeam();
  return (
    <p className={`col-span-full flex min-w-0 items-baseline gap-2 md:hidden ${below ? "row-start-2 mt-1.5" : "mb-1.5"}`} style={{ paddingInlineStart: `${(person.from / 7) * 100}%` }}>
      <span className="shrink-0 text-[13px] font-semibold leading-tight">{say(person.name)}</span>
      <span className="nc-mono truncate text-[9px] uppercase text-black/55">{say(person.role)}</span>
    </p>
  );
}

function Chart({ lead = false, start, end, children }: { lead?: boolean; start?: string; end?: string; children: (stage: number) => ReactNode }) {
  const [stage, setStage] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const jump = useNeedle(root, 7, setStage, start, end);
  return (
    <section className={WRAP}>
      <div className="mx-auto max-w-[1500px]">
        <Line stage={stage} />
        <div ref={root} data-in="" className="relative mt-10 md:mt-14" style={{ "--p": 0 } as CSSProperties}>
          <Head stage={stage} jump={jump} lead={lead} />
          <Rules lead={lead} />
          {children(stage)}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 1 · Capsules ───────────────────────── */

function Capsules() {
  const { say } = useTeam();
  return (
    <Chart>
      {(stage) => (
        <ul className="relative grid gap-y-4 pb-3 pt-7 md:gap-y-3.5">
          {PEOPLE.map((p) => {
            const on = onAt(p, stage);
            return (
              <li key={p.id} data-row="" className={COLS}>
                <Above person={p} />
                <div className={`flex h-10 items-center rounded-full border p-1 transition-colors duration-300 md:h-[60px] md:p-1.5 ${on ? "nc-keep border-transparent bg-[#0a0a0a] text-white" : "border-black/15 bg-white text-black"}`} style={{ gridColumn: `${p.from + 1} / ${p.to + 2}` }}>
                  <Photo person={p} round className={`h-full w-auto shrink-0 transition-[filter] duration-300 ${on ? "" : "grayscale"}`} />
                  <div className={`min-w-0 flex-1 px-3.5 transition-opacity duration-300 max-md:hidden ${on ? "" : "opacity-55"}`}>
                    <p className="truncate text-[16px] font-semibold leading-tight">{say(p.name)}</p>
                    <p className="nc-mono mt-1 truncate text-[10px] uppercase leading-none opacity-70">{say(p.role)}</p>
                  </div>
                  <span dir="ltr" className={`nc-mono ms-auto shrink-0 rounded-full px-2.5 py-1.5 text-[10px] font-medium leading-none max-md:hidden ${on ? "bg-white/15" : "bg-black/5 text-black/55"}`}>{span(p)}</span>
                  <span aria-hidden="true" className={`nc-keep ms-2 me-1.5 h-2.5 w-2.5 shrink-0 rounded-full transition-[scale] duration-300 max-md:ms-auto ${on ? "scale-100" : "scale-0"}`} style={{ background: ORANGE }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Chart>
  );
}

/* ───────────────────────── 2 · Bricks ───────────────────────── */

function Bricks() {
  const { say } = useTeam();
  return (
    <Chart>
      {(stage) => (
        <ul className="relative grid gap-y-5 pb-3 pt-10 md:gap-y-7 md:pt-12">
          {PEOPLE.map((p) => {
            const on = onAt(p, stage);
            const color = CRAFT_COLOR[p.craft];
            return (
              <li key={p.id} data-row="" className={COLS}>
                <div className={`nc-keep group relative h-12 rounded-[14px] transition-[filter,opacity,translate] duration-300 ease-out hover:-translate-y-1 md:h-[92px] md:rounded-[20px] ${on ? "" : "opacity-45 saturate-[.15]"}`} style={{ gridColumn: `${p.from + 1} / ${p.to + 2}`, background: color.bg, color: color.on }}>
                  {/* The portrait stands in the brick and rises out of its top; only its feet are trimmed to the corners. */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[134%] overflow-hidden rounded-b-[14px] md:rounded-b-[20px]">
                    <Face person={p} className="absolute bottom-0 start-1 h-full w-auto origin-bottom transition-transform duration-300 ease-out group-hover:scale-110 md:start-2" />
                  </div>
                  <div className="flex h-full min-w-0 flex-col justify-center pe-4 ps-[8.6rem] max-md:hidden">
                    <p className="nc-tight truncate text-[clamp(1.1rem,1.7vw,1.6rem)] font-medium leading-tight">{say(p.name)}</p>
                    <p className="nc-mono mt-1.5 truncate text-[10px] uppercase leading-none opacity-80">{say(p.role)}</p>
                  </div>
                </div>
                <Above person={p} below />
              </li>
            );
          })}
        </ul>
      )}
    </Chart>
  );
}

/* ───────────────────────── 3 · Beads ───────────────────────── */

function Beads() {
  const { say } = useTeam();
  return (
    <Chart lead>
      {(stage) => (
        <ul className="relative pb-3 pt-5 md:pt-6">
          {PEOPLE.map((p) => {
            const on = onAt(p, stage);
            const color = on ? CRAFT_COLOR[p.craft].bg : "var(--nc-ring)";
            return (
              <li key={p.id} data-row="" className={`${COLS_LEAD} items-center py-2 md:py-1.5`}>
                <Above person={p} />
                <div className={`min-w-0 pe-4 transition-opacity duration-300 max-md:hidden ${on ? "" : "opacity-45"}`}>
                  <p className="truncate text-[17px] font-semibold leading-tight">{say(p.name)}</p>
                  <p className="nc-mono mt-1 truncate text-[10px] uppercase leading-none text-black/55">{say(p.role)}</p>
                </div>
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} aria-hidden="true" className="relative flex h-11 items-center justify-center md:h-[68px]">
                    {onAt(p, i) ? (
                      <>
                        <span className={`nc-keep absolute top-1/2 h-2.5 -translate-y-1/2 transition-colors duration-300 md:h-3.5 ${i === p.from ? "start-1/2" : "start-0"} ${i === p.to ? "end-1/2" : "end-0"}`} style={{ background: color }} />
                        {i === p.from ? (
                          <span className="nc-keep relative rounded-full p-[3px] transition-colors duration-300 md:p-1" style={{ background: color }}><Photo person={p} round className={`w-9 transition-[filter] duration-300 md:w-14 ${on ? "" : "grayscale"}`} /></span>
                        ) : (
                          <span className={`nc-keep relative h-5 w-5 rounded-full border-[3px] border-white transition-[scale,background-color] duration-300 md:h-8 md:w-8 md:border-4 ${i === stage ? "scale-125" : ""}`} style={{ background: color }} />
                        )}
                      </>
                    ) : <span className="h-1.5 w-1.5 rounded-full bg-black/15" />}
                  </span>
                ))}
              </li>
            );
          })}
        </ul>
      )}
    </Chart>
  );
}

/* ───────────────────────── 4 · Columns ───────────────────────── */

// Left to right by who joins first, so the bars step down the page like a staircase.
const BY_START = [...PEOPLE].sort((a, b) => a.from - b.from || a.to - b.to);

function Columns() {
  const { say, stages } = useTeam();
  const [stage, setStage] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const jump = useNeedle(root, stages.length, setStage, "top 52%", "bottom 52%");
  const grid: CSSProperties = { gridTemplateColumns: `auto repeat(${BY_START.length}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${stages.length}, var(--band))` };
  return (
    <section className={WRAP}>
      <div className="mx-auto max-w-[1500px]">
        <div data-in="" className="sticky top-[70px] z-20 -mx-3 rounded-[24px] px-3 py-3 backdrop-blur-md md:top-[78px]" style={GLASS}><Line stage={stage} small /></div>
        <div ref={root} data-in="" className="relative mt-6 grid [--band:118px] md:mt-8 md:[--band:150px]" style={{ ...grid, "--p": 0 } as CSSProperties}>
          {stages.map((s, i) => (
            <div key={s.name} aria-hidden="true" className={`col-span-full border-t transition-colors duration-300 ${i === stage ? "bg-[var(--nc-faint)]" : ""}`} style={{ ...HAIR, gridRow: i + 1 }} />
          ))}
          {stages.map((s, i) => (
            <button key={s.name} type="button" aria-pressed={i === stage} onClick={() => jump(i)} className="relative col-start-1 flex cursor-pointer flex-col items-start gap-2 pe-2 pt-3 text-start md:pe-8" style={{ gridRow: i + 1 }}>
              <span dir="ltr" className={`nc-mono text-[11px] ${i === stage ? "font-medium text-black" : "text-black/45"}`}>{pad2(i + 1)}</span>
              <span className={`nc-mono rounded-full text-[10px] font-medium uppercase leading-none transition-colors duration-200 max-md:[writing-mode:vertical-rl] md:px-2.5 md:py-1.5 md:text-[11px] ${i === stage ? "nc-keep text-black md:bg-[#0a0a0a] md:text-white" : "text-black/55"}`}>{s.name}</span>
            </button>
          ))}
          {BY_START.map((p, k) => {
            const on = onAt(p, stage);
            const color = CRAFT_COLOR[p.craft];
            return (
              <div key={p.id} data-pop="" title={`${say(p.name)} · ${say(p.role)}`} className={`relative mx-auto my-1.5 flex w-[84%] max-w-[72px] flex-col items-center overflow-hidden rounded-full transition-colors duration-300 ${on ? "nc-keep" : ""}`} style={{ gridColumn: k + 2, gridRow: `${p.from + 1} / ${p.to + 2}`, ...(on ? { background: color.bg, color: color.on } : { background: "var(--nc-ring)" }) }}>
                <Photo person={p} round className={`w-full shrink-0 border-2 border-transparent transition-[filter] duration-300 md:border-4 ${on ? "" : "grayscale"}`} />
                <p className={`mt-2 flex min-h-0 items-center gap-2 whitespace-nowrap [writing-mode:vertical-rl] md:mt-3 ${on ? "" : "opacity-60"}`}>
                  <span className="text-[11px] font-semibold md:text-[15px]">{say(p.name)}</span>
                  <span className="nc-mono text-[9px] uppercase opacity-75 max-md:hidden">{say(p.role)}</span>
                </p>
              </div>
            );
          })}
          <span aria-hidden="true" className="nc-keep pointer-events-none absolute inset-x-0 z-10 h-[2px] -translate-y-1/2" style={{ top: "calc(var(--p) * 100%)", background: ORANGE }} />
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-2.5 md:hidden">
          {BY_START.map((p) => (
            <li key={p.id} className={`min-w-0 transition-opacity duration-300 ${onAt(p, stage) ? "" : "opacity-45"}`}>
              <p className="truncate text-[13px] font-semibold leading-tight">{say(p.name)}</p>
              <p className="nc-mono mt-1 truncate text-[9px] uppercase leading-none text-black/55">{say(p.role)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 5 · Fan ───────────────────────── */

// Rings from the centre out, shortest stay first, so the long hauls wrap around everyone else.
const BY_SPAN = [...PEOPLE].sort((a, b) => a.to - a.from - (b.to - b.from) || a.from - b.from);

type Geo = { w: number; h: number; cx: number; cy: number; r0: number; step: number; sw: number; face: number; a0: number; turn: 1 | -1; names: boolean };

// A half circle lying flat for wide screens, and one standing on its side for phones. Arabic runs them the other way.
const geo = (tall: boolean, rtl: boolean): Geo =>
  tall
    ? { w: 400, h: 780, cx: rtl ? 388 : 12, cy: 390, r0: 84, step: 22.5, sw: 14, face: 11.5, a0: 270, turn: rtl ? -1 : 1, names: false }
    : { w: 1520, h: 730, cx: 760, cy: 700, r0: 178, step: 35, sw: 23, face: 19, a0: rtl ? 360 : 180, turn: rtl ? -1 : 1, names: true };

function FanChart({ tall, stage, who, pick, className }: { tall: boolean; stage: number; who: string | null; pick: (id: string | null) => void; className: string }) {
  const { say, stages, isRTL } = useTeam();
  const g = geo(tall, isRTL);
  const N = stages.length;
  const rim = g.r0 + g.step * (BY_SPAN.length - 1) + g.sw;
  const angle = (t: number) => g.a0 + g.turn * 180 * t;
  const at = (r: number, deg: number) => [g.cx + r * Math.cos((deg * Math.PI) / 180), g.cy + r * Math.sin((deg * Math.PI) / 180)] as const;
  const arc = (r: number, t0: number, t1: number) => {
    const [x0, y0] = at(r, angle(t0)), [x1, y1] = at(r, angle(t1));
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 ${g.turn === 1 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const picked = PEOPLE.find((p) => p.id === who);
  return (
    <div className={`relative mx-auto w-full ${className}`} style={{ aspectRatio: `${g.w} / ${g.h}`, maxWidth: `calc((100svh - 17.5rem) * ${(g.w / g.h).toFixed(3)})` }}>
      <svg viewBox={`0 0 ${g.w} ${g.h}`} className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={stages[stage].name}>
        {Array.from({ length: N + 1 }, (_, i) => {
          const [x0, y0] = at(g.r0 - g.sw, angle(i / N)), [x1, y1] = at(rim, angle(i / N));
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--nc-hair)" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
        })}
        {stages.map((s, i) => {
          const [x, y] = at(rim + (tall ? 13 : 20), angle((i + 0.5) / N));
          // Names on the flanks read away from the fan, so they never run into the rings.
          const lean = g.names ? Math.cos((angle((i + 0.5) / N) * Math.PI) / 180) : 0;
          return (
            <text key={s.name} x={x} y={y} textAnchor={lean < -0.25 ? "end" : lean > 0.25 ? "start" : "middle"} dominantBaseline="middle" className="nc-mono" style={{ fontSize: tall ? 11 : 12.5, fontWeight: i === stage ? 600 : 400, fill: "var(--color-black)", opacity: i === stage ? 1 : 0.5, textTransform: "uppercase" }}>
              {g.names ? `${pad2(i + 1)}  ${s.name}` : pad2(i + 1)}
            </text>
          );
        })}
        {BY_SPAN.map((p, k) => {
          const r = g.r0 + g.step * k;
          const on = onAt(p, stage), dim = who !== null && who !== p.id;
          const [fx, fy] = at(r, angle((p.from + 0.16) / N));
          return (
            <g key={p.id} onPointerEnter={(e) => e.pointerType === "mouse" && pick(p.id)} onPointerLeave={() => pick(null)} onClick={() => pick(who === p.id ? null : p.id)} style={{ cursor: "pointer", opacity: dim ? 0.25 : 1, transition: "opacity .3s ease-out" }}>
              <title>{`${say(p.name)} · ${say(p.role)}`}</title>
              <path d={arc(r, (p.from + 0.16) / N, (p.to + 0.84) / N)} fill="none" strokeLinecap="round" strokeWidth={g.sw} stroke={on || who === p.id ? CRAFT_COLOR[p.craft].bg : "var(--nc-ring)"} style={{ transition: "stroke .3s ease-out" }} />
              <circle cx={fx} cy={fy} r={g.face + (tall ? 1.5 : 2.5)} fill="#fff" />
              <clipPath id={`fan-${tall ? "t" : "w"}-${p.id}`}><circle cx={fx} cy={fy} r={g.face} /></clipPath>
              <g clipPath={`url(#fan-${tall ? "t" : "w"}-${p.id})`} style={{ filter: on || who === p.id ? undefined : "grayscale(1)" }}>
                <circle cx={fx} cy={fy} r={g.face} fill="#94938f" />
                {p.photo && <image href={photoUrl(p)} x={fx - g.face} y={fy - g.face} width={g.face * 2} height={g.face * 2} />}
              </g>
            </g>
          );
        })}
        <g style={{ transformOrigin: `${g.cx}px ${g.cy}px`, transform: `rotate(calc(var(--p) * ${g.turn * 180}deg))` }}>
          <line x1={at(g.r0 - g.sw, g.a0)[0]} y1={at(g.r0 - g.sw, g.a0)[1]} x2={at(rim + 4, g.a0)[0]} y2={at(rim + 4, g.a0)[1]} stroke={ORANGE} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <circle cx={at(rim + 4, g.a0)[0]} cy={at(rim + 4, g.a0)[1]} r={tall ? 4 : 6} fill={ORANGE} />
        </g>
      </svg>
      {!tall && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[5%] flex flex-col items-center text-center">
          {picked ? (
            <>
              <p className="nc-tight text-[clamp(1.1rem,2vw,1.9rem)] font-medium leading-tight">{say(picked.name)}</p>
              <p className="nc-mono mt-1.5 text-[10px] uppercase text-black/60">{say(picked.role)}</p>
            </>
          ) : (
            <>
              <p dir="ltr" className="nc-mono text-[11px] text-black/50">{pad2(stage + 1)} / {pad2(N)}</p>
              <p className="nc-tight mt-1 text-[clamp(1.3rem,2.6vw,2.4rem)] font-medium uppercase leading-none">{stages[stage].name}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Fan() {
  const { say, stages } = useTeam();
  const [stage, setStage] = useState(0);
  const [who, setWho] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // The fan stays put while a tall stretch of page scrolls by behind it; that stretch is what moves the hand.
  useNeedle(root, stages.length, setStage, "top 90px", "bottom bottom");
  return (
    <section className={WRAP}>
      <div className="mx-auto max-w-[1500px]">
        <div ref={root} data-in="" className="relative h-[330svh]" style={{ "--p": 0 } as CSSProperties}>
          <div className="sticky top-[78px] flex h-[calc(100svh-9.5rem)] flex-col justify-center gap-5 md:top-[90px] md:gap-6">
            <Line stage={stage} small />
            <FanChart tall={false} stage={stage} who={who} pick={setWho} className="max-md:hidden" />
            <FanChart tall stage={stage} who={who} pick={setWho} className="md:hidden" />
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-4 border-t pt-8 md:mt-16 md:grid-cols-4 md:gap-x-6 md:pt-10 xl:grid-cols-5" style={HAIR}>
          {BY_SPAN.map((p) => {
            const on = onAt(p, stage);
            return (
              <li key={p.id} onPointerEnter={(e) => e.pointerType === "mouse" && setWho(p.id)} onPointerLeave={() => setWho(null)} className={`flex min-w-0 items-center gap-3 transition-opacity duration-300 ${on || who === p.id ? "" : "opacity-45"}`}>
                <span className="nc-keep shrink-0 rounded-full p-[3px]" style={{ background: on || who === p.id ? CRAFT_COLOR[p.craft].bg : "var(--nc-ring)" }}><Photo person={p} round className="w-10 md:w-12" /></span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold leading-tight md:text-[16px]">{say(p.name)}</p>
                  <p className="nc-mono mt-1 truncate text-[9px] uppercase leading-none text-black/55 md:text-[10px]">{say(p.role)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Page ───────────────────────── */

const LOOKS = [Capsules, Bricks, Beads, Columns, Fan];

/** Review only: flips between the alternative layouts. Goes away with the looks that are not chosen. */
function Looks({ index }: { index: number }) {
  const { w } = useTeam();
  return (
    <nav aria-label={w.looks} dir="ltr" className="nc-keep fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0a0a0a] p-1.5 text-white shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)]">
      <span className="nc-mono px-3 text-[11px] uppercase text-white/60">{w.looks}</span>
      {LOOKS.map((_, i) => (
        <Link key={i} to="/team" search={{ look: i + 1 }} aria-current={i === index ? "page" : undefined} className={`nc-mono flex h-10 w-10 items-center justify-center rounded-full text-[12px] font-medium transition-colors duration-150 ${i === index ? "bg-white text-[#0a0a0a]" : "text-white hover:bg-white/15"}`}>{i + 1}</Link>
      ))}
    </nav>
  );
}

export function Body({ look = 1 }: { look?: number }) {
  const { t, isRTL } = useI18n();
  const { w } = useTeam();
  const root = useRef<HTMLDivElement>(null);
  const index = Math.min(LOOKS.length, Math.max(1, look)) - 1;
  const Look = LOOKS[index];

  // Arrival: the title rises and the head-count pops onto its shoulder, then the bars come in one after another.
  useEntrance(root, (tl) => {
    const el = root.current;
    const has = (q: string) => !!el?.querySelector(q);
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-big] .nc-rise > span", { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1.1, ease: "ncOut", stagger: 0.045 }, 0.1)
      .fromTo("[data-count]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.8)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.12 }, 0.6);
    if (has("[data-row]")) tl.fromTo("[data-row]", { autoAlpha: 0, x: isRTL ? 36 : -36 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "ncOut", stagger: 0.04 }, 0.8);
    if (has("[data-pop]")) tl.fromTo("[data-pop]", { autoAlpha: 0, y: -30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "ncOut", stagger: 0.04 }, 0.8);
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
      <Look />
      <Looks index={index} />
    </div>
  );
}

export default function TeamNew({ look = 1 }: { look?: number }) {
  return <Shell reach={2} scene="about"><Body key={look} look={look} /></Shell>;
}
