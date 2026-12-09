import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { BigTitle, Crumbs, Pill, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, ScrollTrigger, gsap, pad2, prefersReduced, to, useEntrance, useGSAP } from "@/sections/home-new/shared";
import { IDEAS, IDEAS_CSS, IDEA_LEDES } from "@/sections/team/ideas";
import { BACKDROP, Face, PEOPLE, Photo, type Person } from "@/sections/team/people";

/**
 * The Team page, in thirteen alternative layouts that share one set of people. `look` picks one.
 * Looks 1 to 5 (this file) show who is on your project at each of the seven stages:
 *   1 Crowd      a chart made of faces: one column per stage, a face for everyone on it
 *   2 Spotlight  a wall of portraits; the stage you are at keeps its people lit
 *   3 Chapters   the project told stage by stage, with who joins at each one
 *   4 Orbit      everyone circles the project; whoever is on the current stage steps in
 *   5 Ledger     a quiet timetable: one line per person across the stages they cover
 * Looks 6 to 13 are other ideas altogether and live in `src/sections/team/ideas.tsx`.
 * Once one is chosen, delete the others, the `look` switch and the `Looks` bar.
 */

// Arabic counts its nouns differently for 2, for 3 to 10, and for 11 and up.
const peopleAr = (n: number) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصان" : n <= 10 ? `${n} أشخاص` : `${n} شخصًا`);

const WORDS = {
  en: {
    crumb: "Team", title: "The team",
    ledes: [
      "One column per stage of a project, one face for everyone on it. Point at a face to follow that person through.",
      "Pick a stage, or just scroll. The people on your project at that stage stay lit.",
      "A project from first call to scale, stage by stage, and who joins the work at each one.",
      "Everyone circles the project. Whoever is on the current stage steps in closer.",
      "One line per person, across the stages they are on your project for.",
    ],
    at: "At", before: "", count: (n: number) => (n === 1 ? "1 person" : `${n} people`), after: "from our team are on your project.",
    hint: "Point at a face to follow one person through a project.", span: (a: string, b: string) => `On your project from ${a} to ${b}`,
    joins: "Joins", stages: "Stages", now: "On your project now", looks: "Look",
  },
  ar: {
    crumb: "الفريق", title: "الفريق",
    ledes: [
      "عمود لكل مرحلة من المشروع، ووجه لكل من يعمل فيها. أشِر إلى أي وجه لتتابع صاحبه عبر المراحل.",
      "اختر مرحلة أو واصل التمرير. من يعمل على مشروعك في تلك المرحلة يبقى مضيئًا.",
      "المشروع من أول مكالمة حتى التوسّع، مرحلة بمرحلة، ومن ينضم إلى العمل في كل واحدة.",
      "الجميع يدور حول المشروع، ومن يعمل في المرحلة الحالية يقترب إلى الداخل.",
      "سطر لكل شخص، يمتد على المراحل التي يعمل فيها على مشروعك.",
    ],
    at: "في مرحلة", before: "يعمل على مشروعك", count: peopleAr, after: "من فريقنا.",
    hint: "أشِر إلى أي وجه لتتابع صاحبه عبر مراحل المشروع.", span: (a: string, b: string) => `على مشروعك من ${a} إلى ${b}`,
    joins: "ينضم", stages: "المراحل", now: "على مشروعك الآن", looks: "شكل",
  },
};

function useTeam() {
  const { t, lang, isRTL } = useI18n();
  const ar = lang === "ar";
  return { w: WORDS[ar ? "ar" : "en"], say: (l: { en: string; ar: string }) => l[ar ? "ar" : "en"], stages: t.engine.stages, isRTL };
}

const onAt = (p: Person, stage: number) => p.from <= stage && stage <= p.to;
const crew = (stage: number) => PEOPLE.filter((p) => onAt(p, stage));

const TEAM_CSS = `
.nc ::selection{background:${PURPLE};color:#fff}
.nc .tm-node{transform:rotate(var(--a)) translateY(calc(var(--r) * -1)) rotate(calc(var(--a) * -1)) scale(var(--s));transition:transform .8s cubic-bezier(.2,.8,.2,1),opacity .5s ease-out,filter .5s ease-out}
@media (prefers-reduced-motion:reduce){.nc .tm-node{transition:none}}
`;
const HAIR: CSSProperties = { borderColor: "var(--nc-hair)" };
const GLASS: CSSProperties = { background: "color-mix(in srgb, var(--nc-paper) 80%, transparent)" };
const WRAP = "relative z-10 px-5 pb-24 pt-10 md:px-12 md:pb-36 md:pt-14";
const DIM = "opacity-30 grayscale";

/** The stage follows the scroll: passing `ref` top to bottom walks through all the stages. */
function useScrollStage(ref: RefObject<HTMLElement | null>, count: number, set: (stage: number) => void) {
  useGSAP(() => {
    if (!ref.current) return;
    ScrollTrigger.create({ trigger: ref.current, start: "top 62%", end: "bottom 78%", onUpdate: (self) => set(Math.min(count - 1, Math.floor(self.progress * count))) });
  }, { dependencies: [count] });
}

/** "At BUILD, 11 people from our team are on your project." */
function Line({ stage, className = "" }: { stage: number; className?: string }) {
  const { w, stages } = useTeam();
  return (
    <p data-in="" data-lede="" aria-live="polite" className={`nc-tight max-w-[26ch] text-[clamp(1.6rem,3.5vw,3.3rem)] font-medium leading-[1.25] ${className}`}>
      {w.at} <Pill>{stages[stage].name}</Pill> {w.before} <Pill color={ORANGE}>{w.count(crew(stage).length)}</Pill> {w.after}
    </p>
  );
}

function StagePicker({ stage, pick, column = false }: { stage: number; pick: (stage: number) => void; column?: boolean }) {
  const { w, stages } = useTeam();
  return (
    <div role="radiogroup" aria-label={w.stages} className={column ? "flex flex-col items-start gap-1.5" : "flex flex-wrap gap-1.5"}>
      {stages.map((s, i) => (
        <button key={s.name} type="button" role="radio" aria-checked={i === stage} onClick={() => pick(i)} className={`nc-mono flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase transition-colors duration-150 ${i === stage ? "nc-keep border-transparent bg-[#0a0a0a] text-white" : "border-black/15 text-black/60 hover:border-black/60 hover:text-black"}`}>
          <span dir="ltr" className="opacity-55">{pad2(i + 1)}</span>{s.name}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── 1 · Crowd ───────────────────────── */

function Crowd() {
  const { w, say, stages } = useTeam();
  const [who, setWho] = useState<string | null>(null);
  const person = PEOPLE.find((p) => p.id === who);
  return (
    <section className={WRAP}>
      <div className="mx-auto max-w-[1500px]">
        <div data-in="" data-lede="" aria-live="polite" className="sticky top-[70px] z-20 -mx-3 grid min-h-[8rem] items-end rounded-[28px] px-3 py-3 backdrop-blur-md md:top-[78px] md:min-h-[8.5rem]" style={GLASS}>
          {/* Both states share one cell, so the chart below never moves when a face is picked. */}
          <p aria-hidden={person ? true : undefined} className={`nc-tight col-start-1 row-start-1 max-w-[24ch] text-[clamp(1.6rem,3.5vw,3.3rem)] font-medium leading-[1.15] text-black/40 ${person ? "invisible" : ""}`}>{w.hint}</p>
          {person && (
            <div className="col-start-1 row-start-1 flex flex-col gap-2">
              <p className="nc-tight text-[clamp(1.6rem,3.5vw,3.3rem)] font-medium leading-[1.1]">{say(person.name)} <span className="text-black/40">{say(person.role)}</span></p>
              <p className="nc-mono text-[11px] uppercase text-black/60">{w.span(stages[person.from].name, stages[person.to].name)}</p>
            </div>
          )}
        </div>
        <ol onPointerLeave={() => setWho(null)} className="mt-8 grid grid-cols-7 items-end border-b md:mt-10" style={HAIR}>
          {stages.map((s, i) => (
            <li key={s.name} className="border-s px-0.5 md:px-2" style={HAIR}>
              <ul className="flex flex-wrap-reverse justify-center gap-1 pb-3 pt-6 md:gap-2.5 md:pb-5">
                {crew(i).map((p) => (
                  <li key={p.id}>
                    <button type="button" data-pop="" aria-label={say(p.name)} aria-pressed={who === p.id} onPointerEnter={() => setWho(p.id)} onFocus={() => setWho(p.id)} onClick={() => setWho(p.id)} className={`block cursor-pointer rounded-[28%] transition-[opacity,filter,scale] duration-300 ease-out ${who && who !== p.id ? DIM : ""} ${who === p.id ? "scale-[1.12]" : ""}`}>
                      <Photo person={p} className="w-[10.5vw] max-w-[52px] md:w-[clamp(52px,5.2vw,84px)] md:max-w-none" />
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <ol data-in="" className="grid grid-cols-7">
          {stages.map((s, i) => (
            <li key={s.name} className="flex flex-col items-start gap-2 border-s px-1.5 pt-3 md:px-3" style={HAIR}>
              <span dir="ltr" className="nc-mono text-[11px] text-black/45">{pad2(i + 1)}</span>
              <span className="nc-mono text-[11px] font-medium uppercase max-md:[writing-mode:vertical-rl]">{s.name}</span>
              <span dir="ltr" className="nc-tight text-[clamp(1.3rem,2.6vw,2.4rem)] font-medium leading-none">{crew(i).length}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 2 · Spotlight ───────────────────────── */

function Spotlight() {
  const { say, stages } = useTeam();
  const [stage, setStage] = useState(0);
  const wall = useRef<HTMLUListElement>(null);
  useScrollStage(wall, stages.length, setStage);
  return (
    <section className={WRAP}>
      <div className="mx-auto max-w-[1500px]">
        <Line stage={stage} />
        <div data-in="" className="sticky top-[70px] z-20 -mx-3 mt-8 rounded-[28px] p-3 backdrop-blur-md md:top-[78px]" style={GLASS}><StagePicker stage={stage} pick={setStage} /></div>
        <ul ref={wall} className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:gap-x-5 md:gap-y-10 lg:grid-cols-4 xl:grid-cols-5">
          {PEOPLE.map((p) => (
            <li key={p.id} data-in="" data-card="">
              <div className={`transition-[opacity,filter,scale] duration-500 ease-out ${onAt(p, stage) ? "" : `${DIM} scale-[.94]`}`}>
                <div className="nc-keep relative aspect-[4/5] overflow-hidden rounded-[28px]" style={{ background: BACKDROP }}>
                  <Face person={p} className="absolute inset-x-0 bottom-0 w-full" />
                  <span dir="ltr" className="nc-mono absolute start-3 top-3 rounded-full bg-white px-2.5 py-1.5 text-[10px] font-medium leading-none text-[#0a0a0a]">{pad2(p.from + 1)} – {pad2(p.to + 1)}</span>
                </div>
                <h2 className="mt-3 text-[17px] font-semibold leading-tight md:text-[19px]">{say(p.name)}</h2>
                <p className="nc-mono mt-1.5 text-[10px] uppercase leading-snug text-black/55">{say(p.role)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 3 · Chapters ───────────────────────── */

function Chapters() {
  const { w, say, stages } = useTeam();
  return (
    <section className={WRAP}>
      <ol className="mx-auto max-w-[1500px] border-b" style={HAIR}>
        {stages.map((s, i) => (
          <li key={s.name} data-in="" data-chapter="" className="grid gap-x-12 gap-y-7 border-t py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-14" style={HAIR}>
            <div>
              <p className="nc-mono flex items-center gap-3 text-[11px] uppercase text-black/50"><span dir="ltr">{pad2(i + 1)} / {pad2(stages.length)}</span><span className="text-black">{w.count(crew(i).length)}</span></p>
              <h2 className="nc-tight mt-3 text-[clamp(2.4rem,6.4vw,6rem)] font-medium uppercase leading-[0.95]">{s.name}</h2>
              <p className="mt-4 max-w-[27rem] text-[15px] leading-snug text-black/65 md:text-[17px]">{s.desc}</p>
            </div>
            <ul className="flex flex-wrap content-start gap-2.5 md:pt-8">
              {crew(i).map((p) => {
                const joins = p.from === i;
                return (
                  <li key={p.id} className={`flex items-center gap-3 rounded-full border py-1.5 pe-5 ps-1.5 ${joins ? "nc-keep border-transparent bg-[#0a0a0a] text-white" : "border-black/15"}`}>
                    <Photo person={p} round className="w-12 shrink-0 md:w-14" />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold leading-tight md:text-[16px]">{say(p.name)}</span>
                      <span className="nc-mono mt-1 block text-[9px] uppercase leading-none opacity-60">{say(p.role)}</span>
                    </span>
                    {joins && <span className="nc-mono ms-1 rounded-full px-2 py-1.5 text-[9px] font-medium uppercase leading-none text-[#0a0a0a]" style={{ background: ORANGE }}>{w.joins}</span>}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ───────────────────────── 4 · Orbit ───────────────────────── */

function Orbit() {
  const { w, say, stages } = useTeam();
  const [stage, setStage] = useState(0);
  const [hands, setHands] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Until someone picks a stage themselves, the project keeps moving on its own while it is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el || hands || prefersReduced()) return;
    let seen = false;
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }, { threshold: 0.35 });
    watch.observe(el);
    const tick = window.setInterval(() => { if (seen) setStage((now) => (now + 1) % stages.length); }, 2600);
    return () => { watch.disconnect(); window.clearInterval(tick); };
  }, [hands, stages.length]);

  const pick = (i: number) => { setHands(true); setStage(i); };
  return (
    <section className={WRAP}>
      <div ref={root} className="mx-auto grid max-w-[1500px] items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div data-in="" className="relative mx-auto aspect-square w-full max-w-[760px]" style={{ containerType: "inline-size" }}>
          <span aria-hidden="true" className="absolute inset-[4cqw] rounded-full border border-dashed" style={HAIR} />
          <span aria-hidden="true" className="absolute inset-[21cqw] rounded-full border" style={HAIR} />
          <div aria-live="polite" className="absolute inset-0 flex flex-col items-center justify-center gap-[1.6cqw] text-center">
            <span dir="ltr" className="nc-mono text-[max(10px,1.6cqw)] text-black/50">{pad2(stage + 1)} / {pad2(stages.length)}</span>
            <span className="nc-tight text-[5.6cqw] font-medium uppercase leading-none">{stages[stage].name}</span>
            <span className="nc-tight text-[max(13px,2.6cqw)] font-medium leading-none"><Pill color={ORANGE}>{w.count(crew(stage).length)}</Pill></span>
          </div>
          {PEOPLE.map((p, i) => {
            const on = onAt(p, stage);
            return (
              <div key={p.id} className={`tm-node absolute left-1/2 top-1/2 -ml-[6cqw] -mt-[6cqw] w-[12cqw] ${on ? "z-10" : "opacity-55 grayscale"}`} style={{ "--a": `${(i * 360) / PEOPLE.length}deg`, "--r": on ? "29cqw" : "46cqw", "--s": on ? 1 : 0.58 } as CSSProperties}>
                <Photo person={p} round className="w-full" style={{ boxShadow: on ? "0 0 0 0.5cqw #fff, 0 1.6cqw 2.4cqw -0.8cqw rgba(0,0,0,.4)" : undefined }} />
              </div>
            );
          })}
        </div>
        <div data-in="">
          <StagePicker stage={stage} pick={pick} column />
          <p className="nc-mono mt-8 text-[11px] uppercase text-black/50">{w.now}</p>
          <ul className="mt-3 border-b" style={HAIR}>
            {crew(stage).map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-4 border-t py-2" style={HAIR}>
                <span className="text-[15px] font-semibold leading-tight">{say(p.name)}</span>
                <span className="nc-mono shrink-0 text-[10px] uppercase text-black/55">{say(p.role)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 5 · Ledger ───────────────────────── */

function Ledger() {
  const { say, stages } = useTeam();
  const [stage, setStage] = useState(0);
  const table = useRef<HTMLDivElement>(null);
  useScrollStage(table, stages.length, setStage);
  const cols: CSSProperties = { gridTemplateColumns: `clamp(9.5rem, 30%, 24rem) repeat(${stages.length}, minmax(0, 1fr))` };
  return (
    <section className={WRAP}>
      <div className="mx-auto max-w-[1500px]">
        <Line stage={stage} />
        <div ref={table} data-in="" className="relative mt-10 md:mt-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid" style={cols}>
            <span className="nc-keep rounded-[22px] transition-[grid-column] duration-300" style={{ gridColumn: stage + 2, background: `color-mix(in srgb, ${PURPLE} 13%, transparent)` }} />
          </div>
          <div className="sticky top-[70px] z-20 grid items-end rounded-b-2xl backdrop-blur-md md:top-[78px]" style={{ ...cols, ...GLASS }}>
            <span />
            {stages.map((s, i) => (
              <button key={s.name} type="button" aria-pressed={i === stage} onClick={() => setStage(i)} className="flex min-h-11 cursor-pointer flex-col items-center gap-1.5 px-0.5 py-3">
                <span dir="ltr" className={`nc-mono text-[11px] ${i === stage ? "font-medium text-black" : "text-black/45"}`}>{pad2(i + 1)}</span>
                <span className={`nc-mono hidden text-[10px] font-medium uppercase lg:block ${i === stage ? "text-black" : "text-black/55"}`}>{s.name}</span>
              </button>
            ))}
          </div>
          <ul className="relative border-b" style={HAIR}>
            {PEOPLE.map((p) => {
              const on = onAt(p, stage);
              return (
                <li key={p.id} data-row="" className="grid items-stretch border-t" style={{ ...cols, ...HAIR }}>
                  <div className={`flex min-w-0 items-center gap-3 py-2.5 pe-3 transition-opacity duration-300 md:gap-4 md:py-3 ${on ? "" : "opacity-45"}`}>
                    <Photo person={p} round className={`w-10 shrink-0 transition-[filter] duration-300 md:w-14 ${on ? "" : "grayscale"}`} />
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold leading-tight md:truncate md:text-[18px]">{say(p.name)}</p>
                      <p className="nc-mono mt-1 truncate text-[9px] uppercase leading-none text-black/55 md:text-[10px]">{say(p.role)}</p>
                    </div>
                  </div>
                  {stages.map((s, i) => (
                    <span key={s.name} aria-hidden="true" className="relative">
                      {onAt(p, i) && (
                        <>
                          <span className={`absolute top-1/2 h-[3px] -translate-y-1/2 bg-black ${i === p.from ? "start-1/2" : "start-0"} ${i === p.to ? "end-1/2" : "end-0"}`} />
                          <span className={`nc-keep absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[scale,background-color] duration-300 md:h-3.5 md:w-3.5 ${i === stage ? "scale-[1.5]" : ""}`} style={{ background: i === stage ? PURPLE : "var(--nc-ink)" }} />
                        </>
                      )}
                    </span>
                  ))}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Page ───────────────────────── */

const LOOKS = [Crowd, Spotlight, Chapters, Orbit, Ledger, ...IDEAS];

/** Review only: flips between the alternative layouts. Goes away with the looks that are not chosen. */
function Looks({ index }: { index: number }) {
  const { w } = useTeam();
  const bar = useRef<HTMLElement>(null);
  // Thirteen numbers do not fit a phone, so the bar scrolls sideways and starts on the current one.
  useEffect(() => {
    const now = bar.current?.querySelector<HTMLElement>("[aria-current]");
    if (bar.current && now) bar.current.scrollLeft = now.offsetLeft - bar.current.clientWidth / 2 + now.offsetWidth / 2;
  }, [index]);
  return (
    <nav ref={bar} aria-label={w.looks} dir="ltr" className="nc-keep fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-9rem)] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-full bg-[#0a0a0a] p-1.5 text-white shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)] [scrollbar-width:none] md:max-w-none">
      <span className="nc-mono px-3 text-[11px] uppercase text-white/60">{w.looks}</span>
      {LOOKS.map((_, i) => (
        <Link key={i} to="/team" search={{ look: i + 1 }} aria-current={i === index ? "page" : undefined} className={`nc-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-medium transition-colors duration-150 ${i === index ? "bg-white text-[#0a0a0a]" : "text-white hover:bg-white/15"}`}>{i + 1}</Link>
      ))}
    </nav>
  );
}

export function Body({ look = 1 }: { look?: number }) {
  const { t, lang, isRTL } = useI18n();
  const { w } = useTeam();
  const ledes = [...w.ledes, ...IDEA_LEDES[lang === "ar" ? "ar" : "en"]];
  const root = useRef<HTMLDivElement>(null);
  const index = Math.min(LOOKS.length, Math.max(1, look)) - 1;
  const Look = LOOKS[index];

  // Arrival: the title rises and the head-count pops onto its shoulder, then each layout brings its own pieces in.
  useEntrance(root, (tl) => {
    const el = root.current;
    const has = (q: string) => !!el?.querySelector(q);
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-big] .nc-rise > span", { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1.1, ease: "ncOut", stagger: 0.045 }, 0.1)
      .fromTo("[data-count]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.8)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.12 }, 0.6);
    if (has("[data-pop]")) tl.fromTo("[data-pop]", { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(2)", stagger: 0.018, clearProps: "scale" }, 0.8);
    if (has("[data-card]")) tl.fromTo("[data-card]", { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.05 }, 0.8);
    if (has("[data-row]")) tl.fromTo("[data-row]", { autoAlpha: 0, x: isRTL ? 36 : -36 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "ncOut", stagger: 0.04 }, 0.8);
  });

  return (
    <div ref={root}>
      <style>{TEAM_CSS + IDEAS_CSS}</style>
      <section className="relative z-10 px-5 pt-28 md:px-12 md:pt-40">
        <div className="mx-auto flex max-w-[1500px] flex-col">
          <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: w.crumb }]} />
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mt-7">
            <BigTitle text={w.title} count={pad2(PEOPLE.length)} className={isRTL ? "text-[clamp(3.6rem,12vw,12rem)] !leading-[1.25]" : "text-[clamp(3.2rem,11.5vw,12.5rem)]"} />
            <p data-in="" data-lede="" className="max-w-[25rem] pb-2 text-[15px] leading-snug text-black/70 md:pb-5 md:text-[17px]">{ledes[index]}</p>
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
