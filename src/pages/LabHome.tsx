import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { en } from "@/i18n/en";
import { SOCIALS } from "@/components/SocialLinks";

/**
 * A home page experiment: a warm, editorial long page (statement hero with loose project prints,
 * a numbers band, who we build for, services ticker, why us, clients, voices, the ask).
 * Everything on it is Shift Up's own: copy from the dictionary, project photos, client logos, brand colours.
 * It is a standalone page at /lab and nothing else on the site links to it.
 */

const PAPER = "#efefed";
const INK = "#0a0a0a";
const PLUM = "#1b0f2c";
const PURPLE = "#713DAD";
const ORANGE = "#FF6B35";
const YELLOW = "#FFB100";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CSS = `
.lab{--paper:${PAPER};--ink:${INK};--plum:${PLUM};--purple:${PURPLE};--orange:${ORANGE};--yellow:${YELLOW};background:var(--paper);color:var(--ink);font-family:"DM Sans",system-ui,sans-serif;overflow-x:clip}
.lab .disp{font-family:"Space Grotesk","DM Sans",sans-serif;font-weight:700;letter-spacing:-.035em;line-height:.9;text-transform:uppercase}
.lab .eyebrow{font-family:"Space Grotesk",sans-serif;font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.lab a:focus-visible,.lab button:focus-visible{outline:2px solid var(--orange);outline-offset:3px}
.lab .btn{display:inline-flex;height:52px;align-items:center;justify-content:center;gap:10px;border-radius:999px;padding:0 28px;font-weight:600;font-size:15px;transition:transform .3s cubic-bezier(.16,1,.3,1),background-color .3s,color .3s,box-shadow .3s}
.lab .btn:hover{transform:translateY(-2px);box-shadow:0 16px 28px -16px rgba(0,0,0,.6)}
.lab .btn:active{transform:translateY(0);box-shadow:none}
.lab .btn-ink{background:var(--ink);color:#fff}.lab .btn-ink:hover{background:var(--orange)}
.lab .btn-line{box-shadow:inset 0 0 0 1.5px currentColor}.lab .btn-line:hover{background:var(--ink);color:#fff;box-shadow:inset 0 0 0 1.5px var(--ink)}
.lab .btn-orange{background:var(--orange);color:#fff}.lab .btn-orange:hover{background:#fff;color:var(--ink)}
.lab .print{position:absolute;border-radius:18px;overflow:hidden;background:#111;box-shadow:0 30px 60px -28px rgba(20,8,40,.55),0 2px 0 rgba(255,255,255,.5) inset;will-change:transform}
.lab .print img{display:block;width:100%;height:100%;object-fit:cover}
.lab .tick{display:flex;width:max-content;animation:lab-tick var(--t,38s) linear infinite}
.lab .tick.back{animation-direction:reverse}
.lab .tick-wrap:hover .tick{animation-play-state:paused}
@keyframes lab-tick{to{transform:translateX(-50%)}}
.lab .hollow{color:transparent;-webkit-text-stroke:1.5px var(--ink)}
.lab .hollow:hover{color:var(--orange);-webkit-text-stroke-color:var(--orange)}
@media (prefers-reduced-motion:reduce){.lab .tick{animation:none}.lab .btn{transition:none}}
`;

const NAV = [
  { label: en.nav.services, href: "/services" },
  { label: en.nav.caseStudies, href: "/case-studies" },
  { label: en.nav.about, href: "/about" },
  { label: en.nav.contact, href: "/contact" },
];

const PRINTS = [
  { src: "/media/cover-sigma.jpg", alt: "Sigma Academy learning platform", cls: "left-[-2vw] top-[17%] w-[17vw] aspect-[16/10]", tilt: -8, drift: -1 },
  { src: "/media/projects/mr-ghoniem/mr-ghoniem-01.jpg", alt: "Mr. Ghoniem student app screens", cls: "left-[5vw] bottom-[9%] w-[14vw] aspect-[4/3]", tilt: 6, drift: -0.7 },
  { src: "/media/cover-perfect.jpg", alt: "Perfect Technology operations dashboard", cls: "right-[-1.5vw] top-[14%] w-[16.5vw] aspect-[16/10]", tilt: 7, drift: 1 },
  { src: "/media/cover-big-hero.jpg", alt: "Big Hero Robotics website", cls: "right-[5vw] bottom-[8%] w-[15vw] aspect-[16/10]", tilt: -5, drift: 0.7 },
];

const STATS = [
  { value: 50, suffix: "+", label: "Products shipped", note: "LMS platforms, websites, apps and ERP systems." },
  { value: 20000, suffix: "+", label: "Students a year", note: "Learning on the Sherbeni Academy platform we built." },
  { value: 2016, suffix: "", label: "Building since", note: "One team in Cairo, from first sketch to support.", plain: true },
];

const AUDIENCES = en.servicesPage.audiences;
const AUDIENCE_ART = [
  { src: "/media/cover-sherbeni.jpg", alt: "Sherbeni Academy LMS on laptop and phone", color: PURPLE, href: "/case-studies" },
  { src: "/media/projects/mr-ghoniem/mr-ghoniem-03.jpg", alt: "Mobile app screens fanned out", color: ORANGE, href: "/case-studies" },
  { src: "/media/cover-perfect.jpg", alt: "Operations dashboard on a laptop", color: YELLOW, href: "/case-studies" },
  { src: "/media/projects/big-hero/big-hero-shot-04.jpg", alt: "Big Hero Robotics website on a laptop", color: INK, href: "/case-studies" },
];

const SERVICES = en.servicesPage.core.items.map((s) => s.name);
const BENEFITS = en.benefits.items;
const VOICES = en.testimonials.items;
const CLIENTS = ["sherbeni-academy-new", "sigma-academy", "big-hero-robotics", "ghoniem", "ceo-business-school", "perfect-technology-new", "bit-w-byte", "hope-team", "kitopia-lab", "nish-academy", "al-afdal", "h-e"];

function Logo({ light = false, className = "h-8" }: { light?: boolean; className?: string }) {
  return <img src="/logo.png" alt={en.nav.logoAlt} width={512} height={262} className={`${className} w-auto`} style={{ filter: light ? "brightness(0) invert(1)" : "brightness(0)" }} />;
}

function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>;
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <div className={`mx-auto flex h-[60px] max-w-[1320px] items-center justify-between rounded-full pl-6 pr-2 transition-[background-color,box-shadow] duration-300 ${stuck || open ? "bg-white/85 shadow-[0_10px_30px_-18px_rgba(0,0,0,.45)] backdrop-blur-md" : "bg-transparent"}`}>
        <Link href="/" aria-label="Shift Up home"><Logo className="h-7" /></Link>
        <nav className="hidden items-center gap-8 text-[15px] font-medium md:flex" aria-label="Main">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="transition-colors hover:text-[var(--purple)]">{n.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/contact" className="btn btn-ink !h-11 !px-5 !text-sm">{en.nav.cta}</Link>
          <button type="button" className="flex h-11 w-11 items-center justify-center bg-black/5 md:hidden" aria-label={open ? en.nav.closeMenu : en.nav.openMenu} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="relative block h-3 w-5">
              <span className={`absolute inset-x-0 top-0 h-0.5 bg-current transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-current transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="mx-auto mt-2 flex max-w-[1320px] flex-col rounded-[28px] bg-white p-3 shadow-[0_24px_50px_-24px_rgba(0,0,0,.5)] md:hidden" aria-label="Mobile">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="disp flex items-center justify-between rounded-2xl px-4 py-4 text-2xl active:bg-black/5">{n.label}<Arrow /></Link>)}
        </nav>
      )}
    </header>
  );
}

function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from("[data-line] > span", { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.09, delay: 0.1 });
    gsap.from("[data-fade]", { autoAlpha: 0, y: 18, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.55 });
    gsap.utils.toArray<HTMLElement>("[data-print]").forEach((el, i) => {
      const tilt = Number(el.dataset.tilt), drift = Number(el.dataset.drift);
      gsap.fromTo(el, { autoAlpha: 0, scale: 0.8, rotate: tilt * 2.4, y: 60 }, { autoAlpha: 1, scale: 1, rotate: tilt, y: 0, duration: 1.2, ease: "back.out(1.4)", delay: 0.35 + i * 0.1 });
      // Scrolling pushes the prints off to their own sides, so the copy is left alone on the paper.
      gsap.to(el.parentElement, { xPercent: drift * 70, yPercent: -30, rotate: drift * 10, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } });
    });
  }, { scope: root });

  // The prints lean away from the pointer a little; each one by its own amount.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced() || !window.matchMedia("(hover:hover)").matches) return;
    const prints = Array.from(el.querySelectorAll<HTMLElement>("[data-print]"));
    const move = prints.map((p, i) => ({ x: gsap.quickTo(p, "x", { duration: 0.9, ease: "power3.out" }), y: gsap.quickTo(p, "y", { duration: 0.9, ease: "power3.out" }), k: 10 + i * 5 }));
    const on = (e: PointerEvent) => {
      const dx = e.clientX / window.innerWidth - 0.5, dy = e.clientY / window.innerHeight - 0.5;
      move.forEach((m) => { m.x(-dx * m.k * 2); m.y(-dy * m.k * 2); });
    };
    el.addEventListener("pointermove", on);
    return () => el.removeEventListener("pointermove", on);
  }, []);

  const line = (text: string, extra = "") => <span data-line className={`block overflow-hidden pb-[0.06em] ${extra}`}><span className="block">{text}</span></span>;
  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pb-16 pt-[120px] text-center lg:pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
        {PRINTS.map((p) => (
          <div key={p.src} className={`absolute ${p.cls}`}>
            <div data-print data-tilt={p.tilt} data-drift={p.drift} className="print inset-0" style={{ rotate: `${p.tilt}deg` }}><img src={p.src} alt="" loading="eager" /></div>
          </div>
        ))}
      </div>
      <p data-fade className="eyebrow relative inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-[#22c55e]" />{en.hero.badge}
      </p>
      <h1 className="disp relative mt-7 text-[clamp(2.6rem,7.7vw,7.6rem)] [text-wrap:balance]" aria-label={en.hero.headlineLabel}>
        {line(en.hero.headline[0])}
        {line(en.hero.headline[1], "text-[var(--purple)]")}
        <span data-line className="block overflow-hidden pb-[0.06em]"><span className="inline-block"><span className="relative inline-block px-[0.14em]"><span aria-hidden="true" className="absolute inset-x-0 bottom-[0.08em] top-[0.14em] -rotate-1 rounded-[0.12em] bg-[var(--yellow)]" /><span className="relative">{en.hero.headline[2]}</span></span></span></span>
      </h1>
      <p data-fade className="relative mt-7 max-w-[560px] text-[17px] leading-relaxed text-black/70 md:text-lg">{en.hero.sub}</p>
      <div data-fade className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/contact" className="btn btn-ink">{en.hero.ctaPrimary}<Arrow /></Link>
        <Link href="/case-studies" className="btn btn-line">{en.hero.ctaSecondary}</Link>
      </div>
      {/* On small screens the prints sit under the copy as one loose row. */}
      <div data-fade className="relative mt-12 flex w-full max-w-[520px] items-center justify-center lg:hidden">
        {PRINTS.slice(0, 3).map((p, i) => (
          <div key={p.src} className="print !relative aspect-[4/3] w-[40%] shrink-0" style={{ rotate: `${[-7, 3, 8][i]}deg`, marginInline: "-3.5%", zIndex: i === 1 ? 2 : 1, translate: i === 1 ? "0 -10px" : undefined }}><img src={p.src} alt={p.alt} /></div>
        ))}
      </div>
    </section>
  );
}

function Count({ value, suffix, plain }: { value: number; suffix: string; plain?: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => (plain ? String(Math.round(n)) : Math.round(n).toLocaleString("en-US"));
  useGSAP(() => {
    if (reduced() || !el.current) return;
    const o = { n: plain ? value - 10 : 0 };
    gsap.to(o, { n: value, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el.current, start: "top 88%", once: true }, onUpdate: () => { if (el.current) el.current.textContent = fmt(o.n) + suffix; } });
  });
  return <span ref={el} className="tabular-nums">{fmt(value)}{suffix}</span>;
}

function Numbers() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from("[data-stat]", { y: 50, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: root.current, start: "top 70%" } });
  }, { scope: root });
  return (
    <section ref={root} className="relative rounded-t-[36px] px-5 py-20 text-white md:rounded-t-[56px] md:px-10 md:py-28" style={{ background: PLUM }}>
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <h2 className="disp max-w-[13ch] text-[clamp(2.4rem,6vw,5.4rem)]">{en.hero.tagline.split(" ").slice(0, 2).join(" ")} <span className="text-[var(--yellow)]">{en.hero.tagline.split(" ").slice(2).join(" ")}</span></h2>
          <p className="max-w-[420px] text-[17px] leading-relaxed text-white/70">{en.footer.blurb}</p>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] bg-white/15 md:mt-20 md:grid-cols-3">
          {STATS.map((s) => (
            <div data-stat key={s.label} className="flex flex-col gap-3 p-7 md:p-10" style={{ background: PLUM }}>
              <p className="eyebrow text-white/55">{s.label}</p>
              <p className="disp text-[clamp(3.4rem,7.4vw,6.6rem)]"><Count value={s.value} suffix={s.suffix} plain={s.plain} /></p>
              <p className="max-w-[26ch] text-[15px] leading-relaxed text-white/65">{s.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Audiences() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
      gsap.from(row.querySelectorAll("[data-in]"), { y: 44, autoAlpha: 0, duration: 0.95, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: row, start: "top 76%" } });
      const art = row.querySelector("[data-art]"), block = row.querySelector("[data-block]");
      if (art) gsap.fromTo(art, { yPercent: 7 }, { yPercent: -7, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.5 } });
      if (block) gsap.fromTo(block, { rotate: -7 }, { rotate: 5, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.5 } });
    });
  }, { scope: root });
  return (
    <section ref={root} className="rounded-b-[36px] px-5 pb-20 text-white md:rounded-b-[56px] md:px-10 md:pb-28" style={{ background: PLUM }}>
      <div className="mx-auto max-w-[1320px]">
        <p className="eyebrow text-white/55">Who we build for</p>
        <div className="mt-10 flex flex-col gap-20 md:gap-32">
          {AUDIENCES.map((a, i) => {
            const art = AUDIENCE_ART[i], flip = i % 2 === 1;
            return (
              <article data-row key={a.name} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <div className={`relative ${flip ? "lg:order-2" : ""}`}>
                  <div data-block aria-hidden="true" className="absolute -inset-x-2 inset-y-6 rounded-[32px] md:-inset-x-5" style={{ background: art.color === INK ? "#fff" : art.color }} />
                  <div data-art className="relative overflow-hidden rounded-[24px] bg-black shadow-[0_40px_70px_-40px_rgba(0,0,0,.9)]">
                    <img src={art.src} alt={art.alt} loading="lazy" className="block aspect-[4/3] w-full object-cover" />
                  </div>
                  <div data-in className={`absolute -bottom-5 ${flip ? "left-3 md:-left-6" : "right-3 md:-right-6"} flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[var(--ink)] shadow-[0_18px_34px_-18px_rgba(0,0,0,.7)]`}>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full text-white" style={{ background: PURPLE }}><svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.5 3 3 6-7" /></svg></span>
                    <span className="text-sm font-semibold">{a.deliverables[0]}</span>
                  </div>
                </div>
                <div>
                  <p data-in className="disp text-[15px] tracking-normal text-[var(--yellow)]">0{i + 1} / 0{AUDIENCES.length}</p>
                  <h3 data-in className="disp mt-4 text-[clamp(2.1rem,4.6vw,4rem)]">{a.name}</h3>
                  <p data-in className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-white/70">{a.desc}</p>
                  <ul data-in className="mt-7 flex max-w-[540px] flex-wrap gap-2">
                    {a.deliverables.map((d) => <li key={d} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/85">{d}</li>)}
                  </ul>
                  <div data-in className="mt-8"><Link href="/contact" className="btn btn-orange">{a.ctaText}<Arrow /></Link></div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Ticker() {
  const row = (back: boolean) => (
    <div className={`tick ${back ? "back" : ""}`} style={{ "--t": back ? "46s" : "38s" } as CSSProperties}>
      {[0, 1].map((k) => (
        <ul key={k} aria-hidden={k === 1} className="flex shrink-0 items-center">
          {(back ? [...SERVICES].reverse() : SERVICES).map((s, i) => (
            <li key={s} className="flex items-center">
              <Link href="/services" tabIndex={k === 1 ? -1 : 0} className={`disp whitespace-nowrap px-5 text-[clamp(2.2rem,6vw,5.2rem)] transition-colors hover:text-[var(--orange)] md:px-8 ${i % 2 === (back ? 0 : 1) ? "hollow" : ""}`}>{s}</Link>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0 md:h-9 md:w-9" fill={[PURPLE, ORANGE, YELLOW][i % 3]}><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" /></svg>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
  return (
    <section className="py-20 md:py-28" aria-label="Services">
      <div className="mx-auto mb-10 flex max-w-[1320px] items-end justify-between gap-6 px-5 md:px-10">
        <p className="eyebrow text-black/55">{en.servicesPage.core.eyebrow} · {SERVICES.length} services</p>
        <Link href="/services" className="hidden items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline md:inline-flex">All services<Arrow /></Link>
      </div>
      <div className="tick-wrap flex flex-col gap-2 overflow-hidden md:gap-4">{row(false)}{row(true)}</div>
    </section>
  );
}

function Why() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from("[data-card]", { y: 60, autoAlpha: 0, rotate: (i) => (i % 2 ? 4 : -4), duration: 1, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: "[data-grid]", start: "top 78%" } });
  }, { scope: root });
  const paint = [
    { bg: "#fff", fg: INK, tag: PURPLE },
    { bg: PURPLE, fg: "#fff", tag: YELLOW },
    { bg: ORANGE, fg: "#fff", tag: INK },
    { bg: YELLOW, fg: INK, tag: INK },
  ];
  return (
    <section ref={root} className="px-5 pb-20 md:px-10 md:pb-28">
      <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-black/55">{en.benefits.eyebrow}</p>
          <h2 className="disp mt-5 text-[clamp(3rem,7.4vw,6.8rem)]">
            {en.benefits.heading.map((w, i) => <span key={w} className={`block ${i === 2 ? "text-[var(--orange)]" : ""}`}>{w}</span>)}
          </h2>
          <p className="mt-6 max-w-[400px] text-[17px] leading-relaxed text-black/70">{en.benefits.lede}</p>
        </div>
        <div data-grid className="grid gap-4 sm:grid-cols-2">
          {BENEFITS.map((b, i) => (
            <article data-card key={b.title} className={`flex min-h-[280px] flex-col justify-between rounded-[28px] p-7 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1.5 md:min-h-[320px] md:p-8 ${i % 2 ? "sm:translate-y-10 sm:hover:translate-y-[34px]" : ""}`} style={{ background: paint[i].bg, color: paint[i].fg }}>
              <span className="disp flex h-11 w-11 items-center justify-center rounded-full text-sm tracking-normal" style={{ background: paint[i].tag, color: paint[i].tag === YELLOW ? INK : "#fff" }}>0{i + 1}</span>
              <div>
                <h3 className="disp text-[clamp(1.7rem,2.6vw,2.3rem)] leading-[0.95]">{b.title}</h3>
                <p className="mt-4 text-[15px] leading-relaxed opacity-80">{b.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Clients() {
  return (
    <section className="pb-20 pt-10 md:pb-28" aria-label="Clients">
      <p className="eyebrow px-5 text-center text-black/55">Teams that trust us</p>
      <div className="tick-wrap mt-8 overflow-hidden">
        <div className="tick" style={{ "--t": "44s" } as CSSProperties}>
          {[0, 1].map((k) => (
            <ul key={k} aria-hidden={k === 1} className="flex shrink-0 items-center gap-4 pr-4">
              {CLIENTS.map((c) => (
                <li key={c} className="flex h-[104px] w-[168px] items-center justify-center rounded-[22px] bg-white p-5 md:h-[124px] md:w-[204px]">
                  <img src={`/media/clients/${c}.png`} alt={k ? "" : c.replace(/-new$/, "").replace(/-/g, " ")} loading="lazy" className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

function Voices() {
  const [at, setAt] = useState(0);
  const [hold, setHold] = useState(false);
  const n = VOICES.length;
  useEffect(() => {
    if (hold || reduced()) return;
    const id = window.setInterval(() => setAt((v) => (v + 1) % n), 4600);
    return () => window.clearInterval(id);
  }, [hold, n]);
  const tints = ["#fff", YELLOW, "#e9defa", ORANGE, "#fff"];
  return (
    <section className="rounded-t-[36px] px-5 py-20 text-white md:rounded-t-[56px] md:px-10 md:py-28" style={{ background: PURPLE }}>
      <div className="mx-auto grid max-w-[1320px] items-center gap-14 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="eyebrow text-white/65">Client voices</p>
          <h2 className="disp mt-5 text-[clamp(2.8rem,6.4vw,5.8rem)]">What clients <span className="text-[var(--yellow)]">say</span></h2>
          <div className="mt-9 flex items-center gap-3">
            {[-1, 1].map((d) => (
              <button key={d} type="button" aria-label={d < 0 ? "Previous quote" : "Next quote"} onClick={() => setAt((v) => (v + d + n) % n)} className="flex h-12 w-12 items-center justify-center border border-white/40 transition-colors hover:bg-white hover:text-[var(--ink)]">
                <svg aria-hidden="true" viewBox="0 0 16 16" className={`h-4 w-4 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </button>
            ))}
            <span className="disp ml-2 text-sm tracking-normal text-white/70" aria-live="polite">0{at + 1} / 0{n}</span>
          </div>
        </div>
        <div className="relative mx-auto h-[400px] w-full max-w-[600px] sm:h-[340px] md:h-[380px]" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
          {VOICES.map((v, i) => {
            const pos = (i - at + n) % n; // 0 is the top card
            const gone = pos === n - 1; // the card that just left the top
            const style: CSSProperties = gone
              ? { transform: "translate(-12%, -8%) rotate(-14deg) scale(.96)", opacity: 0, zIndex: n + 1 }
              : { transform: `translate(${pos * 14}px, ${pos * 14}px) rotate(${pos === 0 ? -1.5 : pos * 2.5}deg)`, opacity: pos > 2 ? 0 : 1, zIndex: n - pos };
            return (
              <figure key={v.author} aria-hidden={pos !== 0} className="absolute inset-0 flex flex-col justify-between rounded-[28px] p-7 text-[var(--ink)] shadow-[0_30px_60px_-36px_rgba(0,0,0,.7)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.16,1,.3,1)] md:p-10" style={{ background: tints[i % tints.length], ...style }}>
                <svg aria-hidden="true" viewBox="0 0 40 30" className="h-8 w-10" fill={tints[i % tints.length] === ORANGE ? "#fff" : PURPLE}><path d="M0 30V18C0 7 6 1 17 0v7c-5 1-8 4-8 9h8v14H0zm23 0V18C23 7 29 1 40 0v7c-5 1-8 4-8 9h8v14H23z" /></svg>
                <blockquote className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-medium leading-snug tracking-[-0.01em]">{v.text}</blockquote>
                <figcaption className="flex items-center gap-3 text-sm">
                  <span className="disp flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ink)] text-base tracking-normal text-white">{v.author.replace(/^(Mr\.|Eng\.)\s*/, "")[0]}</span>
                  <span><span className="block font-semibold">{v.author}</span><span className="block opacity-65">{v.role}</span></span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Ask() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from("[data-big] > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: "[data-big]", start: "top 85%" } });
  }, { scope: root });
  const col = (title: string, children: ReactNode) => <div><p className="eyebrow text-white/45">{title}</p><ul className="mt-5 flex flex-col gap-3 text-[15px] text-white/80">{children}</ul></div>;
  return (
    <footer ref={root} className="px-5 pb-8 pt-20 text-white md:px-10 md:pt-28" style={{ background: PURPLE }}>
      <div className="mx-auto max-w-[1320px] rounded-[36px] px-6 py-14 md:rounded-[48px] md:px-14 md:py-20" style={{ background: PLUM }}>
        <h2 data-big className="disp text-[clamp(3rem,11.5vw,11rem)]">
          <span className="block overflow-hidden pb-[0.06em]"><span className="block">Let's</span></span>
          <span className="block overflow-hidden pb-[0.06em]"><span className="block text-[var(--orange)]">Shift Up!</span></span>
        </h2>
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[440px] text-[17px] leading-relaxed text-white/70">{en.hero.sub}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-orange">Start a project<Arrow /></Link>
            <a href={`mailto:${en.footer.email}`} className="btn btn-line">{en.footer.email}</a>
          </div>
        </div>
        <div className="mt-16 grid gap-10 border-t border-white/15 pt-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo light className="h-9" />
            <p className="mt-5 max-w-[300px] text-[15px] leading-relaxed text-white/60">{en.footer.address}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {SOCIALS.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[var(--orange)]"><s.icon className="h-4 w-4" /></a></li>)}
            </ul>
          </div>
          {col(en.footer.servicesTitle, en.footer.serviceLinks.map((s) => <li key={s}><Link href="/services" className="hover:text-white">{s}</Link></li>))}
          {col(en.footer.quickLinks, [{ label: en.nav.home, href: "/" }, ...NAV].map((n) => <li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>))}
          {col("Who we build for", AUDIENCES.map((a) => <li key={a.name}>{a.name.replace(/^For /, "")}</li>))}
        </div>
        <p className="mt-14 text-sm text-white/45">© {new Date().getFullYear()} {en.footer.rights}</p>
      </div>
    </footer>
  );
}

export default function LabHome() {
  // Pictures arriving late change the page's height, so scroll-driven motion re-measures once they are in.
  useEffect(() => {
    const on = () => ScrollTrigger.refresh();
    window.addEventListener("load", on);
    const id = window.setTimeout(on, 1200);
    return () => { window.removeEventListener("load", on); window.clearTimeout(id); };
  }, []);
  return (
    <div className="lab" dir="ltr" lang="en">
      <style>{CSS}</style>
      <Nav />
      <main>
        <Hero />
        <Numbers />
        <Audiences />
        <Ticker />
        <Why />
        <Clients />
        <Voices />
      </main>
      <Ask />
    </div>
  );
}
