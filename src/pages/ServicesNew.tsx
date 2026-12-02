import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { Faq } from "@/sections/home-new/sections";
import { Lanes, Shell } from "@/sections/home-new/Shell";
import { INK, ORANGE, PURPLE, Rise, ScrollTrigger, SectionTag, Split, YELLOW, gsap, pad2, prefersReduced, to, useCopy, useEntrance, useGSAP, useParallax, useReveal } from "@/sections/home-new/shared";

/**
 * Services, told the way a product page sells itself: a centred claim over three loose cards of facts,
 * a pinned stage that walks through who we build for (one small interface sketch per audience), a sentence
 * you complete with two steppers, the ten services as a wall of colour cards, and one dark closing card.
 * Same copy as the old page (t.servicesPage).
 */

const WORDS = {
  en: { who: "Who we build for", live: "Live", team: "One team", always: "Always on", product: "Your product", reply: "Reply time", see: "See who we build for", need: "We need", then: "Then this is where we start", go: "Start this project", mix: "Build your own mix", of: "of" },
  ar: { who: "لمن نبني", live: "مباشر", team: "فريق واحد", always: "دائمًا", product: "منتجك", reply: "زمن الردّ", see: "اعرف لمن نبني", need: "نحتاج", then: "إذن نبدأ من هنا", go: "ابدأ هذا المشروع", mix: "كوّن طلبك", of: "من" },
};

/** A small tab riding on a card's top edge, the way a folder is labelled. */
function Tab({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={`nc-keep nc-mono absolute -top-3.5 flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[10px] font-medium uppercase shadow-[0_8px_16px_-8px_rgba(0,0,0,.5)] ${className}`} style={style}>{children}</span>;
}

/** Four interface sketches, one per audience: a course player, an app, a dashboard, a set of building blocks. */
function Mock({ i }: { i: number }) {
  const bar = "rounded-full bg-white/15";
  if (i === 0) return (
    <div className="grid h-full grid-cols-[0.8fr_1.3fr] gap-3">
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((n) => <div key={n} data-mock="" className="flex items-center gap-2 rounded-xl p-2.5" style={{ background: n === 1 ? ORANGE : "rgba(255,255,255,.08)" }}><span className="h-6 w-6 shrink-0 rounded-md bg-white/25" /><span className={`h-1.5 flex-1 ${bar}`} /></div>)}
      </div>
      <div className="flex flex-col gap-3">
        <div data-mock="" className="relative flex-1 rounded-2xl" style={{ background: PURPLE }}><span className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" /><span className="absolute left-1/2 top-1/2 -ml-1 -mt-2 border-y-8 border-l-[13px] border-y-transparent border-l-black" /></div>
        <div data-mock="" className="h-2 overflow-hidden rounded-full bg-white/15"><span data-grow="" className="block h-full w-[62%] origin-left rounded-full" style={{ background: ORANGE }} /></div>
        <div data-mock="" className="flex gap-2"><span className={`h-2 w-1/2 ${bar}`} /><span className={`h-2 w-1/4 ${bar}`} /></div>
      </div>
    </div>
  );
  if (i === 1) return (
    <div className="relative mx-auto flex h-full w-full items-center justify-center">
      <div data-mock="" className="flex h-full max-h-[320px] w-[46%] flex-col gap-2 rounded-[26px] border-2 border-white/25 bg-white/[0.06] p-2.5">
        <span className="mx-auto h-1.5 w-10 rounded-full bg-white/30" />
        <span className="h-[34%] rounded-2xl" style={{ background: PURPLE }} />
        <span className={`h-2 w-2/3 ${bar}`} /><span className={`h-2 w-1/2 ${bar}`} />
        <span className="mt-auto h-9 rounded-full" style={{ background: ORANGE }} />
      </div>
      <span data-mock="" className="nc-mono absolute end-[4%] top-[12%] rotate-6 rounded-full bg-white px-3 py-1.5 text-[10px] font-medium uppercase text-black">MVP v1.0</span>
      <span data-mock="" className="absolute bottom-[12%] start-[5%] flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl text-2xl text-white" style={{ background: ORANGE }}>↑</span>
    </div>
  );
  if (i === 2) return (
    <div className="flex h-full flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {[PURPLE, "rgba(255,255,255,.08)", "rgba(255,255,255,.08)"].map((bg, n) => <div key={n} data-mock="" className="rounded-xl p-3" style={{ background: bg }}><span className={`block h-1.5 w-1/2 ${bar}`} /><span className="mt-3 block h-4 w-2/3 rounded-md bg-white/80" /></div>)}
      </div>
      <div data-mock="" className="flex flex-1 items-end gap-2 rounded-2xl bg-white/[0.06] p-3">
        {[38, 56, 44, 72, 60, 86, 100].map((h, n) => <span key={n} data-grow="" className="flex-1 origin-bottom rounded-md" style={{ height: `${h}%`, background: n === 6 ? ORANGE : "rgba(255,255,255,.22)" }} />)}
      </div>
    </div>
  );
  return (
    <div className="grid h-full grid-cols-2 gap-3">
      {["AR", "VR", "AI", "+"].map((label, n) => <div key={label} data-mock="" className="nc-tight flex items-center justify-center rounded-2xl text-4xl font-medium" style={{ background: [PURPLE, "rgba(255,255,255,.08)", "rgba(255,255,255,.08)", ORANGE][n], rotate: `${[-3, 2, -2, 4][n]}deg` }}>{label}</div>)}
    </div>
  );
}

/** A word you can step through: ‹ value ›. The value rolls when it changes. */
function Stepper({ value, onStep, color, prev, next }: { value: string; onStep: (by: number) => void; color: string; prev: string; next: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const dirRef = useRef(1);
  useGSAP(() => { if (!prefersReduced()) gsap.fromTo(text.current, { yPercent: dirRef.current * 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "ncOut" }); }, { dependencies: [value] });
  const step = (by: number) => { dirRef.current = by; onStep(by); };
  const btn = "flex h-[0.72em] w-[0.72em] shrink-0 cursor-pointer items-center justify-center !rounded-full bg-white/20 text-[0.36em] text-white transition-colors duration-200 hover:bg-white/40 rtl:-scale-x-100";
  return (
    <span className="nc-keep my-[0.08em] inline-flex max-w-full items-center gap-[0.22em] rounded-full px-[0.2em] py-[0.08em] align-middle text-white" style={{ background: color }}>
      <button type="button" onClick={() => step(-1)} aria-label={prev} className={btn}>←</button>
      <span className="overflow-hidden"><span ref={text} aria-live="polite" className="block whitespace-nowrap px-[0.1em]">{value}</span></span>
      <button type="button" onClick={() => step(1)} aria-label={next} className={btn}>→</button>
    </span>
  );
}

function Body() {
  const { t, isRTL, lang } = useI18n();
  const c = useCopy();
  const p = t.servicesPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [who, setWho] = useState(1);
  const [what, setWhat] = useState(1);
  useReveal(root);
  useParallax(hero);

  const audiences = p.audiences;
  const core = p.core.items;
  const n = audiences.length;

  // The stage is pinned by position: sticky; scrolling through it only decides which audience is up.
  useGSAP(() => {
    const el = stage.current;
    if (!el || window.innerWidth < 1024) return;
    const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.999))) });
    return () => st.kill();
  }, { dependencies: [n] });
  // Each change redraws the sketch and swaps the copy beside it.
  useGSAP(() => {
    const el = stage.current;
    if (!el || prefersReduced()) return;
    gsap.fromTo(el.querySelectorAll("[data-stage] [data-mock]"), { autoAlpha: 0, y: 26, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.6)", stagger: 0.05, overwrite: true });
    gsap.fromTo(el.querySelectorAll("[data-stage] [data-grow]"), { scale: 0 }, { scale: 1, duration: 0.8, ease: "ncOut", stagger: 0.05, delay: 0.15, overwrite: true });
    gsap.fromTo(el.querySelectorAll("[data-stage] [data-swap]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "ncOut", stagger: 0.05, overwrite: true });
  }, { dependencies: [active, lang] });

  // Closing card: its two rings open up while the card scrolls into place.
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-ring]", root.current).forEach((ring, i) => {
      // GSAP takes over the centring too, so it is given in percent and keeps working when the card resizes.
      gsap.set(ring, { translate: "none", xPercent: -50, yPercent: -50, x: 0, y: 0 });
      gsap.fromTo(ring, { scale: 0.5 - i * 0.14, opacity: 0 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: ring.parentElement, start: "top bottom", end: "center 55%", scrub: 0.6 } });
    });
  }, { scope: root });

  const jump = (i: number) => {
    const el = stage.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight);
    if (prefersReduced()) window.scrollTo(0, top); else gsap.to(window, { scrollTo: top, duration: 0.9, ease: "power3.inOut" });
  };

  // Arrival: the claim rises, its last word pops into its pill, the buttons pop, and the three cards come up from below.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-eyebrow]", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("h1 .nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1.05, ease: "ncOut", stagger: 0.035 }, 0.15)
      .fromTo("[data-word-pill]", { scale: 0.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(1.9)" }, 0.5)
      .fromTo("[data-sub]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut" }, 0.8)
      .fromTo("[data-cta]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.65, ease: "back.out(2.2)", stagger: 0.1 }, 0.95)
      .fromTo("[data-card]", { autoAlpha: 0, y: 260, rotation: (i: number) => [-18, 0, 18][i] }, { autoAlpha: 1, y: 0, rotation: 0, duration: 1.3, ease: "ncOut", stagger: 0.12 }, 0.75);
  });

  const words = p.heroWords;
  const a = audiences[active];
  const tilt = (deg: number) => `${isRTL ? -deg : deg}deg`;
  const closing = p.finalCta.heading.trim().split(/\s+/);
  const closingLast = closing.pop();
  const TONES = [
    { cls: "bg-white text-black", style: undefined },
    { cls: "nc-keep bg-black text-white", style: undefined },
    { cls: "nc-keep text-white", style: { background: PURPLE } },
    { cls: "nc-keep text-white", style: { background: ORANGE } },
    { cls: "nc-keep text-black", style: { background: YELLOW } },
  ];

  return (
    <div ref={root}>
      {/* Hero */}
      <section ref={hero} className="relative z-10 overflow-hidden px-5 pt-32 md:px-12 md:pt-44">
        <div className="mx-auto max-w-[1100px] text-center">
          <p data-in="" data-eyebrow="" className="nc-mono text-[10px] font-medium uppercase text-black/55 md:text-xs">{p.heroLabel}</p>
          <h1 className={`nc-tight mt-5 font-medium leading-[1] ${isRTL ? "text-[clamp(2.8rem,8vw,7.6rem)] !leading-[1.3]" : "text-[clamp(3rem,9vw,8.6rem)]"}`}>
            {words.map((word, i) => (
              <span key={word}>{i === words.length - 1 ? <span data-word-pill="" className="nc-keep inline-block rounded-full px-[0.24em] pb-[0.03em] text-white" style={{ background: ORANGE }}><Rise text={word} /></span> : <Rise text={word} />}{i < words.length - 1 ? " " : ""}</span>
            ))}
          </h1>
          <p data-in="" data-sub="" className="mx-auto mt-6 max-w-[34rem] text-[15px] leading-snug text-black/70 md:text-[17px]">{p.heroSub}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <Link data-in="" data-cta="" href={to("/contact")} className="nc-keep group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full pe-1.5 ps-5 text-sm font-medium text-white" style={{ background: ORANGE }}>
              {c.start}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
            </Link>
            <a data-in="" data-cta="" href="#audiences" onClick={(e) => { e.preventDefault(); const el = document.getElementById("audiences"); if (el) gsap.to(window, { scrollTo: el, duration: prefersReduced() ? 0 : 1, ease: "power3.inOut" }); }} className="inline-flex h-12 cursor-pointer items-center rounded-full bg-black px-6 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.04]">{w.see}</a>
          </div>
        </div>
        {/* Three loose cards of facts */}
        <div className="relative mx-auto mt-14 grid max-w-[1180px] grid-cols-2 items-end gap-3 md:mt-20 md:grid-cols-[1.15fr_1fr_1.15fr] md:gap-8">
          <div data-in="" data-card="" className="max-md:col-span-2">
            <div data-par="-30" className="nc-keep relative rounded-t-[28px] p-6 pb-10 text-white md:rounded-t-[34px] md:p-8 md:pb-14" style={{ background: ORANGE, rotate: tilt(-5), transformOrigin: "50% 100%" }}>
              <Tab className="end-6 bg-black text-white"><span className="h-1.5 w-1.5 rounded-full" style={{ background: "#3ddc84" }} />{w.live}</Tab>
              <p className="nc-mono text-[10px] font-medium uppercase md:text-[11px]">{w.product}</p>
              <p className="nc-tight mt-10 text-[2.6rem] font-medium leading-none md:mt-16 md:text-[3.4rem]">{t.nav.services}</p>
              <p className="mt-2 text-[13px] leading-snug opacity-90 md:text-sm">{t.footer.serviceLinks.slice(0, 4).join(" · ")}</p>
            </div>
          </div>
          <div data-in="" data-card="">
            <div data-par="-70" className="nc-keep relative rounded-t-[26px] bg-black p-5 pb-8 text-white md:rounded-t-[32px] md:p-7 md:pb-10">
              <Tab className="left-1/2 -translate-x-1/2 text-white" style={{ background: PURPLE }}>{w.team}</Tab>
              <p className="nc-mono text-[10px] font-medium uppercase text-white/55 md:text-[11px]">{p.core.countLabel}</p>
              <p dir="ltr" className="nc-tight mt-2 text-[3.6rem] font-semibold leading-none md:text-[4.6rem]" style={{ fontFamily: '"Inter Tight",sans-serif' }}>{core.length}</p>
              <div className="mt-6 flex h-24 items-end gap-1.5 md:h-32">
                {[30, 44, 38, 58, 50, 74, 100].map((h, i) => <span key={i} className="flex-1 rounded-full" style={{ height: `${h}%`, background: i === 6 ? ORANGE : "rgba(255,255,255,.2)" }} />)}
              </div>
            </div>
          </div>
          <div data-in="" data-card="">
            <div data-par="-40" className="nc-keep relative rounded-t-[26px] bg-white p-5 pb-8 text-black shadow-[0_-20px_60px_-30px_rgba(0,0,0,.3)] md:rounded-t-[32px] md:p-7 md:pb-12" style={{ rotate: tilt(4), transformOrigin: "50% 100%" }}>
              <Tab className="start-6 bg-black text-white">{w.always}</Tab>
              <p className="nc-mono text-end text-[10px] font-medium uppercase text-black/50 md:text-[11px]">{w.reply}</p>
              <p dir="ltr" className="nc-tight mt-3 text-end text-[3rem] font-semibold leading-none md:text-[4.2rem]" style={{ color: ORANGE, fontFamily: '"Inter Tight",sans-serif' }}>24h</p>
              <p className="mt-1 text-end text-[12px] text-black/55 md:text-sm">{t.contact.info.responseValue}</p>
              <span className="nc-mono mt-6 inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[10px] font-medium uppercase text-white md:mt-10" style={{ background: ORANGE }}><span className="h-1.5 w-1.5 rounded-full bg-white" />{c.start}</span>
            </div>
          </div>
        </div>
      </section>

      <Lanes items={p.marquee} />

      {/* 01 · Who we build for: a stage that stays while the audiences pass */}
      <section ref={stage} id="audiences" className="relative z-10 lg:h-[420vh]">
        <div data-stage="" className="px-5 py-16 md:px-12 lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:py-0">
          <div className="mx-auto grid w-full max-w-[1400px] gap-8 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
            <div className="nc-keep relative rounded-[30px] bg-black p-5 pt-16 text-white md:rounded-[40px] md:p-8 md:pt-20 lg:h-[68vh]">
              {/* The counter sits in a notch cut from the panel's corner. */}
              <div className="absolute start-0 top-0 flex h-12 items-center gap-2 rounded-ee-[22px] pe-5 ps-1 md:h-14" style={{ background: "var(--nc-paper)" }}>
                <span aria-hidden="true" className="absolute start-full top-0 h-5 w-5" style={{ background: `radial-gradient(circle at ${isRTL ? "0%" : "100%"} 100%, transparent 19.4px, var(--nc-paper) 20px)` }} />
                <span aria-hidden="true" className="absolute start-0 top-full h-5 w-5" style={{ background: `radial-gradient(circle at ${isRTL ? "0%" : "100%"} 100%, transparent 19.4px, var(--nc-paper) 20px)` }} />
                <span dir="ltr" className="nc-mono text-[11px] font-medium" style={{ color: "var(--nc-ink)" }}><span className="rounded-md px-1.5 py-1 text-white" style={{ background: ORANGE }}>{pad2(active + 1)}</span> / {pad2(n)}</span>
              </div>
              <div className="h-[260px] md:h-[340px] lg:h-full"><Mock key={active} i={active} /></div>
            </div>
            <div className="flex flex-col justify-center">
              <div><SectionTag n={1}>{w.who}</SectionTag></div>
              <h2 data-swap="" key={`h${active}`} className="nc-tight mt-6 text-[clamp(2.2rem,4.4vw,4.4rem)] font-medium leading-[1.02]">{a.name}</h2>
              <p data-swap="" key={`p${active}`} className="mt-4 max-w-[34rem] text-[15px] leading-relaxed text-black/70 md:text-base">{a.desc}</p>
              <p className="nc-mono mt-6 text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{p.deliverablesLabel}</p>
              <ul key={`l${active}`} className="mt-2 flex flex-col">
                {a.deliverables.map((item, i) => (
                  <li key={item} data-swap="" className="flex items-baseline gap-4 border-t py-2.5 text-[15px] font-medium md:text-[17px]" style={{ borderColor: "var(--nc-hair)" }}><span dir="ltr" className="nc-mono text-[10px] text-black/40">{pad2(i + 1)}</span>{item}</li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link href={to("/contact")} className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
                  <span key={`c${active}`} data-swap="">{a.ctaText}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
                </Link>
                <div className="flex gap-1.5" role="tablist" aria-label={w.who}>
                  {audiences.map((item, i) => <button key={item.name} type="button" role="tab" aria-selected={i === active} aria-label={item.name} onClick={() => (window.innerWidth < 1024 ? setActive(i) : jump(i))} className="flex h-11 w-7 cursor-pointer items-center !rounded-none"><span className="block h-1.5 w-full rounded-full transition-colors duration-300" style={{ background: i === active ? ORANGE : "var(--nc-ring)" }} /></button>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · A sentence you finish yourself */}
      <section className="relative z-10 px-5 py-20 md:px-12 md:py-32">
        <div className="mx-auto max-w-[1200px] text-center">
          <div data-reveal="side"><SectionTag n={2}>{w.mix}</SectionTag></div>
          <p data-reveal="" className="nc-tight mx-auto mt-8 text-[clamp(1.9rem,5vw,4.6rem)] font-medium leading-[1.25]">
            {w.need}{" "}
            <Stepper value={core[what].name} onStep={(by) => setWhat((v) => (v + by + core.length) % core.length)} color={PURPLE} prev={c.prev} next={c.next} />{" "}
            <Stepper value={audiences[who].name.replace(/^For /, "for ")} onStep={(by) => setWho((v) => (v + by + n) % n)} color={ORANGE} prev={c.prev} next={c.next} />
            <span>.</span>
          </p>
          <div data-reveal="deal" className="mx-auto mt-10 flex max-w-[640px] flex-col items-center gap-5 rounded-[28px] border border-black/10 bg-white p-6 md:p-8">
            <p className="nc-mono text-[10px] font-medium uppercase text-black/45 md:text-[11px]">{w.then}</p>
            <p key={what} className="text-[17px] font-medium leading-snug md:text-xl" style={{ animation: "ncPop .5s ease both" }}>{core[what].desc}</p>
            <Link href={to("/contact")} className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-black pe-1.5 ps-5 text-sm font-medium text-white">
              {audiences[who].ctaText}
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 03 · The ten services, a wall of cards */}
      <section className="relative z-10 px-5 pb-20 md:px-12 md:pb-28">
        <div className="mx-auto max-w-[1500px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div data-reveal="side"><SectionTag n={3}>{p.core.eyebrow}</SectionTag></div>
              <Split className="nc-tight mt-6 text-[clamp(2.6rem,6.4vw,6rem)] font-medium uppercase leading-[0.95]"><span className="block">{p.core.headingTop}</span><span className="block" style={{ color: ORANGE }}>{p.core.headingBottom}</span></Split>
            </div>
            <p data-reveal="" className="max-w-[24rem] pb-2 text-[15px] leading-snug text-black/70 md:text-[17px]">{p.core.lede}</p>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-3 lg:grid-cols-5">
            {core.map((item, i) => {
              const tone = TONES[(i + Math.floor(i / 5) * 2) % TONES.length];
              return (
                <li key={item.name} data-reveal="deal">
                  <div className={`group flex h-full min-h-[210px] flex-col rounded-[24px] p-5 transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] hover:-translate-y-2 hover:rotate-[-2deg] md:min-h-[270px] md:rounded-[28px] md:p-6 ${tone.cls}`} style={tone.style}>
                    <p className="flex items-center justify-between"><span dir="ltr" className="nc-mono text-[11px] font-medium opacity-60">{pad2(i + 1)}</span><span className="h-2.5 w-2.5 rounded-full bg-current opacity-30 transition-[opacity,transform] duration-300 group-hover:scale-150 group-hover:opacity-100" /></p>
                    {/* Five narrow columns from 1024px: the name scales with the screen there so "Development" stays inside the card. */}
                    <h3 className="nc-tight mt-auto text-[1.35rem] font-medium leading-[1.08] md:text-[1.6rem] lg:text-[clamp(1.05rem,1.72vw,1.7rem)]">{item.name}</h3>
                    <p className="mt-2 text-[12.5px] leading-snug opacity-75 md:text-sm">{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Closing card */}
      <section className="relative z-10 px-3 pb-16 md:px-6 md:pb-24">
        <div data-reveal="" className="nc-keep relative mx-auto max-w-[1500px] overflow-hidden rounded-[32px] bg-black px-6 py-16 text-center text-white md:rounded-[44px] md:py-28">
          <span aria-hidden="true" data-ring="" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 md:w-[70%]" />
          <span aria-hidden="true" data-ring="" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07] md:w-[44%]" />
          <p className="nc-tight relative mx-auto max-w-[16ch] text-[clamp(2.2rem,6vw,5.6rem)] font-medium leading-[1.08]">{closing.join(" ")} <span className="inline-block rounded-full px-[0.26em] pb-[0.03em]" style={{ background: ORANGE }}>{closingLast}</span></p>
          <Link data-reveal="pop" href={to("/contact")} className="group relative mt-9 inline-flex h-14 cursor-pointer items-center gap-3 rounded-full bg-white pe-2 ps-6 text-base font-medium text-black">
            {p.finalCta.button}
            <span className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: INK }}>→</span>
          </Link>
        </div>
      </section>

      <Faq n={4} />
    </div>
  );
}

export default function ServicesNew() {
  return <Shell reach={5} scene="services"><Body /></Shell>;
}
