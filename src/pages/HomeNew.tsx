import { useEffect, useRef, useState } from "react";
import { Header } from "@/sections/home-new/Header";
import { Journey } from "@/sections/home-new/Journey";
import { Faq, FooterNew, Reach, Showcase } from "@/sections/home-new/sections";
import { Backdrop, Flyers, Intro, NC_CSS, PAPER, gsap, prefersReduced } from "@/sections/home-new/shared";

/**
 * The new home page. A light "sheet" (hero, the seven-stage journey, work, FAQ) sits inside
 * a black frame and ends in a notch that drops into the dark contact scene and the footer.
 * All motion is GSAP: one scrubbed ScrollTrigger for the journey, batches for the reveals.
 */
export default function HomeNew() {
  const root = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Entrance, once the intro has lifted.
  useEffect(() => {
    const el = root.current;
    if (!ready || !el || prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1.15, ease: "power4.out", stagger: 0.09, delay: 0.1 });
      gsap.fromTo(".nc-late", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.07, delay: 0.3, clearProps: "transform" });
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <main ref={root} className="nc min-h-screen bg-black" data-ready={ready ? "1" : "0"}>
      <style>{NC_CSS}</style>
      <Intro onDone={() => setReady(true)} />
      <Header />
      <Flyers />
      <div className="relative" style={{ background: PAPER, borderRadius: "0 0 30px 30px" }}>
        <div className="pointer-events-none absolute inset-0 rounded-b-[30px] [overflow:clip]"><Backdrop /></div>
        <Journey />
        <Showcase />
        <Faq />
        {/* The notch that carries the logo down into the dark part. */}
        <div aria-hidden="true" className="absolute left-1/2 top-full z-10 -mt-px flex h-[84px] w-[120px] -translate-x-1/2 items-center justify-center rounded-b-[60px]" style={{ background: PAPER }}>
          <span className="absolute right-full top-0 h-6 w-6" style={{ background: `radial-gradient(circle at 0% 100%, transparent 23.4px, ${PAPER} 24px)` }} />
          <span className="absolute left-full top-0 h-6 w-6" style={{ background: `radial-gradient(circle at 100% 100%, transparent 23.4px, ${PAPER} 24px)` }} />
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black">
            <img src="/logo.png" alt="" width={512} height={262} className="h-5 w-auto" style={{ filter: "brightness(0) invert(1)" }} />
          </span>
        </div>
      </div>
      <Reach />
      <FooterNew />
    </main>
  );
}
