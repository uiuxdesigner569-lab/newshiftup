import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link, useLocation } from "@/lib/router-compat";
import { Header } from "./Header";
import { FooterNew, Reach, type Scene } from "./sections";
import { Backdrop, Cursor, Flyers, Intro, NC_CSS, ORANGE, PURPLE, Rise, ScrollTrigger, Split, SplitText, StageContext, THEMES, THEME_KEY, ThemeContext, gsap, prefersReduced, to, useGSAP, type Theme } from "./shared";

/**
 * The frame every page of the new design shares: black surround, hanging header tabs, the
 * themed "sheet" with its drifting backdrop, the notch, then the dark contact scene and footer.
 */

// Remembered across client-side navigation, so the next page starts in the theme the last one had.
let lastTheme: Theme | null = null;
// True from the moment a page is left until the next one has mounted: that page starts under the paper veil.
let arriving = false;

export function Shell({ children, intro = false, reach = 0, scene = "home", accent, stat, after }: { children: ReactNode; intro?: boolean; reach?: number; scene?: Scene; accent?: string; stat?: string; after?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ ready: false, viaIntro: false });
  const [theme, setTheme] = useState<Theme>(lastTheme ?? "light");
  const [cameIn] = useState(arriving);
  const [path, navigate] = useLocation();
  const here = useRef(path);
  here.current = path;
  const go = useRef(navigate);
  go.current = navigate;

  useEffect(() => { window.scrollTo(0, 0); if (!intro) setStage({ ready: true, viaIntro: false }); }, [intro]);
  useEffect(() => {
    try { if (localStorage.getItem(THEME_KEY) === "dark") { lastTheme = "dark"; setTheme("dark"); } } catch { /* private mode */ }
  }, []);

  // Switching tweens the sheet's colour variables from one set to the other, then hands back to the stylesheet.
  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode */ }
    const el = sheet.current;
    if (el && !prefersReduced()) {
      gsap.fromTo(el, { ...THEMES[theme] }, { ...THEMES[next], duration: 0.7, ease: "ncInOut", overwrite: true, onComplete: () => Object.keys(THEMES[next]).forEach((k) => el.style.removeProperty(k)) });
    }
    lastTheme = next;
    setTheme(next);
  };

  // Leaving: the frame's tabs pull away and the page goes back to blank paper, then the next page builds itself on it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let leaving = false;
    const onClick = (e: MouseEvent) => {
      if (leaving) { e.preventDefault(); return; }
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      const raw = a?.getAttribute("href") ?? "";
      if (!a || a.target === "_blank" || /^(https?:|mailto:|tel:)/.test(raw)) return;
      const at = raw.indexOf("#/"); // the standalone preview routes through the hash
      const next = at >= 0 ? raw.slice(at + 1) : raw;
      if (!next.startsWith("/") || next.split(/[?#]/)[0].replace(/\/$/, "") === here.current.replace(/\/$/, "")) return;
      e.preventDefault();
      if (prefersReduced()) { go.current(next); return; }
      leaving = true;
      arriving = true;
      gsap.to("[data-head]", { y: -100, duration: 0.4, ease: "power2.in", overwrite: true });
      gsap.to("[data-foot]", { y: 100, duration: 0.4, ease: "power2.in", overwrite: true });
      gsap.to(veil.current, { autoAlpha: 1, duration: 0.42, ease: "power2.inOut", onComplete: () => go.current(next) });
    };
    el.addEventListener("click", onClick, true);
    return () => el.removeEventListener("click", onClick, true);
  }, []);

  // Late fonts, images and a language switch all change how tall the page is, which leaves every
  // scroll-driven animation below them measuring from the wrong place. Re-measure once the height settles.
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    let last = el.offsetHeight, timer = 0;
    const watch = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (Math.abs(el.offsetHeight - last) < 4) return;
        ScrollTrigger.refresh(true);
        last = el.offsetHeight;
      }, 250);
    });
    watch.observe(el);
    return () => { watch.disconnect(); window.clearTimeout(timer); };
  }, []);

  // Entrance of the frame, once the opening has handed over (or straight away on pages without one).
  // What is inside the page comes in with each page's own sequence (see `useEntrance`).
  useGSAP(() => {
    if (!stage.ready) return;
    arriving = false;
    if (veil.current) gsap.to(veil.current, { autoAlpha: 0, duration: 0.35, ease: "power1.out" });
    if (prefersReduced()) return;
    gsap.fromTo("[data-head]", { y: -100 }, { y: 0, duration: 0.95, ease: "ncOut", delay: 0.05 });
    gsap.fromTo("[data-foot]", { y: 100 }, { y: 0, duration: 0.95, ease: "ncOut", delay: 0.6 });
    // Pages that bring their own sequence have neither of these, and GSAP warns about an empty target.
    const rise = gsap.utils.toArray<HTMLElement>(".nc-rise:not([data-own]) > span", root.current);
    const late = gsap.utils.toArray<HTMLElement>(".nc-late", root.current);
    if (rise.length) gsap.fromTo(rise, { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1.15, ease: "ncOut", stagger: 0.09, delay: 0.2 });
    if (late.length) gsap.fromTo(late, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, ease: "ncOut", stagger: 0.07, delay: 0.4, clearProps: "transform" });
  }, { dependencies: [stage.ready], scope: root });

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      <StageContext.Provider value={stage}>
        <main ref={root} className="nc min-h-screen bg-black" data-ready={stage.ready ? "1" : "0"} data-theme={theme} suppressHydrationWarning>
          {/* Applies a saved dark choice before first paint, so a reload does not flash the light sheet. */}
          <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.currentScript.parentElement.setAttribute("data-theme","dark")}catch(e){}` }} />
          <style>{NC_CSS}</style>
          {intro && <Intro onDone={(played) => setStage({ ready: true, viaIntro: played })} />}
          <Header />
          <Flyers />
          <Cursor />
          <div ref={sheet} className="nc-sheet relative" style={{ borderRadius: "0 0 30px 30px" }}>
            <div className="pointer-events-none absolute inset-0 rounded-b-[30px] [overflow:clip]"><Backdrop /></div>
            {children}
            {/* The notch that carries the logo down into the dark part. */}
            <div aria-hidden="true" className="absolute left-1/2 top-full z-10 -mt-px flex h-[84px] w-[120px] -translate-x-1/2 items-center justify-center rounded-b-[60px]" style={{ background: "var(--nc-paper)" }}>
              <span className="absolute right-full top-0 h-6 w-6" style={{ background: `radial-gradient(circle at 0% 100%, transparent 23.4px, var(--nc-paper) 24px)` }} />
              <span className="absolute left-full top-0 h-6 w-6" style={{ background: `radial-gradient(circle at 100% 100%, transparent 23.4px, var(--nc-paper) 24px)` }} />
              <span className="nc-keep flex h-14 w-14 items-center justify-center rounded-full bg-black">
                <img src="/logo.png" alt="" width={512} height={262} className="h-5 w-auto" style={{ filter: "brightness(0) invert(1)" }} />
              </span>
            </div>
            {/* Blank paper between two pages. */}
            <div ref={veil} aria-hidden="true" className="nc-grain pointer-events-none fixed inset-0 z-30" style={{ backgroundColor: "var(--nc-paper)", opacity: cameIn ? 1 : 0, visibility: cameIn ? "visible" : "hidden" }} />
          </div>
          {reach > 0 ? <Reach n={reach} scene={scene} accent={accent} stat={stat} /> : <div className="h-28 md:h-32" />}
          <FooterNew />
          {after}
        </main>
      </StageContext.Provider>
    </ThemeContext.Provider>
  );
}

/* ───────────────────────── Page hero ───────────────────────── */

/** The opening of an inner page: a small trail back home, then one very large heading and whatever the page adds. */
export function PageHero({ crumb, title, titleClass = "", children }: { crumb: string; title: ReactNode; titleClass?: string; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <section className="relative z-10 px-6 pb-14 pt-32 md:px-12 md:pb-20 md:pt-44">
      <div className="mx-auto max-w-[1400px]">
        <p className="nc-mono nc-late flex flex-wrap items-center gap-2.5 text-[10px] uppercase text-black/55 md:text-xs">
          <Link href={to("/")} className="cursor-pointer transition-colors duration-200 hover:text-black">{t.nav.home}</Link>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />
          <span className="text-black">{crumb}</span>
        </p>
        <Split as="h1" className={`nc-tight mt-6 font-normal md:mt-8 ${titleClass}`}>{title}</Split>
        {children}
      </div>
    </section>
  );
}

/** The small trail at the top of an inner page: where you are, and the way back. */
export function Crumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <p data-in="" data-crumb="" className="nc-mono inline-flex flex-wrap items-center gap-1.5 text-[10px] font-medium uppercase md:text-[11px]">
      {trail.map((step, i) => step.href
        ? <span key={i} className="flex items-center gap-1.5"><Link href={step.href} className="cursor-pointer rounded-md bg-black/[0.07] px-2 py-1 text-black/55 transition-colors duration-200 hover:bg-black hover:text-white">{step.label}</Link><span aria-hidden="true" className="text-black/30">/</span></span>
        : <span key={i} className="px-1 py-1 text-black">{step.label}</span>)}
    </p>
  );
}

/** A page's one very large title, set in capitals, its letters rising out of a mask, with a small count riding on its shoulder. */
export function BigTitle({ text, count, className = "" }: { text: string; count?: string; className?: string }) {
  return (
    <h1 data-big="" className={`nc-tight relative font-medium uppercase leading-[0.9] ${className}`}>
      <Rise text={text} />
      {count && <sup data-in="" data-count="" dir="ltr" className="nc-keep nc-mono ms-[0.5em] inline-flex h-[2.1em] min-w-[2.6em] -translate-y-[1.9em] items-center justify-center rounded-full bg-black px-[0.7em] align-top text-[0.11em] font-medium leading-none text-white" style={{ letterSpacing: ".04em" }}>{count}</sup>}
    </h1>
  );
}

/** The purple pill used for the one word a heading leans on. */
export function Pill({ children, color = PURPLE }: { children: ReactNode; color?: string }) {
  return <span className="nc-keep inline-block rounded-full px-[0.34em] pb-[0.05em] text-white" style={{ background: color }}>{children}</span>;
}

/** A client or project name. Latin names keep the Latin face and their own direction inside Arabic text. */
export function Name({ children }: { children: string }) {
  return <bdi className={/[\u0600-\u06FF]/.test(children) ? undefined : "nc-latin"}>{children}</bdi>;
}

/* ───────────────────────── Lanes: endless lines of giant words ───────────────────────── */

function Lane({ items, outline, back }: { items: string[]; outline?: boolean; back?: boolean }) {
  return (
    <div className="overflow-hidden py-1.5">
      <div data-lane={back ? "-1" : "1"} className="flex w-max items-center" style={{ willChange: "transform" }}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-6 pe-6 md:gap-10 md:pe-10">
            {items.map((word, i) => (
              <div key={`${word}-${i}`} className="flex shrink-0 items-center gap-6 md:gap-10">
                <span dir="auto" className="nc-tight whitespace-nowrap text-[clamp(2.4rem,6.4vw,5.8rem)] font-medium leading-[1.25]" style={outline ? { WebkitTextStroke: "1.5px var(--nc-ink)", color: "transparent" } : undefined}>{word}</span>
                <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full md:h-6 md:w-6" style={{ background: i % 2 ? PURPLE : ORANGE }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Two lines of words going opposite ways; scrolling the page speeds them up and leans them for a moment. */
export function Lanes({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const half = Math.ceil(items.length / 2);
  // Short lists are repeated so one copy is always wider than the screen.
  const fill = (list: string[]) => (list.length < 5 ? [...list, ...list] : list);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const lanes = gsap.utils.toArray<HTMLElement>("[data-lane]", el);
    const loops = lanes.map((lane) => {
      const back = lane.dataset.lane === "-1";
      return gsap.fromTo(lane, { xPercent: back ? -50 : 0 }, { xPercent: back ? 0 : -50, duration: 46, ease: "none", repeat: -1, paused: true });
    });
    const lean = lanes.map((lane) => gsap.quickTo(lane, "skewX", { duration: 0.5, ease: "power3.out" }));
    const rate = { v: 1 };
    const apply = () => loops.forEach((loop) => loop.timeScale(rate.v));
    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => loops.forEach((loop) => (self.isActive ? loop.play() : loop.pause())),
      onUpdate: (self) => {
        const v = self.getVelocity();
        lean.forEach((fn) => fn(Math.max(-9, Math.min(9, -v / 260))));
        gsap.to(rate, { v: 1 + Math.min(7, Math.abs(v) / 280), duration: 0.25, overwrite: true, onUpdate: apply, onComplete: () => { lean.forEach((fn) => fn(0)); gsap.to(rate, { v: 1, duration: 1.3, ease: "power2.out", onUpdate: apply }); } });
      },
    });
  }, { scope: root });
  return (
    <div ref={root} dir="ltr" aria-hidden="true" className="nc-late relative z-10 border-y py-4 md:py-6" style={{ borderColor: "var(--nc-hair)" }}>
      <Lane items={fill(items.slice(0, half))} />
      <Lane items={fill(items.slice(half))} outline back />
    </div>
  );
}

/* ───────────────────────── Small moving parts ───────────────────────── */

/** A number that counts up from zero the first time it scrolls into view. */
export function CountUp({ value, suffix = "", className = "", style }: { value: number; suffix?: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const count = { v: 0 };
    el.textContent = `0${suffix}`;
    gsap.to(count, { v: value, duration: 1.8, ease: "ncOut", onUpdate: () => { el.textContent = `${Math.round(count.v)}${suffix}`; }, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
  }, { dependencies: [value, suffix] });
  return <span ref={ref} dir="ltr" className={className} style={style}>{value}{suffix}</span>;
}

/** A paragraph whose words light up one after another as it is scrolled through. */
export function WordScrub({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { lang } = useI18n();
  useGSAP(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    SplitText.create(el, {
      type: "words",
      autoSplit: true,
      onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.13 }, { opacity: 1, ease: "none", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 84%", end: "top 32%", scrub: 0.5 } }),
    });
  }, { dependencies: [lang], revertOnUpdate: true });
  return <p ref={ref} key={lang} className={className} style={style}>{children}</p>;
}

/**
 * Cards that pile up: each one sticks a little lower than the one before, and the card
 * underneath eases back as the next slides over it.
 */
export function Pile({ children, top = 96 }: { children: ReactNode[]; top?: number }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const cards = gsap.utils.toArray<HTMLElement>("[data-pile]", el);
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.fromTo(card.firstElementChild, { scale: 1, filter: "brightness(1)" }, { scale: 0.93, filter: "brightness(0.82)", ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: () => `top ${top + i * 18}px`, scrub: true } });
    });
  }, { scope: root });
  return (
    <div ref={root} className="flex flex-col gap-4">
      {children.map((child, i) => (
        <div key={i} data-pile="" className="sticky" style={{ top: top + i * 18 }}>
          <div style={{ transformOrigin: "50% 0%", willChange: "transform" }}>{child}</div>
        </div>
      ))}
    </div>
  );
}
