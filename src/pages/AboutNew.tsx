import { useRef } from "react";
import { useI18n } from "@/i18n";
import { CountUp, Lanes, PageHero, Pile, Pill, Shell, WordScrub } from "@/sections/home-new/Shell";
import { INK, ORANGE, PURPLE, SectionTag, Split, gsap, pad2, prefersReduced, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * About, in the new design: who we are, who we build for, what we have fixed, how we work,
 * what drives us. Same copy as the old About page (t.about), new layout and motion.
 */

const STATS = [[100, "+"], [15, "+"], [10, "+"]] as const;
const STAT_LOOK = [
  { bg: "var(--color-white)", fg: "var(--nc-ink)" },
  { bg: "var(--nc-ink)", fg: "var(--nc-paper)" },
  { bg: PURPLE, fg: "#ffffff" },
];
const WORD_COLOR = ["var(--nc-ink)", PURPLE, ORANGE];

function Body() {
  const { t, isRTL } = useI18n();
  const a = t.about;
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const dir = isRTL ? -1 : 1;
    // Who we work with: each giant word slides in from the side as its row arrives.
    gsap.utils.toArray<HTMLElement>("[data-word]", el).forEach((word, i) => {
      gsap.from(word, { xPercent: dir * -(18 + i * 8), opacity: 0.2, ease: "none", scrollTrigger: { trigger: word, start: "top 96%", end: "top 55%", scrub: 0.6 } });
    });
    // Challenges: the problem gets struck through once you have read it.
    gsap.utils.toArray<HTMLElement>("[data-strike]", el).forEach((line) => {
      gsap.fromTo(line, { backgroundSize: "0% 3px" }, { backgroundSize: "100% 3px", ease: "none", scrollTrigger: { trigger: line, start: "top 78%", end: "top 52%", scrub: 0.4 } });
    });
    // Process: the line fills and each step switches on as it is reached.
    const track = el.querySelector<HTMLElement>("[data-track]");
    if (track) {
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]", track);
      // The rail runs across on desktop and down the side on phones.
      const axis = window.innerWidth < 768 ? "scaleY" : "scaleX";
      gsap.fromTo("[data-fill]", { [axis]: 0 }, { [axis]: 1, ease: "none", scrollTrigger: { trigger: track, start: "top 78%", end: "bottom 62%", scrub: 0.5, onUpdate: (self) => steps.forEach((step, i) => { step.dataset.on = self.progress >= i / steps.length - 0.01 ? "1" : "0"; }) } });
    }
  }, { scope: root, dependencies: [isRTL], revertOnUpdate: true });

  const mission = [
    { label: a.mission.missionLabel, copy: a.mission.missionCopy, bg: PURPLE, fg: "#fff" },
    { label: a.mission.visionLabel, copy: a.mission.visionCopy, bg: ORANGE, fg: INK },
    { label: a.mission.purposeLabel, copy: a.mission.purposeCopy, bg: "var(--nc-ink)", fg: "var(--nc-paper)" },
  ];

  return (
    <div ref={root}>
      <PageHero crumb={t.nav.about} titleClass="max-w-[20ch] text-[clamp(2.4rem,5.6vw,5.6rem)] leading-[1.03]" title={<>{a.manifesto.lead} <span style={{ color: ORANGE }}>{a.manifesto.leadAccent}</span></>}>
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[0.8fr_1.2fr] md:items-end md:gap-14">
          <div className="nc-late">
            <p className="nc-mono text-[10px] uppercase text-black/55 md:text-xs">{a.manifesto.badge}</p>
            <p className="mt-4 max-w-[30rem] text-[15px] leading-snug text-black/75 md:text-[17px]">{a.manifesto.copy}</p>
          </div>
          <div className="nc-late grid grid-cols-3 gap-2.5 md:gap-4">
            {STATS.map(([value, suffix], i) => (
              <div key={i} className="flex aspect-[4/5] flex-col justify-between rounded-[22px] p-4 shadow-[0_24px_40px_-28px_rgba(0,0,0,.45)] md:aspect-[5/4] md:rounded-[28px] md:p-6" style={{ background: STAT_LOOK[i].bg, color: STAT_LOOK[i].fg }}>
                <span className="nc-mono text-[10px] opacity-60 md:text-[11px]">{pad2(i + 1)}</span>
                <span>
                  <CountUp value={value} suffix={suffix} className="nc-tight block text-[clamp(2.4rem,6vw,5.6rem)] font-medium leading-[0.9]" />
                  <span className="mt-2 block text-[12px] font-medium leading-tight opacity-80 md:text-[15px]">{a.manifesto.stats[i]}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </PageHero>

      <Lanes items={a.marquee} />

      {/* 01 Who we are */}
      <section className="relative z-10 px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[1fr_1fr] md:gap-20">
          <div>
            <div data-reveal=""><SectionTag n={1}>{a.whoWeAre.eyebrow}</SectionTag></div>
            <Split className="nc-tight mt-6 text-[clamp(2.4rem,4.8vw,4.6rem)] font-normal leading-[1.02]">{a.whoWeAre.title}</Split>
          </div>
          <div className="md:pt-16">
            <p data-reveal="" className="text-xl font-medium leading-snug md:text-[1.7rem] md:leading-[1.25]">{a.whoWeAre.copy1}</p>
            <p data-reveal="" className="mt-5 max-w-[32rem] text-[15px] leading-snug text-black/65 md:text-[17px]">{a.whoWeAre.copy2}</p>
            <ul data-reveal="" className="mt-8 flex flex-wrap gap-2">
              {a.whoWeAre.tags.map((tag, i) => (
                <li key={tag} className={`nc-mono rounded-full border px-4 py-2.5 text-[11px] font-medium uppercase md:text-xs ${i === 0 ? "border-transparent bg-black text-white" : "border-black/25"}`}>{tag}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 02 Who we work with */}
      <section className="relative z-10 px-6 py-16 md:px-12 md:py-24 [overflow-x:clip]">
        <div className="mx-auto max-w-[1400px]">
          <div data-reveal=""><SectionTag n={2}>{a.workWith.eyebrow}</SectionTag></div>
          <div className="mt-8 md:mt-12">
            {a.workWith.items.map((it, i) => (
              <article key={it.title} className="grid gap-4 border-t py-7 md:grid-cols-[1.25fr_0.75fr] md:items-center md:gap-12 md:py-10" style={{ borderColor: "var(--nc-hair)" }}>
                <h3 data-word="" className="nc-tight text-[clamp(3rem,10.5vw,10rem)] font-medium uppercase leading-[0.95]" style={{ color: WORD_COLOR[i], willChange: "transform" }}>{a.workWith.headingParts[i]}</h3>
                <div data-reveal="" className="flex gap-4">
                  <span className="nc-keep nc-mono flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-medium text-white" style={{ background: i === 2 ? ORANGE : i === 1 ? PURPLE : "#0a0a0a" }}>{pad2(i + 1)}</span>
                  <div>
                    <p className="text-lg font-medium leading-tight md:text-xl">{it.title}</p>
                    <p className="mt-2 max-w-[26rem] text-[15px] leading-snug text-black/65">{it.desc}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 Challenges we've solved */}
      <section className="relative z-10 px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1400px]">
          <div data-reveal=""><SectionTag n={3}>{a.challenges.heading}</SectionTag></div>
          <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
            {a.challenges.items.map((it, i) => (
              <article key={it.title} data-reveal="" className="flex min-h-[250px] flex-col justify-between rounded-[28px] bg-white p-6 shadow-[0_24px_40px_-28px_rgba(0,0,0,.4)] md:min-h-[340px] md:p-8">
                <div className="flex items-start justify-between">
                  <span className="nc-mono text-[11px] font-medium uppercase text-black/50">{pad2(i + 1)}</span>
                  <span aria-hidden="true" className="nc-keep flex h-9 w-9 items-center justify-center rounded-full text-sm text-white" style={{ background: ORANGE }}>✓</span>
                </div>
                <div>
                  <h3 className="nc-tight text-[1.9rem] font-medium leading-[1.08] md:text-[clamp(1.7rem,2.6vw,2.6rem)]">
                    {/* The strike is a background, so it follows the title onto a second line. */}
                    <span data-strike="" className="[box-decoration-break:clone] [-webkit-box-decoration-break:clone]" style={{ backgroundImage: `linear-gradient(${ORANGE},${ORANGE})`, backgroundRepeat: "no-repeat", backgroundPosition: isRTL ? "100% 58%" : "0% 58%", backgroundSize: "100% 3px" }}>{it.title}</span>
                  </h3>
                  <p className="mt-4 text-[15px] leading-snug text-black/70">{it.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 04 Process */}
      <section className="relative z-10 px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1400px]">
          <div data-reveal=""><SectionTag n={4}>{a.process.eyebrow}</SectionTag></div>
          <Split className="nc-tight mt-6 text-[clamp(3.2rem,9vw,8.4rem)] font-normal uppercase leading-[0.95]">{a.process.label}</Split>
          <div data-track="" className="relative mt-10 md:mt-16">
            {/* The rail: across the top on desktop, down the side on phones. */}
            <span aria-hidden="true" className="absolute start-[17px] top-0 h-full w-[3px] rounded-full md:start-0 md:top-[17px] md:h-[3px] md:w-full" style={{ background: "var(--nc-faint)" }} />
            <span data-fill="" aria-hidden="true" className="absolute start-[17px] top-0 h-full w-[3px] rounded-full md:start-0 md:top-[17px] md:h-[3px] md:w-full" style={{ background: ORANGE, transformOrigin: isRTL ? "100% 0%" : "0% 0%" }} />
            <ol className="relative grid gap-9 md:grid-cols-4 md:gap-8">
              {a.process.steps.map((step, i) => (
                <li key={step.label} data-step="" data-on="0" className="group flex gap-5 md:block">
                  <span className="nc-keep nc-mono flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--nc-ring)] bg-[var(--nc-paper)] text-[11px] font-medium transition-colors duration-300 group-data-[on=1]:border-transparent group-data-[on=1]:bg-[#FF6B35] group-data-[on=1]:text-white">{pad2(i + 1)}</span>
                  <div className="opacity-45 transition-opacity duration-500 group-data-[on=1]:opacity-100 md:mt-7">
                    <h3 className="nc-tight text-[1.7rem] font-medium uppercase leading-[1.05] md:text-[clamp(1.5rem,2.3vw,2.3rem)]">{step.label}</h3>
                    <p className="mt-3 max-w-[20rem] text-[15px] leading-snug text-black/70">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 05 Mission, vision, purpose */}
      <section className="relative z-10 px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1400px]">
          <div data-reveal="" className="mb-8 md:mb-12"><SectionTag n={5}>{a.mission.missionLabel} · {a.mission.visionLabel}</SectionTag></div>
          <Pile>
            {mission.map((m, i) => (
              <article key={m.label} className="nc-keep flex min-h-[330px] flex-col justify-between rounded-[30px] p-7 shadow-[0_-18px_40px_-26px_rgba(0,0,0,.5)] md:min-h-[420px] md:p-12" style={{ background: m.bg, color: m.fg }}>
                <div className="flex items-center justify-between">
                  <h3 className="nc-mono text-xs font-medium uppercase md:text-sm">{m.label}</h3>
                  <span aria-hidden="true" className="nc-mono text-[11px] opacity-60">{pad2(i + 1)} / 03</span>
                </div>
                <p className="nc-tight max-w-[22ch] text-[clamp(1.7rem,4.4vw,4.2rem)] font-medium leading-[1.06] md:max-w-[26ch]">{m.copy}</p>
              </article>
            ))}
          </Pile>
        </div>
      </section>

      {/* 06 Values */}
      <section className="relative z-10 px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div data-reveal=""><SectionTag n={6}>{a.values.eyebrow}</SectionTag></div>
              <Split className="nc-tight mt-6 text-[clamp(3rem,7.4vw,7rem)] font-normal uppercase leading-[0.95]">
                <span className="block">{a.values.headingTop}</span>
                <span className="block" style={{ color: PURPLE }}>{a.values.headingBottom}</span>
              </Split>
            </div>
          </div>
          <div data-reveal="" className="mt-10 grid overflow-hidden rounded-[30px] border md:mt-14 md:grid-cols-2" style={{ borderColor: "var(--nc-hair)" }}>
            {a.values.items.map((it, i) => (
              <article key={it.title} className="group relative overflow-hidden border-b p-7 last:border-b-0 md:p-10 md:[&:nth-child(n+3)]:border-b-0 md:[&:nth-child(odd)]:border-e" style={{ borderColor: "var(--nc-hair)" }}>
                {/* The fill grows out of the number on hover. */}
                <span aria-hidden="true" className="absolute start-7 top-7 h-10 w-10 scale-0 rounded-full bg-black transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[40] md:start-10 md:top-10" />
                <div className="relative transition-colors duration-500 group-hover:text-white">
                  <span className="nc-keep nc-mono flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-medium text-white" style={{ background: i % 2 ? PURPLE : ORANGE }}>{pad2(i + 1)}</span>
                  <h3 className="nc-tight mt-10 text-[2rem] font-medium leading-[1.05] md:mt-16 md:text-[clamp(2rem,3.4vw,3.4rem)]">{it.title}</h3>
                  <p className="mt-3 max-w-[26rem] text-[15px] leading-snug opacity-70 md:text-[17px]">{it.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 07 Why Shift Up */}
      <section className="relative z-10 px-6 pb-28 pt-16 md:px-12 md:pb-40 md:pt-24">
        <div className="mx-auto max-w-[1200px] text-center">
          <div data-reveal=""><SectionTag n={7}>{a.why.eyebrow}</SectionTag></div>
          <WordScrub className="nc-tight mt-8 text-[clamp(2rem,5.4vw,5rem)] font-medium leading-[1.1]">
            {a.why.statementLead} {a.why.statementQuote} {a.why.statementMid} {a.why.statementTail}
          </WordScrub>
          <p data-reveal="" className="nc-tight mt-5 text-[clamp(2.4rem,7vw,6.4rem)] font-medium leading-[1.05]"><Pill>{a.why.statementAccent}</Pill></p>
        </div>
      </section>
    </div>
  );
}

export default function AboutNew() {
  return <Shell reach={8}><Body /></Shell>;
}
