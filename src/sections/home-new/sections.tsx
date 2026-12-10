import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";
import { SOCIALS } from "@/components/SocialLinks";
import { Go, GoMark, INK, ORANGE, PAPER, PURPLE, ScrollTrigger, SectionTag, Split, WHATSAPP, gsap, pad2, prefersReduced, to, useCopy, useGSAP, useParallax, useReveal } from "./shared";
import { Cta } from "./Cta";
import { ReachTools, ReachToolsRow } from "@/sections/services/Stack";

/* ───────────────────────── Work: a draggable strip of real projects ───────────────────────── */

const smooth = (v: number) => { const k = v < 0 ? 0 : v > 1 ? 1 : v; return k * k * (3 - 2 * k); };

/**
 * The outline of one card. Each card owns half of the gap on either side, and normally sits
 * inset by that half gap with round corners. `sl` / `sr` (0…1) pull the left / right edge out
 * to the divider around height `cy`, so two neighbours meet and read as one sheet.
 */
function cardPath(T: number, H: number, g: number, r: number, sl: number, sr: number, cy: number) {
  const ys: number[] = [];
  for (let i = 0; i <= 8; i++) ys.push((r * i) / 8);
  for (let i = 1; i < 18; i++) ys.push(r + ((H - 2 * r) * i) / 18);
  for (let i = 0; i <= 8; i++) ys.push(H - r + (r * i) / 8);
  const inset = (y: number, s: number) => {
    const d = y < r ? r - y : y > H - r ? y - (H - r) : 0;
    const corner = d ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
    if (s <= 0.001) return g + corner;
    const reach = H * (0.18 + 1.15 * s);
    return (g + corner) * (1 - s * smooth(1 - Math.abs(y - cy) / reach));
  };
  let d = "";
  for (let i = 0; i < ys.length; i++) d += `${i ? "L" : "M"}${(T - inset(ys[i], sr)).toFixed(1)} ${ys[i].toFixed(1)}`;
  for (let i = ys.length - 1; i >= 0; i--) d += `L${inset(ys[i], sl).toFixed(1)} ${ys[i].toFixed(1)}`;
  return `path("${d}Z")`;
}

/** The projects the home page shows, in the order it shows them. */
const HOME_ORDER = ["big-hero", "bit-w-byte", "kitopia-lab", "sherbo-assistant", "sherbinis-academy"];

export function Showcase({ n: tag = 3 }: { n?: number }) {
  const { t, isRTL } = useI18n();
  const c = useCopy();
  const all = useCaseStudies();
  const items = useMemo(() => HOME_ORDER.map((slug) => all.find((it) => it.slug === slug)).filter((it): it is NonNullable<typeof it> => !!it), [all]);
  const n = items.length;
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const faces = useRef<(HTMLAnchorElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useReveal(root);

  /*
   * The strip is pinned (sticky) in the middle of the screen while the page scrolls through
   * `scrollLen`; that scroll distance is what moves the cards, so the page only carries on
   * once the last project has been reached. Dragging the strip scrolls the page by the same rule.
   */
  useGSAP(() => {
    const vp = viewport.current, tr = track.current, sk = stick.current;
    if (!vp || !tr || !sk) return;
    const reduced = prefersReduced();
    const dir = isRTL ? -1 : 1;
    const st = { pos: 0 };
    const PAD = 16;
    let cardW = 1, gap = 1, span = 1, H = 1, vpW = 1, radius = 26, shown = -1;
    let step = 1, scrollLen = 1, stickTop = 0, y0 = 0, target = 0;
    let dragging = false, startX = 0, startY = 0, moved = 0, lastX = 0, lastT = 0, vel = 0;
    let px = -1, py = 0, inside = false, cy = 0, lastPos = 0, tilt = 0, press = 0;
    let lastScroll = 0, lastScrollY = window.scrollY, scrollDir = 1, settling = false;
    const off = new Array<number>(n).fill(0);
    const pullL = new Array<number>(n).fill(0);
    const pullR = new Array<number>(n).fill(0);
    const cap = new Array<number>(n).fill(0);
    const drawn = new Array<string>(n).fill("");

    const place = () => {
      for (let i = 0; i < n; i++) {
        const el = cards.current[i];
        if (!el) continue;
        off[i] = i - st.pos;
        el.style.transform = `translate3d(${dir * off[i] * span}px,0,0) rotate(${tilt.toFixed(3)}deg) scale(${(1 - press * 0.035).toFixed(4)})`;
        el.style.visibility = Math.abs(off[i]) > 2.6 ? "hidden" : "visible";
      }
      const a = Math.max(0, Math.min(n - 1, Math.round(st.pos)));
      if (a !== shown) { shown = a; setActive(a); }
    };
    const measure = () => {
      const w = window.innerWidth, vh = window.innerHeight;
      const mobile = w < 768;
      vpW = vp.clientWidth;
      cardW = Math.min(w * (mobile ? 0.82 : 0.46), vh * 0.5 * 1.6);
      gap = mobile ? 16 : w * 0.045;
      radius = mobile ? 18 : 26;
      span = cardW + gap;
      H = (cardW * 10) / 16;
      vp.style.height = `${H + PAD * 2}px`;
      cards.current.forEach((el) => { if (el) { el.style.width = `${span}px`; el.style.height = `${H}px`; el.style.marginLeft = `${-span / 2}px`; el.style.top = `${PAD}px`; } });
      step = Math.max(380, vh * 0.62);
      scrollLen = step * (n - 1);
      const block = sk.offsetHeight;
      stickTop = Math.max(mobile ? 70 : 84, (vh - block) / 2);
      sk.style.top = `${stickTop}px`;
      tr.style.height = `${block + scrollLen}px`;
      drawn.fill("");
      place();
    };
    const yOf = (index: number) => y0 + Math.max(0, Math.min(n - 1, index)) * step;
    const glide = (index: number, duration = 0.7, ease = "power2.inOut") => {
      settling = true;
      gsap.to(window, { scrollTo: { y: yOf(index), autoKill: true }, duration: reduced ? 0 : duration, ease, overwrite: true, onComplete: () => { settling = false; }, onInterrupt: () => { settling = false; } });
    };

    // One ticker frame: where the page scroll puts the strip, tilt from its real speed, the pull of each edge toward the pointer, then the outlines.
    // The strip only needs its frame loop while it is on (or about to come on) screen. Off screen the loop
    // would still measure the page and restyle every card on every frame, which is most of a phone's frame budget.
    let near = false;
    const io = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; }, { rootMargin: "100% 0px" });
    io.observe(tr);
    const tick = (_time: number, delta: number) => {
      if (!near && !dragging && !settling) return;
      const dt = Math.max(1, Math.min(50, delta));
      const top = tr.getBoundingClientRect().top;
      y0 = window.scrollY + top - stickTop;
      const prog = (stickTop - top) / scrollLen;
      target = Math.max(0, Math.min(1, prog)) * (n - 1);
      if (meter.current) meter.current.style.transform = `scaleX(${(target / (n - 1)).toFixed(4)})`;
      st.pos += (target - st.pos) * (reduced ? 1 : 1 - Math.exp(-dt / (dragging ? 45 : 130)));
      // Let go between two projects: finish the move in the direction the page was going.
      if (!dragging && !settling && !reduced && prog > 0.004 && prog < 0.996 && performance.now() - lastScroll > 170) {
        const snap = scrollDir > 0 ? Math.ceil(target - 0.12) : Math.floor(target + 0.12);
        if (Math.abs(snap - target) > 0.012) glide(snap, 0.55);
      }
      const speed = (-dir * (st.pos - lastPos) * span) / dt; // px per ms on screen
      lastPos = st.pos;
      const k = 1 - Math.exp(-dt / 110);
      tilt += ((reduced ? 0 : Math.max(-4.5, Math.min(4.5, -speed * 2.6))) - tilt) * k;
      press += ((dragging ? 1 : 0) - press) * k;
      cy += (py - PAD - cy) * (1 - Math.exp(-dt / 90));
      place();
      const calm = 1 - Math.min(1, Math.abs(speed) * 3 + press);
      const range = Math.max(gap * 1.6, vpW * 0.1);
      const capRange = span * 0.62;
      for (let i = 0; i < n; i++) {
        const bar = bars.current[i];
        if (Math.abs(off[i]) > 2.6) { if (bar) bar.style.visibility = "hidden"; continue; }
        const cx = vpW / 2 + dir * off[i] * span;
        const live = inside && !reduced ? calm : 0;
        // The first card has no neighbour before it and the last none after it, so those edges never stretch.
        const before = dir > 0 ? i > 0 : i < n - 1, after = dir > 0 ? i < n - 1 : i > 0;
        const tl = before ? live * smooth(1 - Math.abs(px - (cx - span / 2)) / range) : 0;
        const trr = after ? live * smooth(1 - Math.abs(px - (cx + span / 2)) / range) : 0;
        pullL[i] += (tl - pullL[i]) * k;
        pullR[i] += (trr - pullR[i]) * k;
        const face = faces.current[i];
        if (face) {
          const key = pullL[i] < 0.004 && pullR[i] < 0.004 ? "rest" : `${pullL[i].toFixed(3)}|${pullR[i].toFixed(3)}|${cy.toFixed(0)}`;
          if (key !== drawn[i]) { drawn[i] = key; face.style.clipPath = cardPath(span, H, gap / 2, radius, key === "rest" ? 0 : pullL[i], key === "rest" ? 0 : pullR[i], cy); }
        }
        // The divider after this card: a hairline that swells into a capsule as the pointer comes near.
        if (bar) {
          const bx = dir * (off[i] + 0.5) * span;
          cap[i] += (live * smooth(1 - Math.abs(px - (vpW / 2 + bx)) / capRange) - cap[i]) * k;
          const s = cap[i];
          const bw = 1 + s * (gap * 0.52 - 1);
          bar.style.visibility = "visible";
          bar.style.width = `${bw.toFixed(1)}px`;
          bar.style.transform = `translate3d(${(bx - bw / 2).toFixed(1)}px,0,0)`;
          bar.style.backgroundColor = s > 0.03 ? "var(--nc-cap)" : "var(--nc-hair)";
          bar.style.boxShadow = s > 0.03 ? `0 8px ${(22 * s).toFixed(0)}px rgba(0,0,0,${(0.14 * s).toFixed(3)})` : "none";
        }
      }
    };

    const pillX = pill.current ? gsap.quickTo(pill.current, "x", { duration: 0.35, ease: "power3.out" }) : null;
    const pillY = pill.current ? gsap.quickTo(pill.current, "y", { duration: 0.35, ease: "power3.out" }) : null;
    const showPill = (on: boolean) => { if (pill.current) gsap.to(pill.current, { scale: on ? 1 : 0, autoAlpha: on ? 1 : 0, duration: 0.3, ease: on ? "back.out(2)" : "power2.in", overwrite: "auto" }); };
    const trackPointer = (e: PointerEvent) => {
      const r = vp.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      pillX?.(px + 16); pillY?.(py + 18);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      trackPointer(e);
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      const now = performance.now();
      if (now > lastT) vel = vel * 0.6 + ((e.clientX - lastX) / (now - lastT)) * 0.4;
      lastX = e.clientX; lastT = now;
      window.scrollTo(0, Math.max(y0, Math.min(y0 + scrollLen, startY - ((dir * dx) / span) * step)));
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      vp.style.cursor = "grab";
      if (pill.current) gsap.to(pill.current, { scale: 1, duration: 0.25, overwrite: "auto" });
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (moved < 4) return;
      const stale = performance.now() - lastT > 90;
      glide(Math.round(target - (dir * (stale ? 0 : vel) * 300) / span), 1, "ncSnap");
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      gsap.killTweensOf(window);
      settling = false;
      dragging = true; moved = 0; vel = 0;
      startX = lastX = e.clientX; lastT = performance.now();
      startY = Math.max(y0, Math.min(y0 + scrollLen, window.scrollY));
      vp.style.cursor = "grabbing";
      if (pill.current) gsap.to(pill.current, { scale: 0.86, duration: 0.2, overwrite: "auto" });
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };
    const onClick = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      glide(Math.round(target) + (e.key === "ArrowRight" ? 1 : -1) * dir);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastScrollY) scrollDir = y > lastScrollY ? 1 : -1;
      lastScrollY = y; lastScroll = performance.now();
    };
    const onHover = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; inside = true; trackPointer(e); };
    const onEnter = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; inside = true; trackPointer(e); cy = py - PAD; showPill(true); };
    const onLeave = () => { inside = false; showPill(false); };
    // On a phone the address bar slides in and out as the page scrolls, and each time the browser fires
    // `resize` with a new height. The strip's scroll length is worked out from that height, so measuring
    // again then made the page above the footer grow and shrink under the reader's finger and the view
    // jumped on its own. Only a real change of width (rotation, a resized window) lays the strip out again.
    let lastW = window.innerWidth, lastH = window.innerHeight;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      const barOnly = w === lastW && (touch || Math.abs(h - lastH) < 1);
      lastW = w; lastH = h;
      if (barOnly) return;
      measure(); ScrollTrigger.refresh();
    };

    measure();
    lastPos = st.pos;
    gsap.ticker.add(tick);
    vp.addEventListener("pointerdown", onDown);
    vp.addEventListener("pointermove", onHover);
    vp.addEventListener("pointerenter", onEnter);
    vp.addEventListener("pointerleave", onLeave);
    vp.addEventListener("click", onClick, true);
    vp.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      gsap.ticker.remove(tick); gsap.killTweensOf(window); io.disconnect();
      vp.removeEventListener("pointerdown", onDown);
      vp.removeEventListener("pointermove", onHover);
      vp.removeEventListener("pointerenter", onEnter);
      vp.removeEventListener("pointerleave", onLeave);
      vp.removeEventListener("click", onClick, true);
      vp.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, { dependencies: [isRTL, n], scope: root });

  useEffect(() => {
    if (caption.current && !prefersReduced()) gsap.fromTo(caption.current.children, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out", stagger: 0.06 });
  }, [active]);

  const item = items[active];
  return (
    <section ref={root} id="work" className="relative z-10 pb-16 pt-16 md:pb-24 md:pt-24">
      <div className="px-6 text-center">
        <div data-reveal="side"><SectionTag n={tag}>{t.headings.work.eyebrow}</SectionTag></div>
        <Split className="nc-tight mx-auto mt-6 text-[clamp(2.3rem,5vw,4.6rem)] font-normal leading-[1.03]">
          {c.workTitle.map((line) => <span key={line} className="block">{line}</span>)}
        </Split>
        <p data-reveal="" className="mx-auto mt-5 max-w-[30rem] text-[15px] leading-snug text-black/70 md:text-base">{c.workSub}</p>
      </div>
      <div ref={track} className="relative mt-8 md:mt-12">
        <div ref={stick} className="sticky top-24">
          <div data-reveal="">
            <div ref={viewport} data-cursor={c.drag} tabIndex={0} role="group" aria-roledescription="carousel" aria-label={c.seeWork} className="relative select-none overflow-hidden" style={{ cursor: "grab", touchAction: "pan-y" }}>
              {items.slice(0, -1).map((it, i) => (
                <span key={`bar-${it.slug}`} ref={(el) => { bars.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-full rounded-full max-md:hidden" style={{ width: 1, backgroundColor: "var(--nc-hair)", willChange: "transform,width" }} />
              ))}
              {items.map((it, i) => (
                <div key={it.slug} ref={(el) => { cards.current[i] = el; }} className="absolute left-1/2" style={{ willChange: "transform" }}>
                  <Link href={to(`/case-studies/${it.slug}`)} draggable={false} aria-label={it.title} ref={(el) => { faces.current[i] = el; }} className="absolute inset-0 block cursor-pointer bg-black/5">
                    <img src={it.image} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover" />
                  </Link>
                </div>
              ))}
            </div>
            <div className="mx-auto mt-3 flex max-w-[46rem] items-center gap-4 px-6">
              <span dir="ltr" className="nc-mono shrink-0 text-[11px] font-medium text-black/50"><span className="text-black">{pad2(active + 1)}</span> / {pad2(n)}</span>
              <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-black/15"><span ref={meter} className="block h-full rounded-full" style={{ background: ORANGE, transform: "scaleX(0)", transformOrigin: isRTL ? "right" : "left" }} /></span>
              <Link href={to("/case-studies")} className="nc-mono group flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-[11px] font-medium uppercase text-black">
                {c.allWork}<GoMark className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
            </div>
            <div ref={caption} className="mt-1 flex min-h-[5.5rem] flex-col items-center gap-3 px-6 text-center" aria-live="polite">
              <p className="text-sm font-medium md:text-base">{item.title} <span className="text-black/45">· {item.tagline}</span></p>
              <div className="flex flex-wrap justify-center gap-2 max-md:hidden">
                {item.services.slice(0, 5).map((sv) => <span key={sv} className="nc-mono rounded-md border border-black/15 bg-black/[0.04] px-2.5 py-1 text-[10px] uppercase text-black/60">{sv}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

export function Faq({ n = 7, askHref }: { n?: number; askHref?: string }) {
  const { t } = useI18n();
  const c = useCopy();
  const items = t.contact.faq.items.slice(0, 10);
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);
  const bodies = useRef<(HTMLDivElement | null)[]>([]);
  const first = useRef(true);
  useReveal(root);

  useEffect(() => {
    const instant = first.current || prefersReduced();
    first.current = false;
    bodies.current.forEach((el, i) => { if (el) gsap.to(el, { height: i === open ? "auto" : 0, duration: instant ? 0 : 0.55, ease: "ncInOut", overwrite: true }); });
  }, [open]);

  return (
    <section ref={root} id="faq" className="relative z-10 px-6 pb-28 pt-10 md:px-12 md:pb-36 md:pt-16">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[0.8fr_1fr] md:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <div data-reveal="side"><SectionTag n={n}>{t.headings.faq.eyebrow}</SectionTag></div>
          <Split className="nc-tight mt-6 text-[clamp(3rem,6.2vw,5.6rem)] font-normal uppercase leading-[0.96]">
            {c.faqTitle.map((line) => <span key={line} className="block">{line}</span>)}
          </Split>
          <p data-reveal="" className="mt-5 max-w-[22rem] text-[15px] leading-snug text-black/70">{t.headings.faq.supporting}</p>
          <Cta data-reveal="" href={askHref ?? to("/contact")} className="mt-7">{c.ask}</Cta>
        </div>
        <div data-reveal="kids" className="flex flex-col gap-1.5">
          {items.map((it, i) => {
            const isOpen = i === open;
            return (
              <div key={i} className="relative overflow-hidden rounded-[24px] transition-colors duration-300 md:rounded-[28px]" style={{ background: isOpen ? ORANGE : "transparent" }}>
                <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex w-full cursor-pointer items-center gap-4 !rounded-none px-3 py-3 text-start md:px-4 md:py-3.5">
                  <span className="nc-keep nc-mono flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-medium text-white transition-colors duration-300 md:h-10 md:w-10" style={{ background: isOpen ? INK : ORANGE }}>{pad2(i + 1)}</span>
                  <span className={`text-[15px] font-medium leading-snug transition-colors duration-300 md:text-[17px] ${isOpen ? "text-white" : "text-black"}`}>{it.q}</span>
                </button>
                <div ref={(el) => { bodies.current[i] = el; }} className="h-0 overflow-hidden" aria-hidden={!isOpen}>
                  <div className="pb-4 pe-4 ps-[4.25rem] md:pb-5 md:pe-28 md:ps-[4.75rem]">
                    <p className="rounded-[18px] px-4 py-3.5 text-sm leading-relaxed text-black/80 md:text-[15px]" style={{ background: "var(--nc-paper)" }}>{it.a}</p>
                  </div>
                </div>
                <span aria-hidden="true" className="nc-mono pointer-events-none absolute end-5 top-2 text-[84px] font-medium leading-none text-black/15 transition-opacity duration-300 max-md:hidden" style={{ opacity: isOpen ? 1 : 0 }}>{pad2(i + 1)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Reach: the dark "send us your idea" scene ───────────────────────── */

// What we build, as loose tags drifting around the scene (t.about.whoWeAre.tags, in order).
const TAGS = [
  { pos: "start-[3%] top-[4%]", par: 60, rot: -8, look: "line" },
  { pos: "start-[30%] top-[7%]", par: 110, rot: 6, look: "orange" },
  { pos: "start-[46%] top-[1%]", par: 40, rot: -4, look: "line" },
  { pos: "start-[24%] bottom-[5%]", par: 90, rot: 8, look: "paper" },
  { pos: "start-[52%] bottom-[9%]", par: 140, rot: -10, look: "purple" },
  { pos: "end-[26%] bottom-[2%]", par: 70, rot: 5, look: "line" },
] as const;
const TAG_LOOK = {
  line: { background: "#0c0c0c", color: "#fff", border: "1px solid rgba(255,255,255,.16)", dot: ORANGE },
  orange: { background: ORANGE, color: "#fff", border: "1px solid transparent", dot: "#fff" },
  purple: { background: PURPLE, color: "#fff", border: "1px solid transparent", dot: "#fff" },
  paper: { background: PAPER, color: INK, border: "1px solid transparent", dot: PURPLE },
};

/** What the scene says on each page: the same table, a different conversation. */
export type Scene = "home" | "about" | "services" | "work" | "project" | "contact";
type Words = [string, number][];
type SceneCopy = { a: Words; b: Words; card: string; text: string; label: string; unit: string };
const SCENES: Record<"en" | "ar", Record<Scene, SceneCopy>> = {
  en: {
    home: { a: [["Your", 0], ["Idea", 1], ["In", 0]], b: [["Our Inbox", 0]], card: "Start a project", text: "Tell us what you want built in a few lines. We read every message and reply within 24 hours.", label: "", unit: "" },
    about: { a: [["Now", 0], ["You", 1], ["Know Us.", 0]], b: [["Let's Meet.", 0]], card: "Work with us", text: "Tell us what you run today and what you need it to do. We'll show you how we would build it.", label: "Building since", unit: "and still shipping" },
    services: { a: [["Pick", 0], ["One,", 1], ["Or", 0]], b: [["Mix Them All", 0]], card: "Not sure what you need?", text: "Describe the problem in your own words. We'll come back with the right stack and the right mix of services for it.", label: "Core services", unit: "under one roof" },
    work: { a: [["Yours", 1], ["Could Be", 0]], b: [["The Next One", 0]], card: "Add your project", text: "Every project here started as one short message. Send yours and we reply within 24 hours.", label: "Projects shipped", unit: "and counting" },
    project: { a: [["Want", 0], ["Something", 0]], b: [["Like", 0], ["This?", 1]], card: "Build yours", text: "Liked this one? Tell us what you have in mind and we'll scope a build that fits your business.", label: "On this project", unit: "disciplines, one team" },
    contact: { a: [["Rather", 0], ["Just", 0]], b: [["Talk", 1], ["To Us?", 0]], card: "Skip the form", text: "Message us on WhatsApp or by email. A real person reads it and answers within a day.", label: "", unit: "" },
  },
  ar: {
    home: { a: [["فكرتك", 1], ["تبدأ", 0]], b: [["برسالة واحدة", 0]], card: "ابدأ مشروعك", text: "اكتب لنا ما تريد بناءه في سطور قليلة. نقرأ كل رسالة ونردّ خلال 24 ساعة.", label: "", unit: "" },
    about: { a: [["أصبح لديك فكرة عن", 0], ["Shift Up،", 1]], b: [["والآن حان دورك", 0], ["لتعرّفنا بنفسك.", 1]], card: "اعمل معنا", text: "أخبرنا بما تعمل عليه اليوم وما تحتاجه منه، ونريك كيف نبنيه لك.", label: "نبني منذ", unit: "وما زلنا نُطلق" },
    services: { a: [["ابدأ بتحديد", 0], ["احتياجاتك،", 1]], b: [["واختر الحلّ المناسب لك.", 0]], card: "لست متأكدًا ممّا تحتاج؟", text: "اشرح لنا المشكلة بكلماتك، ونعود إليك بالتقنيات والخدمات المناسبة لها.", label: "خدمات أساسية", unit: "تحت سقف واحد" },
    work: { a: [["حان الوقت لنضيف", 0], ["مشروعك", 1]], b: [["إلى رحلتنا", 0]], card: "أضف مشروعك", text: "كل مشروع هنا بدأ برسالة قصيرة. أرسل رسالتك ونردّ خلال 24 ساعة.", label: "مشروعًا أطلقناه", unit: "والعدد يزيد" },
    project: { a: [["تريد", 0], ["شيئًا", 0]], b: [["مثل", 0], ["هذا؟", 1]], card: "ابنِ مشروعك", text: "أعجبك هذا المشروع؟ أخبرنا بما تفكّر فيه ونحدّد لك نسخة تُبنى على مقاس عملك.", label: "في هذا المشروع", unit: "تخصّصات وفريق واحد" },
    contact: { a: [["ابدأ", 0], ["بالتحدّث معنا", 1]], b: [["عن مشروعك.", 0]], card: "بدون نموذج", text: "راسلنا على واتساب أو بالبريد. يقرأ رسالتك شخص حقيقي ويردّ خلال يوم.", label: "", unit: "" },
  },
};
// The big shape's colour and what is drawn on it.
const SHAPES: Record<Scene, { color: string; ink: string; card: string }> = {
  home: { color: PURPLE, ink: "#fff", card: ORANGE },
  about: { color: ORANGE, ink: "#fff", card: PURPLE },
  services: { color: "#FFB100", ink: INK, card: PURPLE },
  work: { color: PURPLE, ink: "#fff", card: ORANGE },
  project: { color: PURPLE, ink: "#fff", card: ORANGE },
  contact: { color: ORANGE, ink: "#fff", card: PURPLE },
};
function Glyph({ scene, ink }: { scene: Scene; ink: string }) {
  const line = { fill: "none", stroke: ink, strokeWidth: 34, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (scene === "about") return <g><circle cx="150" cy="170" r="22" fill={ink} /><circle cx="250" cy="170" r="22" fill={ink} /><path d="M126 242q74 74 148 0" {...line} /></g>;
  if (scene === "services") return <g fill={ink}><rect x="92" y="112" width="216" height="50" rx="25" /><rect x="92" y="186" width="156" height="50" rx="25" /><rect x="92" y="260" width="96" height="50" rx="25" /></g>;
  if (scene === "work") return <path d="M200 76c10 82 42 114 124 124-82 10-114 42-124 124-10-82-42-114-124-124 82-10 114-42 124-124Z" fill={ink} />;
  if (scene === "project") return <g {...line}><path d="M130 270 270 130" /><path d="M150 130h120v120" /></g>;
  if (scene === "contact") return <g><path d="M112 96h176a36 36 0 0 1 36 36v96a36 36 0 0 1-36 36h-70l-58 52v-52h-48a36 36 0 0 1-36-36v-96a36 36 0 0 1 36-36Z" fill={ink} /><circle cx="150" cy="180" r="15" fill={ORANGE} /><circle cx="200" cy="180" r="15" fill={ORANGE} /><circle cx="250" cy="180" r="15" fill={ORANGE} /></g>;
  return (
    <g>
      <g {...line}><path d="M200 300V110" /><path d="M118 190l82-82 82 82" /></g>
      <g stroke={ink} strokeWidth="14" strokeLinecap="round" opacity=".9"><path d="M96 300l-22 22M304 300l22 22M110 96L92 78M290 96l18-18" /></g>
    </g>
  );
}

export function Reach({ n = 8, scene = "home", accent, stat }: { n?: number; scene?: Scene; accent?: string; stat?: string }) {
  const { t, isRTL, lang } = useI18n();
  const c = useCopy();
  const sc = SCENES[lang === "ar" ? "ar" : "en"][scene];
  const shape = { ...SHAPES[scene], ...(accent ? { color: accent } : null) };
  const projects = useCaseStudies().length;
  // The number on the small card: how fast we reply, or the fact that fits the page.
  const fact = { home: "24", contact: "24", about: "2016", services: String(t.servicesPage.core.items.length), work: String(projects), project: stat ?? "5" }[scene];
  const factLabel = sc.label || t.contact.info.responseLabel;
  const factUnit = sc.unit || c.hours;
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useParallax(root);
  // The scroll tells the section's story. Coming in, the rings open, the two heading lines slide together from
  // opposite sides and the brand shape climbs into place with its arrow rising inside it. Going on into the footer,
  // the rings widen and the shape and its arrow keep going up.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const side = isRTL ? -1 : 1;
    const far = Math.min(window.innerWidth * 0.16, 220);
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top bottom", end: "top 12%", scrub: 0.8 } })
      .fromTo("[data-ring]", { scale: 0.35, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, stagger: 0.15 }, 0)
      .fromTo("[data-sx='0']", { x: -side * far }, { x: 0 }, 0.1)
      .fromTo("[data-sx='1']", { x: side * far }, { x: 0 }, 0.1)
      .fromTo("[data-climb]", { yPercent: 45, rotation: -16 * side, scale: 0.7 }, { yPercent: 0, rotation: 0, scale: 1 }, 0)
      .fromTo("[data-glyph]", { y: 110 }, { y: 0, ease: "back.out(1.6)" }, 0.35);
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "bottom bottom", end: "bottom top", scrub: 0.8 } })
      .fromTo("[data-ring]", { scale: 1, autoAlpha: 1 }, { scale: 1.35, autoAlpha: 0.3, immediateRender: false }, 0)
      .fromTo("[data-climb]", { yPercent: 0, rotation: 0 }, { yPercent: -18, rotation: 6 * side, immediateRender: false }, 0)
      .fromTo("[data-glyph]", { y: 0 }, { y: -80, immediateRender: false }, 0);
  }, { scope: root, dependencies: [isRTL], revertOnUpdate: true });
  const email = t.footer.email;
  // A long line steps down a size and stays clear of the big shape beside it.
  const long = [...sc.a, ...sc.b].map(([w]) => w).join(" ").length > 30;
  // Cards lean the other way in a right-to-left layout.
  const tilt = (deg: number) => `${isRTL ? -deg : deg}deg`;

  return (
    <section ref={root} id="reach" data-fly="" className="relative overflow-hidden bg-black px-6 pb-16 pt-28 text-white md:px-12 md:pb-24 md:pt-40">
      <div data-ring="" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[8%] aspect-square w-[150vw] -translate-x-1/2 rounded-full border border-white/[0.08] md:w-[78vw]" />
      <div data-ring="" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[26%] aspect-square w-[100vw] -translate-x-1/2 rounded-full border border-white/[0.05] md:w-[50vw]" />

      <div className="relative mx-auto max-w-[1400px] md:min-h-[820px]">
        {scene === "services" ? <ReachTools /> : TAGS.map(({ pos, par, rot, look }, i) => {
          const { dot, ...skin } = TAG_LOOK[look];
          return (
            <div key={i} data-par={par} data-rot={rot} aria-hidden="true" className={`nc-mono absolute z-10 flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full px-5 text-xs font-medium uppercase shadow-[0_18px_30px_-12px_rgba(0,0,0,.9)] max-md:hidden md:h-12 md:text-[13px] ${pos}`} style={skin}>
              <span className="h-2 w-2 rounded-full" style={{ background: dot }} />
              {t.about.whoWeAre.tags[i]}
            </div>
          );
        })}

        <div data-reveal="" className="relative z-20 md:pt-24"><SectionTag n={n}>{c.touch}</SectionTag></div>
        <h2 className={`nc-tight relative z-20 mt-6 font-medium leading-[1.02] md:max-w-[62%] ${long ? "text-[clamp(2.3rem,4.6vw,4.4rem)]" : "text-[clamp(2.6rem,6.2vw,5.6rem)]"}`}>
          <span data-reveal="" className="block">
            <span data-sx="0" className="inline-block">{sc.a.map(([w, hot]) => <span key={w} style={hot ? { color: ORANGE } : undefined}>{w} </span>)}</span>
          </span>
          <span data-reveal="" className="block">
            <span data-sx="1" className="inline-block">{sc.b.map(([w, hot]) => <span key={w} style={hot ? { color: ORANGE } : undefined}>{w} </span>)}</span>
          </span>
        </h2>
        {scene === "services" && <ReachToolsRow label={lang === "ar" ? "الأدوات التي نستخدمها" : "Tools we use"} />}

        {/* Three cards dealt on the table: the ask, the promise, and what happens after you write. */}
        <div className="relative z-10 mt-8 max-md:grid max-md:grid-cols-[0.8fr_1.2fr] max-md:gap-3 md:mt-6 md:h-[470px] md:w-[60%]">
          {/* The tilt sits on an element GSAP never touches: it folds a CSS rotate into its own transform. */}
          <div data-reveal="" className="max-md:col-span-2 md:absolute md:start-0 md:top-3 md:w-[430px]">
            <div className="rounded-[28px] p-6 text-black shadow-[0_40px_70px_-30px_rgba(0,0,0,.9)] md:p-7 md:[rotate:var(--tilt)]" style={{ background: PAPER, "--tilt": tilt(-2.5) } as CSSProperties}>
              <p className="nc-mono flex items-center gap-2 text-[10px] font-medium uppercase text-black/55 md:text-[11px]">
                <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-[#1f9d55] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#1f9d55]" /></span>
                {t.contact.info.available}
              </p>
              <h3 className="nc-tight mt-5 text-[2rem] font-medium leading-[1.05] md:text-[2.5rem]">{sc.card}</h3>
              <p className="mt-3 max-w-[21rem] text-sm leading-relaxed text-black/65 md:text-[15px]">{sc.text}</p>
              <a href={`mailto:${email}`} className="group mt-6 flex cursor-pointer items-center justify-between gap-3 border-y border-black/15 py-3.5">
                <span dir="ltr" className="nc-tight min-w-0 text-[16px] font-medium [overflow-wrap:anywhere] md:text-lg xl:text-xl">{email}</span>
                <Go className="h-10 w-10 text-white" style={{ background: ORANGE }} />
              </a>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href={to("/contact")} className="inline-flex h-12 cursor-pointer items-center rounded-full bg-black px-6 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.04]">{c.start}</Link>
                <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-black/25 px-5 text-sm font-medium transition-colors duration-200 hover:border-black">
                  <span className="h-2 w-2 rounded-full bg-[#25D366]" />
                  {c.whatsapp}
                </a>
              </div>
            </div>
          </div>

          <div data-par="70" data-rot="-3" data-par-desk="" className="md:absolute md:start-[408px] md:top-0 md:w-[205px]">
            <div data-reveal="" className="h-full"><div className="flex h-full flex-col justify-between rounded-[24px] p-5 text-white shadow-[0_30px_60px_-24px_rgba(0,0,0,.7)] md:aspect-[5/6] md:rounded-[28px] md:p-6 md:[rotate:var(--tilt)]" style={{ background: shape.card, "--tilt": tilt(7) } as CSSProperties}>
              <p className="nc-mono text-[10px] font-medium uppercase md:text-[11px]">{factLabel}</p>
              <p className="mt-6">
                <span dir="ltr" className={`nc-tight block font-semibold leading-[0.8] ${fact.length > 2 ? "text-[3.4rem] md:text-[4.5rem]" : "text-[5.2rem] md:text-[7.4rem]"}`} style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.06em" }}>{fact}</span>
                <span className="mt-3 block text-base font-medium leading-tight md:text-lg">{factUnit}</span>
              </p>
            </div></div>
          </div>

          <div data-par="120" data-rot="2" data-par-desk="" className="md:absolute md:start-[448px] md:top-[268px] md:w-[320px]">
            <div data-reveal="" className="h-full"><div className="h-full rounded-[24px] border border-white/15 bg-[#141414] p-5 shadow-[0_30px_50px_-20px_rgba(0,0,0,.95)] md:rounded-[28px] md:p-6 md:[rotate:var(--tilt)]" style={{ "--tilt": tilt(-3.5) } as CSSProperties}>
              <p className="nc-mono text-[10px] font-medium uppercase text-white/55 md:text-[11px]">{c.nextTitle}</p>
              <ol className="mt-4 flex flex-col">
                {c.steps.map((step, i) => (
                  <li key={step} className="flex items-baseline gap-3 border-t border-white/10 py-2.5 text-sm font-medium md:text-[15px]">
                    <span dir="ltr" className="nc-mono text-[11px]" style={{ color: i === 2 ? ORANGE : "#b48cf0" }}>{pad2(i + 1)}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div></div>
          </div>
        </div>

        {/* The big brand shape with the "shift up" arrow. */}
        <div data-par="-80" data-rot="-3" aria-hidden="true" className="relative mx-auto mt-12 w-[78%] md:absolute md:end-0 md:top-10 md:mt-0 md:w-[38%]">
          <svg data-climb="" viewBox="0 0 400 400" className="w-full" style={{ rotate: isRTL ? "-7deg" : "7deg", filter: `drop-shadow(0 40px 60px color-mix(in srgb, ${shape.color} 38%, transparent))` }}>
            <path d="M40 0H290a40 40 0 0 1 40 40v12a26 26 0 0 0 26 26h4a40 40 0 0 1 40 40V360a40 40 0 0 1-40 40H40A40 40 0 0 1 0 360V40A40 40 0 0 1 40 0Z" fill={shape.color} />
            <g data-glyph=""><Glyph scene={scene} ink={shape.ink} /></g>
          </svg>
        </div>

        {/* A loose curve with its handles, like a path left on the artboard. */}
        <svg data-par="120" aria-hidden="true" viewBox="0 0 220 160" className="absolute bottom-[4%] end-[4%] hidden w-[210px] text-white/60 md:block" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M14 146C70 150 96 20 206 14" />
          <path d="M14 146L84 138M206 14l-70 12" strokeDasharray="3 4" />
          <rect x="8" y="140" width="12" height="12" fill="#000" />
          <rect x="200" y="8" width="12" height="12" fill={shape.color} stroke={shape.color} />
          <circle cx="84" cy="138" r="4" fill="#000" />
          <circle cx="136" cy="26" r="4" fill="#000" />
        </svg>
      </div>
    </section>
  );
}

/* ───────────────────────── Footer card ───────────────────────── */

export function FooterNew() {
  const { t } = useI18n();
  const c = useCopy();
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  useReveal(root);
  // The wordmark comes up from under the card's edge over the last stretch of the page.
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    gsap.fromTo("[data-mark]", { yPercent: 42 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "bottom bottom+=320", end: "bottom bottom", scrub: 0.6 } });
  }, { scope: root });
  const email = t.footer.email;
  const copy = () => { void navigator.clipboard?.writeText(email).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => {}); };
  const explore = [
    { label: t.nav.about, href: to("/about") },
    { label: t.nav.team, href: to("/team") },
    { label: t.nav.services, href: to("/services") },
    { label: t.nav.caseStudies, href: to("/case-studies") },
    { label: t.nav.contact, href: to("/contact") },
  ];
  const toTop = () => { if (prefersReduced()) window.scrollTo(0, 0); else gsap.to(window, { scrollTo: 0, duration: 1.6, ease: "power3.inOut" }); };

  return (
    <footer ref={root} className="bg-black px-2.5 pb-2.5 text-white md:px-3 md:pb-3">
      <div className="relative overflow-hidden rounded-[26px] bg-[#151515] md:rounded-[32px]" style={{ backgroundImage: "radial-gradient(120% 80% at 30% 0%, rgba(255,255,255,.07), transparent 55%)" }}>
        <button type="button" onClick={toTop} aria-label={c.top} className="absolute end-4 top-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center !rounded-full bg-white text-black transition-transform duration-300 hover:-translate-y-1 md:end-6 md:top-6">↑</button>
        <div className="grid gap-10 px-6 pb-8 pt-10 md:grid-cols-[1.3fr_0.7fr_0.8fr_1fr] md:gap-8 md:px-12 md:pb-10 md:pt-16">
          <div data-reveal="">
            <h2 className="nc-tight text-[2rem] font-medium leading-[1.05] md:text-[2.6rem]">
              <span className="block">{c.footTitle[0]}</span>
              <span className="block" style={{ color: ORANGE }}>{c.footTitle[1]}</span>
            </h2>
            <p className="mt-4 max-w-[19rem] text-sm leading-relaxed text-white/60">{t.footer.blurb}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Cta href={to("/contact")} tone="paper">{t.nav.cta}</Cta>
              <Link href={to("/case-studies")} className="inline-flex h-12 cursor-pointer items-center rounded-full border border-white/25 px-5 text-sm font-medium transition-colors duration-200 hover:border-white/60">{t.hero.ctaSecondary}</Link>
            </div>
          </div>
          <nav data-reveal="" aria-label={t.footer.quickLinks}>
            <h3 className="text-sm font-medium">{t.footer.quickLinks}</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {explore.map((l) => <li key={l.href}><Link href={l.href} className="cursor-pointer text-sm text-white/60 transition-colors duration-200 hover:text-white">{l.label}</Link></li>)}
            </ul>
          </nav>
          <nav data-reveal="" aria-label={t.footer.servicesTitle}>
            <h3 className="text-sm font-medium">{t.footer.servicesTitle}</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {t.footer.serviceLinks.map((s) => <li key={s}><Link href={to("/services")} className="cursor-pointer text-sm text-white/60 transition-colors duration-200 hover:text-white">{s}</Link></li>)}
            </ul>
          </nav>
          <div data-reveal="">
            <h3 className="text-sm font-medium">{c.touch}</h3>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a dir="ltr" href={`mailto:${email}`} className="cursor-pointer text-sm text-white/60 transition-colors duration-200 hover:text-white">{email}</a>
              <button type="button" onClick={copy} className="nc-mono cursor-pointer !rounded-md bg-white/10 px-2 py-1 text-[9px] font-medium uppercase text-white/80 transition-colors duration-200 hover:bg-white/20" aria-live="polite">{copied ? c.copied : c.copy}</button>
            </div>
            <p className="mt-2 text-sm text-white/45">{t.footer.address}</p>
            <Link href={to("/contact")} className="group mt-4 flex max-w-[16rem] cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white/[0.07] p-3 ps-4">
              <span>
                <span className="block text-[11px] text-white/50">{c.custom}</span>
                <span className="block text-sm font-medium">{c.start}</span>
              </span>
              <Go className="h-9 w-9 text-white" style={{ background: ORANGE }} />
            </Link>
            <div className="mt-4 flex flex-wrap gap-2">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors duration-200 hover:border-white/50 hover:text-white">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="nc-mono flex flex-wrap items-center justify-between gap-3 px-6 text-[10px] uppercase text-white/45 md:px-12">
          <span>© {new Date().getFullYear()} {t.footer.rights}</span>
          <span className="flex gap-5"><span>{t.footer.privacy}</span><span>{t.footer.terms}</span></span>
        </div>
        {/* The wordmark, set on a curve, its feet cut off a little by the card's bottom edge. */}
        <svg aria-hidden="true" data-mark="" viewBox="0 20 1600 300" className="mt-6 block w-full" direction="ltr">
          <defs><path id="nc-arc" d="M-60 420Q800 150 1660 420" /></defs>
          <text fill={PAPER} fontSize="330" fontWeight="700" letterSpacing="-10" textAnchor="middle" style={{ fontFamily: '"Inter Tight","Space Grotesk",sans-serif' }}>
            <textPath href="#nc-arc" startOffset="50%">SHIFT UP</textPath>
          </text>
        </svg>
      </div>
    </footer>
  );
}
