import { useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { INK, ORANGE, ScrollTrigger, SectionTag, Split, gsap, pad2, prefersReduced, to, useGSAP } from "@/sections/home-new/shared";
import { Cta } from "@/sections/home-new/Cta";

/**
 * The ten core services on a drum. The section holds its place on screen while you scroll, and the scroll
 * turns the drum instead: one service per step, the one in the dark band explained beside it. The page only
 * moves on once the tenth has had its turn. Clicking a name or the two keys scrolls to that step.
 */

const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.04em" } as const;
/** How much scrolling one service takes, in viewport heights. */
const STEP = 38;
const WORDS = {
  en: { hint: "Keep scrolling: the list turns through all ten", next: "Next service", prev: "Previous service" },
  ar: { hint: "واصل التمرير: القائمة تدور على العشرة كلها", next: "الخدمة التالية", prev: "الخدمة السابقة" },
};

/** A key with a base under it; the cap travels down and springs back when pressed. */
function Key({ label, orange = false, onClick, children }: { label: string; orange?: boolean; onClick: () => void; children: ReactNode }) {
  const cap = useRef<HTMLSpanElement>(null);
  const down = () => {
    if (prefersReduced()) return;
    gsap.killTweensOf(cap.current);
    gsap.timeline().to(cap.current, { yPercent: 13, duration: 0.09, ease: "power2.in" }).to(cap.current, { yPercent: 0, duration: 0.32, ease: "back.out(3)" });
  };
  return (
    <button type="button" aria-label={label} onClick={onClick} onPointerDown={down} className="relative block h-14 w-16 cursor-pointer !rounded-[18px]">
      <span aria-hidden="true" className="absolute inset-0 translate-y-[12%] rounded-[18px]" style={{ background: orange ? "#b8441c" : "var(--nc-ink)", opacity: orange ? 1 : 0.45 }} />
      <span ref={cap} className="absolute inset-0 flex items-center justify-center rounded-[18px] text-xl" style={{ background: orange ? ORANGE : "var(--nc-ink)", color: orange ? INK : "var(--nc-paper)", boxShadow: "inset 0 -5px 0 rgba(0,0,0,.2), inset 0 3px 0 rgba(255,255,255,.14)" }}>{children}</span>
    </button>
  );
}

export function ServicesDrum() {
  const { t, lang } = useI18n();
  const p = t.servicesPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const core = p.core.items;
  const n = core.length;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(0);
  const first = useRef(true);
  const far = useRef<boolean[]>([]);

  // The stage is held by position: sticky; scrolling through the section only decides which service is up.
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.999))) });
    return () => st.kill();
  }, { dependencies: [n, lang] });

  // Each change turns the drum to the new row and swaps the words beside it.
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const step = el.querySelector<HTMLElement>("[data-window]")!.offsetHeight / 5.6;
    const instant = prefersReduced() || first.current;
    first.current = false;
    gsap.utils.toArray<HTMLElement>("[data-row]", el).forEach((row, i) => {
      let o = i - active;
      if (o > n / 2) o -= n;
      if (o < -n / 2) o += n;
      const out = Math.abs(o) > 3;
      const vars = { yPercent: -50, y: o * step, scale: 1 - Math.min(Math.abs(o), 4) * 0.14, autoAlpha: out ? 0 : 1 - Math.abs(o) * 0.26, rotationX: o * -17 };
      // A row that wraps round the back of the drum is moved while it cannot be seen.
      if (instant || (out && far.current[i])) gsap.set(row, vars);
      else gsap.to(row, { ...vars, duration: 0.6, ease: "back.out(1.5)", overwrite: true });
      far.current[i] = out;
    });
    if (instant) return;
    gsap.fromTo("[data-swap]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "ncOut", stagger: 0.06, overwrite: true });
    gsap.fromTo("[data-big]", { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: "back.out(1.8)", overwrite: true });
    gsap.fromTo("[data-band]", { scaleX: 0.94 }, { scaleX: 1, duration: 0.5, ease: "elastic.out(1,0.5)", overwrite: true });
  }, { scope: root, dependencies: [active, size] });
  // The rows are spaced from the window's height, so a resize lays them out again, without the turn.
  useGSAP(() => {
    // A phone's address bar showing or hiding only changes the height; laying the rows out again then would move the page under the finger.
    let lastW = window.innerWidth;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const onResize = () => {
      const w = window.innerWidth;
      if (touch && w === lastW) return;
      lastW = w;
      first.current = true; setSize((v) => v + 1);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, { dependencies: [] });

  /** Scrolls to the middle of a service's share of the section. */
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const k = Math.max(0, Math.min(n - 1, i));
    const top = el.getBoundingClientRect().top + window.scrollY + ((k + 0.5) / n) * (el.offsetHeight - window.innerHeight);
    if (prefersReduced()) window.scrollTo(0, top); else gsap.to(window, { scrollTo: top, duration: 0.7, ease: "power3.inOut" });
  };

  const item = core[active];
  const fade = "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)";
  return (
    <section ref={root} id="core" className="relative z-10" style={{ height: `calc(100svh + ${n * STEP}vh)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden px-5 pb-5 pt-20 md:px-12 md:pb-8 md:pt-24 [@media(max-height:800px)]:md:pb-4 [@media(max-height:800px)]:md:pt-[4.5rem]">
        <div className="mx-auto w-full max-w-[1500px]">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <div data-reveal="side"><SectionTag n={3}>{p.core.eyebrow}</SectionTag></div>
              <Split className="nc-tight mt-4 text-[clamp(2rem,min(6.4vw,7.5svh),6rem)] font-medium uppercase leading-[0.95] md:mt-6 [@media(max-height:800px)]:md:mt-3"><span className="block">{p.core.headingTop}</span><span className="block" style={{ color: ORANGE }}>{p.core.headingBottom}</span></Split>
            </div>
            <p data-reveal="" className="hidden max-w-[24rem] pb-2 text-[15px] leading-snug text-black/70 md:block md:text-[17px]">{p.core.lede}</p>
          </div>
          <div className="mt-4 grid items-center gap-4 md:mt-8 md:gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14 [@media(max-height:800px)]:md:mt-3">
            <div data-reveal="" className="relative">
              <span data-band="" aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[17.8%] -translate-y-1/2 rounded-full" style={{ background: "var(--nc-ink)" }} />
              <div data-window="" className="relative h-[clamp(190px,31svh,340px)] [perspective:900px] md:h-[clamp(240px,42svh,470px)]" style={{ maskImage: fade, WebkitMaskImage: fade }}>
                {core.map((service, i) => {
                  const on = i === active;
                  return (
                    <button key={i} data-row="" type="button" aria-pressed={on} onClick={() => go(i)} className="absolute inset-x-0 top-1/2 flex cursor-pointer items-center gap-4 !rounded-full px-5 text-start md:gap-6 md:px-8" style={{ color: on ? "var(--nc-paper)" : "var(--nc-ink)" }}>
                      <span dir="ltr" className="nc-mono w-7 shrink-0 text-[12px] font-medium" style={{ color: on ? ORANGE : undefined }}>{pad2(i + 1)}</span>
                      <span className="nc-tight min-w-0 flex-1 truncate text-[clamp(1.15rem,min(2.9vw,4.6svh),2.7rem)] font-medium leading-[1.3]">{service.name}</span>
                      <span aria-hidden="true" className={`h-3 w-3 shrink-0 rounded-full transition-transform duration-300 ${on ? "scale-100" : "scale-0"}`} style={{ background: ORANGE }} />
                    </button>
                  );
                })}
              </div>
            </div>
            <div aria-live="polite" className="grid grid-cols-[auto_1fr] items-center gap-x-4 lg:block">
              <p dir="ltr" className="overflow-hidden text-[clamp(3.6rem,min(11vw,14svh),10rem)] font-medium leading-[0.85] rtl:text-end" style={{ ...NUM, color: ORANGE }}><span data-big="" className="inline-block">{pad2(active + 1)}</span></p>
              <p data-swap="" key={`d${active}`} className="min-h-[4.2em] max-w-[30rem] text-[15px] leading-snug text-black/75 md:text-[19px] lg:mt-5 lg:text-[21px]">{item.desc}</p>
              <div className="col-span-2 mt-3 flex flex-wrap items-center gap-x-5 gap-y-4 md:mt-5 lg:mt-7">
                <Cta data-swap="" key={`c${active}`} href={to("/contact")} tone="orange" accent="#fff" accentInk={ORANGE}>{p.core.cta}</Cta>
                <div className="hidden items-center gap-3 md:flex">
                  <Key label={w.prev} onClick={() => go(active - 1)}>↑</Key>
                  <Key label={w.next} orange onClick={() => go(active + 1)}>↓</Key>
                </div>
              </div>
              {/* Ten ticks: how far through the list the scroll has turned. */}
              <div className="col-span-2 mt-4 max-w-[30rem] md:mt-6">
                <div dir="ltr" aria-hidden="true" className="flex gap-1 rtl:flex-row-reverse">
                  {core.map((_, i) => <span key={i} className="h-1 flex-1 rounded-full transition-colors duration-300" style={{ background: i <= active ? ORANGE : "var(--nc-ring)" }} />)}
                </div>
                <p className="nc-mono mt-2.5 pe-14 text-[10px] font-medium uppercase leading-relaxed text-black/45 md:pe-0 md:text-[11px] [@media(max-height:800px)]:md:hidden">{w.hint}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
