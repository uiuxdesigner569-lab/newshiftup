import { ORANGE, PURPLE, YELLOW } from "@/sections/home-new/shared";

/**
 * The four things the page says we build, laid out as frames on the team's canvas: a website, a mobile app,
 * an LMS and an ERP dashboard. They are drawn, not photographed, so they read in both themes and languages.
 * Each frame is three layers: the outer one is placed and brought in, the middle one drifts with the pointer,
 * the inner one floats and holds the tilt. Desktop only: on a phone the title and the services fill the screen.
 */

const LABELS = {
  en: { web: "Website", app: "Mobile app", lms: "LMS", erp: "ERP" },
  ar: { web: "موقع إلكتروني", app: "تطبيق موبايل", lms: "منصة LMS", erp: "نظام ERP" },
};
/** The lower pair needs a screen with room under the services, so it waits for a wide and tall one. */
export const TALL = "[@media(min-width:1280px)_and_(min-height:840px)]:block";
const card = "rounded-[14px] border border-black/10 bg-white shadow-[0_34px_50px_-30px_rgba(0,0,0,.5)]";
const line = "block h-[5px] rounded-full bg-black/15";

/** One piece hung on the canvas. Without a `name` it carries no label of its own. */
export function Frame({ name, tone, at, width, tilt, depth, children }: { name?: string; tone?: string; at: string; width: string; tilt: number; depth: number; children: React.ReactNode }) {
  return (
    <div data-in="" data-frame="" aria-hidden="true" className={`pointer-events-none absolute z-0 ${at}`} style={{ width }}>
      <div data-drift={depth}>
        <div data-float="" style={{ rotate: `${tilt}deg` }}>
          {name && <span className="nc-mono mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-black/50"><span className="h-1.5 w-1.5 rounded-[2px]" style={{ background: tone }} />{name}</span>}
          {children}
        </div>
      </div>
    </div>
  );
}

export function ServiceFrames({ lang }: { lang: string }) {
  const l = LABELS[lang === "ar" ? "ar" : "en"];
  return (
    <>
      {/* A website: browser bar, a headline with its button, a picture, three cards */}
      <Frame name={l.web} tone={ORANGE} at="start-[2.2vw] top-[36%] hidden min-[1180px]:block" width="clamp(150px,13.2vw,232px)" tilt={-6} depth={22}>
        <div className={`${card} p-2`}>
          <div className="flex items-center gap-1">
            {[ORANGE, YELLOW, "#2fbf71"].map((c) => <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />)}
            <span className="ms-1.5 h-2 flex-1 rounded-full bg-black/10" />
          </div>
          <div className="mt-2 grid grid-cols-[1fr_0.8fr] gap-2">
            <div className="flex flex-col justify-center gap-1.5">
              <span className="block h-[7px] w-full rounded-full bg-black" />
              <span className="block h-[7px] w-3/4 rounded-full bg-black" />
              <span className={`${line} mt-0.5 w-full`} />
              <span data-pulse="" className="mt-1 block h-3 w-10 rounded-full" style={{ background: ORANGE }} />
            </div>
            <span className="block aspect-[4/5] rounded-[9px]" style={{ background: PURPLE }} />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((i) => <span key={i} className="block h-6 rounded-[6px] bg-black/10" />)}
          </div>
        </div>
      </Frame>

      {/* An LMS: the lesson playing, how far the student is, the lessons ticked off */}
      <Frame name={l.lms} tone={PURPLE} at="end-[2.2vw] top-[18%] hidden min-[1180px]:block" width="clamp(150px,13.2vw,232px)" tilt={5} depth={-18}>
        <div className={`${card} p-2`}>
          <div className="nc-keep relative flex aspect-[16/9] items-center justify-center rounded-[9px] bg-black">
            <span className="flex h-7 w-7 items-center justify-center rounded-full" style={{ background: ORANGE }}>
              <span className="ms-0.5 block h-0 w-0 border-y-[5px] border-s-[8px] border-y-transparent border-s-white rtl:-scale-x-100" />
            </span>
            <span className="absolute inset-x-2 bottom-1.5 h-[3px] overflow-hidden rounded-full bg-white/25"><span data-progress="" className="block h-full w-full origin-left rounded-full rtl:origin-right" style={{ background: YELLOW, transform: "scaleX(.35)" }} /></span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {[true, true, false].map((done, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <span className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[7px] leading-none text-white" style={{ background: done ? "#2fbf71" : "var(--nc-faint)" }}>{done ? "✓" : ""}</span>
                <span className={`${line} ${["w-3/4", "w-1/2", "w-2/3"][i]}`} />
              </li>
            ))}
          </ul>
        </div>
      </Frame>

      {/* A mobile app: a greeting, the main card, a short list, the tab bar */}
      <Frame name={l.app} tone={YELLOW} at={`start-[6vw] bottom-[6%] hidden ${TALL}`} width="clamp(96px,7.6vw,134px)" tilt={7} depth={-26}>
        <div className="rounded-[22px] border-[3px] border-black bg-white p-1.5 shadow-[0_34px_50px_-30px_rgba(0,0,0,.5)]">
          <span className="mx-auto block h-1.5 w-8 rounded-full bg-black" />
          <div className="mt-2 flex items-center gap-1.5">
            <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: PURPLE }} />
            <span className={`${line} w-1/2`} />
          </div>
          <div className="mt-2 flex aspect-[5/3] flex-col justify-end gap-1 rounded-[10px] p-1.5" style={{ background: YELLOW }}>
            <span className="block h-[5px] w-2/3 rounded-full bg-[#0a0a0a]" />
            <span className="block h-[5px] w-1/3 rounded-full bg-[#0a0a0a]/50" />
          </div>
          <ul className="mt-2 space-y-1.5">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-1.5">
                <span className="h-4 w-4 shrink-0 rounded-[5px] bg-black/10" />
                <span className={`${line} ${["w-2/3", "w-1/2", "w-3/5"][i]}`} />
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-around rounded-full bg-black/10 py-1.5">
            {[0, 1, 2, 3].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i === 0 ? ORANGE : "var(--nc-tick2)" }} />)}
          </div>
        </div>
      </Frame>

      {/* An ERP dashboard: the side menu, two figures, the month in bars */}
      <Frame name={l.erp} tone="#2fbf71" at={`end-[3.5vw] bottom-[10%] hidden ${TALL}`} width="clamp(168px,14vw,244px)" tilt={-4} depth={24}>
        <div className={`${card} grid grid-cols-[auto_1fr] gap-2 p-2`}>
          <div className="flex flex-col gap-1.5 rounded-[8px] bg-black/10 p-1.5">
            {[0, 1, 2, 3].map((i) => <span key={i} className="h-2 w-2 rounded-[3px]" style={{ background: i === 0 ? PURPLE : "var(--nc-tick2)" }} />)}
          </div>
          <div>
            <div className="grid grid-cols-2 gap-1.5">
              {[ORANGE, PURPLE].map((c) => (
                <div key={c} className="rounded-[8px] bg-black/10 p-1.5">
                  <span className="block h-[4px] w-1/2 rounded-full bg-black/25" />
                  <span className="mt-1.5 block h-[8px] w-3/4 rounded-full" style={{ background: c }} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex h-12 items-end gap-1 border-b border-black/15">
              {[42, 68, 54, 88, 62, 100, 76].map((h, i) => <span key={i} data-bar="" className="flex-1 origin-bottom rounded-t-[3px]" style={{ height: `${h}%`, background: [PURPLE, PURPLE, ORANGE, PURPLE, YELLOW, ORANGE, PURPLE][i] }} />)}
            </div>
          </div>
        </div>
      </Frame>
    </>
  );
}
