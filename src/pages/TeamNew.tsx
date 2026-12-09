import { useRef, useState, type CSSProperties } from "react";
import { useI18n } from "@/i18n";
import { BigTitle, Crumbs, Pill, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, gsap, pad2, prefersReduced, to, useEntrance, useGSAP } from "@/sections/home-new/shared";
import { CRAFT_COLOR, PEOPLE, Photo } from "@/sections/team/people";

/**
 * The Team page: the seven project stages across the top, one bar per person spanning the stages they are
 * on a project for. Scrolling walks a needle across the stages and lights up who is beside you at each one.
 */

// Arabic counts its nouns differently for 2, for 3 to 10, and for 11 and up.
const peopleAr = (n: number) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصان" : n <= 10 ? `${n} أشخاص` : `${n} شخصًا`);

const WORDS = {
  en: {
    crumb: "Team", title: "The team",
    lede: "Scroll through a project from first call to scale, and see who is beside you at each stage.",
    at: "At", count: (n: number) => (n === 1 ? "1 person" : `${n} people`), after: "from our team are on your project.", before: "",
  },
  ar: {
    crumb: "الفريق", title: "الفريق",
    lede: "تصفّح رحلة المشروع من أول مكالمة حتى التوسّع، واعرف من يكون بجانبك في كل مرحلة.",
    at: "في مرحلة", count: peopleAr, after: "من فريقنا.", before: "يعمل على مشروعك",
  },
};

const TEAM_CSS = `.nc ::selection{background:${PURPLE};color:#fff}`;
const HAIR: CSSProperties = { borderColor: "var(--nc-hair)" };

function Track() {
  const { t, lang, isRTL } = useI18n();
  const ar = lang === "ar";
  const w = WORDS[ar ? "ar" : "en"];
  const stages = t.engine.stages;
  const N = stages.length;
  const [stage, setStage] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const here = PEOPLE.filter((p) => p.from <= stage && stage <= p.to).length;

  // Scrolling past the chart walks an orange needle across the stages; the stage it is in decides who lights up.
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const state = { p: 0 };
    let current = 0;
    gsap.to(state, {
      p: 0.999, ease: "none",
      scrollTrigger: { trigger: el, start: "top 55%", end: "bottom 86%", scrub: prefersReduced() ? true : 0.5 },
      onUpdate: () => {
        el.style.setProperty("--p", String(state.p));
        // Where the chart is wider than the screen, it pans sideways so the needle stays in view.
        const box = scroller.current;
        if (box && box.scrollWidth > box.clientWidth) box.scrollLeft = (isRTL ? -1 : 1) * state.p * (box.scrollWidth - box.clientWidth);
        const next = Math.floor(state.p * N);
        if (next !== current) { current = next; setStage(next); }
      },
    });
  }, { scope: root, dependencies: [N, isRTL] });

  const jump = (i: number) => { root.current?.style.setProperty("--p", String((i + 0.5) / N)); setStage(i); };
  const cols: CSSProperties = { gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` };
  const needle: CSSProperties = { insetInlineStart: "calc(var(--p) * 100%)", background: ORANGE };
  return (
    <section className="relative z-10 px-5 pb-24 pt-10 md:px-12 md:pb-36 md:pt-14">
      <div className="mx-auto max-w-[1500px]">
        <p data-in="" data-lede="" aria-live="polite" className="nc-tight max-w-[26ch] text-[clamp(1.7rem,3.7vw,3.5rem)] font-medium leading-[1.25]">
          {w.at} <Pill>{stages[stage].name}</Pill> {w.before} <Pill color={ORANGE}>{w.count(here)}</Pill> {w.after}
        </p>
        <div ref={scroller} data-in="" data-chart="" className="mt-10 overflow-x-auto pb-2 md:mt-14 lg:overflow-visible">
          <div ref={root} className="relative min-w-[1040px]" style={{ "--p": 0 } as CSSProperties}>
            {/* The stage names stay in view while the long chart scrolls under them. */}
            <div className="z-20 lg:sticky lg:top-[78px]">
              <div className="relative grid rounded-b-2xl lg:backdrop-blur-md" style={{ ...cols, background: "color-mix(in srgb, var(--nc-paper) 78%, transparent)" }}>
                {stages.map((s, i) => (
                  <button key={s.name} type="button" aria-pressed={i === stage} onClick={() => jump(i)} className="flex cursor-pointer flex-col items-start gap-2 border-s px-3 pb-4 pt-2 text-start" style={HAIR}>
                    <span dir="ltr" className="nc-mono text-[11px] text-black/45">{pad2(i + 1)}</span>
                    <span className={`nc-mono rounded-full px-2.5 py-1.5 text-[11px] font-medium uppercase leading-none transition-colors duration-200 ${i === stage ? "nc-keep bg-[#0a0a0a] text-white" : "text-black/60"}`}>{s.name}</span>
                  </button>
                ))}
                <span aria-hidden="true" className="nc-keep pointer-events-none absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full rtl:translate-x-1/2" style={needle} />
              </div>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid" style={cols}>{stages.map((s) => <span key={s.name} className="border-s" style={HAIR} />)}</div>
            <ul className="relative grid gap-y-5 pb-3 pt-7 md:gap-y-6">
              {PEOPLE.map((p) => {
                const on = p.from <= stage && stage <= p.to;
                const color = CRAFT_COLOR[p.craft];
                return (
                  <li key={p.id} data-row="" className="grid" style={cols}>
                    <div className={`group flex h-[68px] rounded-full transition-colors duration-300 md:h-[76px] ${on ? "nc-keep" : ""}`} style={{ gridColumn: `${p.from + 1} / ${p.to + 2}`, ...(on ? { background: color.bg, color: color.on } : { background: "var(--nc-faint)" }) }}>
                      {/* The face and name ride along the bar, so a long bar is never anonymous once the chart has panned. */}
                      <div className="sticky start-0 flex min-w-0 items-center gap-4 pe-6 ps-1.5">
                        <Photo person={p} className="w-[72px] shrink-0 transition-transform duration-300 ease-out group-hover:z-10 group-hover:scale-[1.4] md:w-[84px] ltr:origin-bottom-right rtl:origin-bottom-left" style={{ rotate: isRTL ? "5deg" : "-5deg", marginBottom: 6 }} />
                        <div className={`min-w-0 transition-opacity duration-300 ${on ? "" : "opacity-60"}`}>
                          <p className="truncate text-[17px] font-semibold leading-tight md:text-[19px]">{p.name[ar ? "ar" : "en"]}</p>
                          <p className="nc-mono mt-1.5 truncate text-[10px] uppercase leading-none opacity-75">{p.role[ar ? "ar" : "en"]}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <span aria-hidden="true" className="nc-keep pointer-events-none absolute bottom-0 top-0 w-[2px] -translate-x-1/2 rtl:translate-x-1/2" style={needle} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Body() {
  const { t, isRTL } = useI18n();
  const w = WORDS[isRTL ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);

  // Arrival: the title rises and the head-count pops onto its shoulder, then the bars slide in one after another.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-big] .nc-rise > span", { yPercent: 125, y: 0 }, { yPercent: 0, duration: 1.1, ease: "ncOut", stagger: 0.045 }, 0.1)
      .fromTo("[data-count]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.8)
      .fromTo("[data-lede]", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.12 }, 0.6)
      .fromTo("[data-row]", { autoAlpha: 0, x: isRTL ? 40 : -40 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "ncOut", stagger: 0.05 }, 0.8);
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
