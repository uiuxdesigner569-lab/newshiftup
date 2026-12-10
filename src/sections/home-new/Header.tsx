import { useEffect, useRef, useState } from "react";
import { SiWhatsapp } from "react-icons/si";
import { useI18n } from "@/i18n";
import { Link, useLocation } from "@/lib/router-compat";
import { PURPLE, WHATSAPP, gsap, prefersReduced, to, useCopy, ThemeToggle } from "./shared";

/**
 * The frame of the new home: a thin black bar across the top with two tabs hanging from it
 * (logo on one side, navigation on the other) and a small contact tab in the bottom corner.
 * The tabs meet the bar with concave corners, so the light page looks cut out of the black.
 */

/** A 24px piece that rounds an inner corner: black on the `at` side, transparent quarter circle elsewhere. */
function Corner({ className, flip }: { className: string; flip: boolean }) {
  return <span aria-hidden="true" className={`pointer-events-none absolute h-6 w-6 ${className}`} style={{ background: `radial-gradient(circle at ${flip ? "0%" : "100%"} 100%, transparent 23.4px, #000 24px)` }} />;
}

export function Header() {
  const { t, isRTL, lang, setLang } = useI18n();
  const c = useCopy();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const slab = useRef<HTMLSpanElement>(null);
  const [path] = useLocation();
  const [hover, setHover] = useState(-1);
  const links = [
    { label: t.nav.about, href: to("/about") },
    { label: t.nav.team, href: to("/team") },
    { label: t.nav.services, href: to("/services") },
    { label: t.nav.caseStudies, href: to("/case-studies") },
    { label: t.nav.contact, href: to("/contact") },
  ];
  const other = lang === "ar" ? "en" : "ar";
  const current = links.findIndex((l) => path === l.href || path.startsWith(`${l.href}/`));
  const on = hover >= 0 ? hover : current;

  // One white slab sits under the current page's link and slides to whichever link the pointer is over.
  useEffect(() => {
    const nav = navRef.current, el = slab.current;
    if (!nav || !el) return;
    const place = (instant: boolean) => {
      const target = nav.querySelectorAll<HTMLElement>("a")[on];
      if (!target) { gsap.to(el, { autoAlpha: 0, scale: 0.6, duration: 0.25, overwrite: true }); return; }
      const hidden = gsap.getProperty(el, "opacity") === 0;
      gsap.to(el, { x: target.offsetLeft, width: target.offsetWidth, autoAlpha: 1, scale: 1, duration: instant || hidden || prefersReduced() ? 0 : 0.5, ease: "ncOut", overwrite: true });
    };
    place(false);
    // Link widths change when the web font lands or the bar is resized.
    const ro = new ResizeObserver(() => place(true));
    ro.observe(nav);
    return () => ro.disconnect();
  }, [on, lang]);

  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      gsap.set(el, { display: "flex" });
      if (prefersReduced()) gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)" });
      else {
        gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "expo.inOut" });
        gsap.fromTo(el.querySelectorAll("[data-item]"), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", stagger: 0.06, delay: 0.25 });
      }
    } else gsap.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: prefersReduced() ? 0 : 0.45, ease: "expo.inOut", onComplete: () => gsap.set(el, { display: "none" }) });
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const langButton = (
    <button type="button" lang={other} onClick={() => setLang(other)} aria-label={t.lang.switchTo} className="nc-mono flex h-10 min-w-10 cursor-pointer items-center justify-center !rounded-full border border-white/20 px-2 text-xs font-medium uppercase text-white/85 transition-colors duration-200 hover:border-white/50 hover:text-white">
      {other === "ar" ? "AR" : "EN"}
    </button>
  );

  return (
    <>
      <header data-head="" className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white">
        <div className="h-2.5 bg-black md:h-3" />
        <div className="pointer-events-auto absolute start-0 top-0 flex h-[58px] w-[84px] items-center justify-center rounded-ee-[24px] bg-black pt-1.5 md:h-[66px] md:w-[98px]">
          <Link href={to("/")} aria-label={t.nav.home} className="cursor-pointer">
            <img src="/logo.png" alt={t.nav.logoAlt} width={512} height={262} className="h-7 w-auto md:h-8" style={{ filter: "brightness(0) invert(1)" }} />
          </Link>
          <Corner className="start-full top-2.5 md:top-3" flip={isRTL} />
          <Corner className="start-0 top-full" flip={isRTL} />
        </div>
        <div className="pointer-events-auto absolute end-0 top-0 flex h-[58px] items-center gap-2 rounded-es-[24px] bg-black pe-2.5 ps-4 pt-1.5 md:h-[66px] md:gap-1 md:pe-3 md:ps-6">
          <nav ref={navRef} className="relative hidden items-center md:flex" aria-label={c.menu} onPointerLeave={() => setHover(-1)}>
            <span ref={slab} aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 -mt-[17px] h-[34px] rounded-full bg-[#efefed]" style={{ opacity: 0, visibility: "hidden" }} />
            {links.map((l, i) => (
              <Link key={l.href} href={l.href} aria-current={i === current ? "page" : undefined} data-on={i === on ? "1" : "0"} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(-1)} className="relative flex cursor-pointer items-center gap-2 px-3.5 py-2 text-[13px] font-medium text-white/75 transition-colors duration-200 data-[on=1]:text-black">
                {i === current && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: PURPLE }} />}
                {l.label}
              </Link>
            ))}
          </nav>
          {langButton}
          <ThemeToggle />
          <Link href={to("/contact")} className="ms-1 hidden h-10 cursor-pointer items-center rounded-full px-5 text-[13px] font-medium text-white transition-transform duration-200 hover:scale-[1.04] md:inline-flex" style={{ background: PURPLE }}>
            {t.nav.cta}
          </Link>
          <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className="nc-mono flex h-10 cursor-pointer items-center !rounded-full bg-white px-4 text-[11px] font-medium uppercase text-black md:hidden">
            {c.menu}
          </button>
          <Corner className="end-full top-2.5 md:top-3" flip={!isRTL} />
          <Corner className="end-0 top-full" flip={!isRTL} />
        </div>
      </header>

      <a href={WHATSAPP} target="_blank" rel="noreferrer" aria-label={c.whatsapp} data-foot="" className="fixed bottom-0 end-0 z-50 flex h-[58px] w-[62px] cursor-pointer items-center justify-center rounded-ss-[24px] bg-black text-white transition-colors duration-200 hover:text-[#25D366] md:h-[64px] md:w-[70px]">
        <SiWhatsapp className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-full end-0 h-6 w-6" style={{ background: `radial-gradient(circle at ${isRTL ? "100%" : "0%"} 0%, transparent 23.4px, #000 24px)` }} />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 end-full h-6 w-6" style={{ background: `radial-gradient(circle at ${isRTL ? "100%" : "0%"} 0%, transparent 23.4px, #000 24px)` }} />
      </a>

      <div ref={menuRef} role="dialog" aria-modal="true" aria-label={c.menu} className="fixed inset-0 z-[70] hidden flex-col bg-black px-6 pb-10 pt-5 text-white" style={{ clipPath: "inset(0% 0% 100% 0%)" }}>
        <div className="flex items-center justify-between">
          <img src="/logo.png" alt="" width={512} height={262} className="h-7 w-auto" style={{ filter: "brightness(0) invert(1)" }} />
          <button type="button" onClick={() => setOpen(false)} className="nc-mono flex h-10 cursor-pointer items-center !rounded-full bg-white px-4 text-[11px] font-medium uppercase text-black">{c.close}</button>
        </div>
        <nav className="mt-14 flex flex-col gap-3">
          {[{ label: t.nav.home, href: to("/") }, ...links].map((l, i) => (
            <Link key={l.href} href={l.href} data-item="" onClick={() => setOpen(false)} className="nc-tight flex cursor-pointer items-baseline gap-4 border-b border-white/10 pb-3 text-[2.2rem] font-medium leading-tight">
              <span className="nc-mono text-xs text-white/40">0{i + 1}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href={to("/contact")} data-item="" onClick={() => setOpen(false)} className="mt-auto flex h-14 cursor-pointer items-center justify-center rounded-full text-base font-medium" style={{ background: PURPLE }}>
          {t.nav.cta}
        </Link>
      </div>
    </>
  );
}
