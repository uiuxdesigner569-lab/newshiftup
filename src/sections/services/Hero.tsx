import { useEffect, useRef } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { INK, ORANGE, PURPLE, Rise, YELLOW, gsap, prefersReduced, to, useCopy, useEntrance, useGSAP } from "@/sections/home-new/shared";

/**
 * How the Services page opens: mid-session. Four teammates are at work on the page in front of you. They
 * carry the ten services in and drop them on the board, then keep going round: frontend selects a word of
 * the title, backend leaves a review note, QA stamps the tests and design presses the button. The bar at
 * the top says who is doing what.
 */

const TEAM = [
  { id: "fe", label: "frontend", short: "FE", bg: ORANGE, fg: INK, idle: [0.04, 0.6] },
  { id: "be", label: "backend", short: "BE", bg: PURPLE, fg: "#ffffff", idle: [0.94, 0.07] },
  { id: "ux", label: "design", short: "UX", bg: YELLOW, fg: INK, idle: [0.93, 0.62] },
  { id: "qa", label: "QA", short: "QA", bg: "#0a0a0a", fg: "#ffffff", idle: [0.02, 0.36] },
] as const;
const CHIP = [
  { bg: ORANGE, fg: INK }, { bg: "var(--nc-ink)", fg: "var(--nc-paper)" }, { bg: PURPLE, fg: "#ffffff" }, { bg: YELLOW, fg: INK },
  { bg: "var(--nc-ink)", fg: "var(--nc-paper)" }, { bg: PURPLE, fg: "#ffffff" }, { bg: YELLOW, fg: INK }, { bg: ORANGE, fg: INK },
  { bg: PURPLE, fg: "#ffffff" }, { bg: "var(--nc-ink)", fg: "var(--nc-paper)" },
];
const TILT = [-4, 3, -2, 5, 2, -5, 4, -3, 3, -2];
const WORDS = {
  en: { online: "4 online", see: "See who we build for", lgtm: "LGTM, ship it", tests: "tests: passed", doing: ["frontend is styling the title", "backend left a review", "QA is running the tests", "design is pressing the button", "the team is bringing the services in"] },
  ar: { online: "4 متصلون", see: "اعرف لمن نبني", lgtm: "تمام، جاهز للإطلاق", tests: "الاختبارات: ناجحة", doing: ["frontend يلوّن العنوان", "backend ترك مراجعة", "QA يشغّل الاختبارات", "design يضغط الزر", "الفريق يُحضر الخدمات"] },
};

export function ServicesHero() {
  const { t, lang } = useI18n();
  const p = t.servicesPage;
  const c = useCopy();
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);
  const delivered = useRef(false);
  const words = p.heroWords;
  const text = useRef(w);
  text.current = w;

  // Every position is measured against the stage, so the whole act is rebuilt when the width changes.
  const build = () => {
    const el = stage.current;
    if (!el) return;
    loop.current?.kill();
    const q = gsap.utils.selector(el);
    const box = el.getBoundingClientRect();
    const spot = (node: Element | null, fx: number, fy: number) => { const r = node?.getBoundingClientRect() ?? box; return { x: r.left - box.left + r.width * fx - 3, y: r.top - box.top + r.height * fy - 2 }; };
    // On a phone the name tags would hang off the edge, so nobody rests in the last quarter of the width.
    const home = (i: number) => ({ x: box.width * (box.width < 700 ? Math.min(TEAM[i].idle[0], 0.7) : TEAM[i].idle[0]), y: box.height * TEAM[i].idle[1] });
    const curs = TEAM.map((m) => q(`[data-cur='${m.id}']`)[0] as HTMLElement);
    const faces = q("[data-face]");
    const [fe, be, ux, qa] = curs;
    const sel = q("[data-sel]")[0], note = q("[data-note]")[0], stamp = q("[data-stamp]")[0], cta = q("[data-go]")[0], word = q("[data-word]")[0], status = q("[data-status]")[0];
    const chips = q("[data-chip]") as HTMLElement[];
    gsap.killTweensOf([...curs, ...chips, sel, note, stamp, cta, word, status, ...faces]);
    gsap.set([sel, note, stamp], { autoAlpha: 0 });
    gsap.set(faces, { y: 0, scale: 1 });
    curs.forEach((cur, i) => gsap.set(cur, { ...home(i), autoAlpha: 1, scale: 1 }));
    const move = { duration: 0.95, ease: "power3.inOut" };
    const click = (node: Element) => gsap.timeline().to(node, { scale: 0.78, duration: 0.09 }).to(node, { scale: 1, duration: 0.3, ease: "back.out(3)" });
    // The bar names whoever is acting, and their face hops.
    const say = (tl: gsap.core.Timeline, who: number, at: number | string) => {
      const line = () => { status.textContent = who < 0 ? text.current.online : text.current.doing[who]; gsap.fromTo(status, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out", overwrite: true }); };
      tl.call(line, undefined, at);
      if (who >= 0 && who < 4) tl.to(faces[who], { y: -7, scale: 1.25, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, at);
    };

    const tl = gsap.timeline();
    // First pass only: the services are carried in, each by whichever teammate is free.
    if (!delivered.current) {
      delivered.current = true;
      const crew = curs.map((cur, i) => ({ cur, i })).filter(({ cur }) => getComputedStyle(cur).display !== "none");
      const free = crew.map(() => 0.15);
      const at = crew.map(({ i }) => home(i));
      say(tl, 4, 0);
      chips.forEach((chip, k) => {
        const m = k % crew.length;
        const { cur, i } = crew[m];
        const r = chip.getBoundingClientRect();
        const slot = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
        const from = at[m];
        const t0 = free[m];
        tl.set(chip, { autoAlpha: 1 }, t0)
          .fromTo(chip, { x: from.x - slot.x, y: from.y - slot.y, scale: 0.2, rotation: TILT[k % TILT.length] * 5 }, { x: 0, y: 0, scale: 1, rotation: TILT[k % TILT.length], duration: 0.62, ease: "power3.inOut", immediateRender: false }, t0)
          .to(cur, { x: slot.x, y: slot.y, duration: 0.62, ease: "power3.inOut" }, t0)
          .fromTo(chip.firstElementChild, { scale: 1 }, { scale: 1.14, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1 }, t0 + 0.6)
          .to(cur, { ...home(i), duration: 0.4, ease: "power2.inOut" }, t0 + 0.68);
        free[m] = t0 + 1.1;
      });
    } else {
      chips.forEach((chip, k) => gsap.set(chip, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: TILT[k % TILT.length] }));
    }

    const acts = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
    // frontend drags a selection across the last word; the word takes its colour and its letters hop
    say(acts, 0, 0.2);
    acts.to(fe, { ...spot(sel, 0, 0), ...move }, 0.2)
      .set(sel, { autoAlpha: 1, scaleX: 0, scaleY: 0, transformOrigin: "0% 0%" })
      .to(fe, { ...spot(sel, 1, 1), duration: 0.7, ease: "power2.inOut" }, ">")
      .to(sel, { scaleX: 1, scaleY: 1, duration: 0.7, ease: "power2.inOut" }, "<")
      .to(word, { color: ORANGE, duration: 0.3 }, ">-0.1")
      .fromTo(word.querySelectorAll(".nc-rise > span"), { y: 0 }, { y: -0.14 * parseFloat(getComputedStyle(word).fontSize), duration: 0.16, ease: "power2.out", stagger: 0.04, yoyo: true, repeat: 1 }, "<")
      .to(fe, { ...home(0), ...move }, ">0.3")
      .to(sel, { autoAlpha: 0, duration: 0.4 }, ">0.2");
    // backend leaves a review note
    say(acts, 1, 2.1);
    acts.to(be, { ...spot(note, 0.5, 0.6), ...move }, 2.1)
      .add(click(be), ">")
      .fromTo(note, { autoAlpha: 0, scale: 0, rotation: -14 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.55, ease: "back.out(2.4)" }, ">-0.2")
      .to(be, { ...home(1), ...move }, ">0.4");
    // QA stamps the tests
    say(acts, 2, 3.9);
    acts.to(qa, { ...spot(stamp, 0.5, 0.5), ...move }, 3.9)
      .add(click(qa), ">")
      .fromTo(stamp, { autoAlpha: 0, scale: 2.2, rotation: 24 }, { autoAlpha: 1, scale: 1, rotation: 7, duration: 0.4, ease: "back.out(2)" }, ">-0.25")
      .to(qa, { ...home(3), ...move }, ">0.4");
    // design presses the button, and the press runs through the services like a wave
    say(acts, 3, 5.6);
    acts.to(ux, { ...spot(cta, 0.5, 0.55), ...move }, 5.6)
      .add(click(ux), ">")
      .to(cta, { scale: 1.1, duration: 0.14, ease: "power2.out" }, "<")
      .to(cta, { scale: 1, duration: 0.6, ease: "elastic.out(1,0.4)" }, ">")
      .fromTo(q("[data-ripple]"), { scale: 0.6, autoAlpha: 0.7 }, { scale: 1.9, autoAlpha: 0, duration: 0.8, ease: "power2.out" }, "<-0.1")
      .to(chips, { y: -12, duration: 0.2, ease: "power2.out", stagger: { each: 0.05, yoyo: true, repeat: 1 } }, "<")
      .to(ux, { ...home(2), ...move }, ">-0.5");
    say(acts, -1, ">");
    acts.to([note, stamp], { autoAlpha: 0, scale: 0.6, duration: 0.35, stagger: 0.1 }, ">1.6")
      .to(word, { color: "inherit", duration: 0.3, clearProps: "color" }, "<");
    tl.add(acts, ">0.2");
    loop.current = tl;
  };

  useEntrance(root, (tl) => {
    delivered.current = false;
    tl.set("[data-chip]", { autoAlpha: 0, x: 0, y: 0 }, 0)
      .fromTo("[data-hv='label']", { autoAlpha: 0, y: -16, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.8)" }, 0)
      .fromTo("h1 .nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1.05, ease: "ncOut", stagger: 0.035 }, 0.15)
      .fromTo("[data-face]", { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(2.6)", stagger: 0.07 }, 0.2)
      .fromTo("[data-dots]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: "power1.out" }, 0.2)
      .fromTo("[data-hv='copy']", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut", stagger: 0.12 }, 0.8)
      .call(() => { const el = stage.current; if (el) TEAM.forEach((m, i) => gsap.set(el.querySelector(`[data-cur='${m.id}']`), { x: el.offsetWidth * (el.offsetWidth < 700 ? Math.min(m.idle[0], 0.7) : m.idle[0]), y: el.offsetHeight * m.idle[1] })); }, undefined, 1)
      .fromTo("[data-cur]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2.4)", stagger: 0.12 }, 1.1)
      .add(build, 1.9);
  });
  useEffect(() => {
    let width = window.innerWidth, timer = 0;
    const onResize = () => { if (window.innerWidth === width) return; width = window.innerWidth; window.clearTimeout(timer); timer = window.setTimeout(() => { if (loop.current) build(); }, 250); };
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); window.clearTimeout(timer); loop.current?.kill(); loop.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useGSAP(() => {
    // Without motion the board is simply laid out: no cursors, every service in its place.
    if (prefersReduced()) { gsap.set("[data-cur]", { display: "none" }); gsap.set("[data-chip]", { autoAlpha: 1, rotation: (i: number) => TILT[i % TILT.length] }); return; }
    gsap.to("[data-live]", { scale: 1.7, autoAlpha: 0.2, duration: 0.9, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.utils.toArray<HTMLElement>("[data-cur] > span", root.current).forEach((el, i) => gsap.to(el, { x: i % 2 ? 7 : -7, y: i % 2 ? -6 : 6, duration: 1.7 + i * 0.25, ease: "sine.inOut", repeat: -1, yoyo: true }));
  }, { scope: root });

  const jump = () => { const el = document.getElementById("audiences"); if (el) gsap.to(window, { scrollTo: el, duration: prefersReduced() ? 0 : 1, ease: "power3.inOut" }); };
  return (
    <section ref={root} className="relative z-10 overflow-hidden px-5 pb-14 pt-32 md:px-12 md:pb-20 md:pt-40">
      <span data-in="" data-dots="" aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(var(--nc-hair) 1.3px, transparent 1.4px)", backgroundSize: "26px 26px", maskImage: "radial-gradient(ellipse 62% 58% at 50% 46%, #000 25%, transparent 78%)", WebkitMaskImage: "radial-gradient(ellipse 62% 58% at 50% 46%, #000 25%, transparent 78%)" }} />
      <div ref={stage} className="relative mx-auto max-w-[1180px] py-4 text-center md:py-10">
        <div data-in="" data-hv="label" className="mx-auto flex w-fit items-center gap-3 rounded-full border py-1.5 pe-4 ps-1.5" style={{ borderColor: "var(--nc-hair)", background: "var(--nc-paper)" }}>
          <span dir="ltr" className="flex">
            {TEAM.map((m, i) => <span key={m.id} data-face="" className={`nc-mono flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-semibold ring-2 ring-[var(--nc-paper)] ${i ? "-ml-2" : ""}`} style={{ background: m.bg, color: m.fg }}>{m.short}</span>)}
          </span>
          <span className="nc-mono flex items-center gap-2 text-[10px] font-medium uppercase md:text-[11px]">
            <span className="relative flex h-2 w-2"><span data-live="" className="absolute inset-0 rounded-full bg-[#2fbf71]" /><span className="relative h-2 w-2 rounded-full bg-[#2fbf71]" /></span>
            {/* Every line the bar can show is laid in the same cell, so the bar keeps one width while the text changes. */}
            <span aria-hidden="true" className="inline-grid whitespace-nowrap text-start">
              {[w.online, ...w.doing].map((line) => <span key={line} className="invisible col-start-1 row-start-1">{line}</span>)}
              <span data-status="" className="col-start-1 row-start-1">{w.online}</span>
            </span>
            <span className="sr-only">{p.heroLabel}</span>
          </span>
        </div>
        <h1 className={`nc-tight mt-7 font-medium ${lang === "ar" ? "text-[clamp(2.9rem,8.2vw,7.8rem)]" : "text-[clamp(3rem,9.4vw,9rem)] leading-[0.98]"}`}>
          {words.map((word, i) => (
            <span key={i}>
              {i === words.length - 1 ? (
                <span data-word="" className="relative inline-block">
                  <Rise text={word} />
                  <span data-sel="" aria-hidden="true" className="pointer-events-none invisible absolute -inset-x-[0.1em] inset-y-[0.02em] border-2" style={{ borderColor: ORANGE, background: "rgba(255,107,53,.12)" }}>
                    {["-left-1.5 -top-1.5", "-right-1.5 -top-1.5", "-bottom-1.5 -left-1.5", "-bottom-1.5 -right-1.5"].map((at) => <span key={at} className={`absolute h-2.5 w-2.5 border-2 bg-white ${at}`} style={{ borderColor: ORANGE }} />)}
                  </span>
                </span>
              ) : <Rise text={word} />}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>
        <p data-in="" data-hv="copy" className="mx-auto mt-6 max-w-[34rem] text-[15px] leading-snug text-black/70 md:text-[17px]">{p.heroSub}</p>
        <div data-in="" data-hv="copy" className="mt-7 flex flex-wrap justify-center gap-2.5">
          <span data-go="" className="relative inline-block">
            <span data-ripple="" aria-hidden="true" className="pointer-events-none invisible absolute inset-0 rounded-full border-2" style={{ borderColor: ORANGE }} />
            <Link href={to("/contact")} className="nc-keep group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full pe-1.5 ps-5 text-sm font-medium text-white" style={{ background: ORANGE }}>
              {c.start}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100">→</span>
            </Link>
          </span>
          <button type="button" onClick={jump} className="inline-flex h-12 cursor-pointer items-center !rounded-full bg-black px-6 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.04]">{w.see}</button>
        </div>
        {/* The ten services, dropped on the board one by one */}
        <ul className="mx-auto mt-12 flex max-w-[940px] flex-wrap justify-center gap-x-2 gap-y-3 md:mt-16 md:gap-x-3 md:gap-y-4">
          {p.marquee.map((item, k) => {
            const tone = CHIP[k % CHIP.length];
            return (
              <li key={k} data-chip="" style={{ visibility: "hidden" }}>
                <span className="block cursor-default rounded-full px-4 py-2 text-[13px] font-medium transition-transform duration-300 hover:scale-110 md:px-6 md:py-3 md:text-[17px]" style={{ background: tone.bg, color: tone.fg }}>{item}</span>
              </li>
            );
          })}
        </ul>
        <span data-note="" aria-hidden="true" className="nc-keep invisible absolute start-[1%] top-[9%] rounded-[18px] rounded-es-[4px] px-4 py-2.5 text-[13px] font-medium text-white shadow-[0_14px_28px_-12px_rgba(0,0,0,.5)] max-md:hidden md:text-[15px] lg:start-[3%]" style={{ background: PURPLE }}>{w.lgtm}</span>
        <span data-stamp="" aria-hidden="true" className="nc-mono invisible absolute end-[1%] top-[47%] rounded-xl border-[3px] px-3 py-2 text-[11px] font-semibold uppercase max-md:hidden md:text-[13px]" style={{ borderColor: "#2fbf71", color: "#2fbf71", background: "var(--nc-paper)" }}>{w.tests}</span>
        {TEAM.map((m, i) => (
          <span key={m.id} data-in="" data-cur={m.id} aria-hidden="true" dir="ltr" className={`pointer-events-none absolute left-0 top-0 z-20 ${i === 1 || i === 3 ? "max-md:hidden" : ""}`}>
            <span className="relative block">
              <svg width="26" height="30" viewBox="0 0 26 30" className="block drop-shadow-[0_3px_5px_rgba(0,0,0,.3)]"><path d="M3 2 22.5 13.6l-8.8 2.3L9.2 24.6Z" fill={m.bg} stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" /></svg>
              <span className="nc-mono absolute left-[17px] top-[21px] whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium" style={{ background: m.bg, color: m.fg }}>{m.label}</span>
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}
