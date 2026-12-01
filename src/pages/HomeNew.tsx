import { useEffect, useRef, useState } from "react";
import { Header } from "@/sections/home-new/Header";
import { Journey } from "@/sections/home-new/Journey";
import { Faq, FooterNew, Reach, Showcase } from "@/sections/home-new/sections";
import { Partners, Services, Voices, Why } from "@/sections/home-new/more";
import { Backdrop, Flyers, Intro, NC_CSS, THEMES, THEME_KEY, ThemeContext, gsap, prefersReduced, useGSAP, type Theme } from "@/sections/home-new/shared";

/**
 * The new home page. A light "sheet" (hero, the seven-stage journey, work, partners, why us,
 * services, client voices, FAQ) sits inside
 * a black frame and ends in a notch that drops into the dark contact scene and the footer.
 * All motion is GSAP (ScrollTrigger, SplitText, MorphSVG, CustomEase, ScrollTo) through useGSAP.
 */
export default function HomeNew() {
  const root = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  const sheet = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { try { if (localStorage.getItem(THEME_KEY) === "dark") setTheme("dark"); } catch { /* private mode */ } }, []);

  // Switching tweens the sheet's colour variables from one set to the other, then hands back to the stylesheet.
  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode */ }
    const el = sheet.current;
    if (el && !prefersReduced()) {
      gsap.fromTo(el, { ...THEMES[theme] }, { ...THEMES[next], duration: 0.7, ease: "ncInOut", overwrite: true, onComplete: () => Object.keys(THEMES[next]).forEach((k) => el.style.removeProperty(k)) });
    }
    setTheme(next);
  };

  // Entrance, once the intro has lifted.
  useGSAP(() => {
    if (!ready || prefersReduced()) return;
    gsap.fromTo(".nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1.15, ease: "ncOut", stagger: 0.09, delay: 0.1 });
    gsap.fromTo(".nc-late", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, ease: "ncOut", stagger: 0.07, delay: 0.3, clearProps: "transform" });
  }, { dependencies: [ready], scope: root });

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
    <main ref={root} className="nc min-h-screen bg-black" data-ready={ready ? "1" : "0"} data-theme={theme} suppressHydrationWarning>
      {/* Applies a saved dark choice before first paint, so a reload does not flash the light sheet. */}
      <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.currentScript.parentElement.setAttribute("data-theme","dark")}catch(e){}` }} />
      <style>{NC_CSS}</style>
      <Intro onDone={() => setReady(true)} />
      <Header />
      <Flyers />
      <div ref={sheet} className="nc-sheet relative" style={{ borderRadius: "0 0 30px 30px" }}>
        <div className="pointer-events-none absolute inset-0 rounded-b-[30px] [overflow:clip]"><Backdrop /></div>
        <Journey />
        {/* Promise and process, what we build, proof, why us, who trusts us, objections; the ask comes last. */}
        {/* Whatever follows the journey rises over its last third of a screen, while the dial is leaving. */}
        <div className="relative z-20 -mt-[34vh]"><Services /></div>
        <Showcase />
        <Why />
        <Partners />
        <Voices />
        <Faq />
        {/* The notch that carries the logo down into the dark part. */}
        <div aria-hidden="true" className="absolute left-1/2 top-full z-10 -mt-px flex h-[84px] w-[120px] -translate-x-1/2 items-center justify-center rounded-b-[60px]" style={{ background: "var(--nc-paper)" }}>
          <span className="absolute right-full top-0 h-6 w-6" style={{ background: `radial-gradient(circle at 0% 100%, transparent 23.4px, var(--nc-paper) 24px)` }} />
          <span className="absolute left-full top-0 h-6 w-6" style={{ background: `radial-gradient(circle at 100% 100%, transparent 23.4px, var(--nc-paper) 24px)` }} />
          <span className="nc-keep flex h-14 w-14 items-center justify-center rounded-full bg-black">
            <img src="/logo.png" alt="" width={512} height={262} className="h-5 w-auto" style={{ filter: "brightness(0) invert(1)" }} />
          </span>
        </div>
      </div>
      <Reach />
      <FooterNew />
    </main>
    </ThemeContext.Provider>
  );
}
