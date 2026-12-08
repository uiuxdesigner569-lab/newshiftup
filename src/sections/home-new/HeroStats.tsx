import { useRef, type CSSProperties } from "react";
import { PiCursorFill } from "react-icons/pi";
import { useI18n } from "@/i18n";
import { INK, ORANGE, PURPLE, YELLOW, gsap, useEntrance } from "./shared";

/**
 * The three numbers in the About hero (products, sectors, years), drawn onto a design canvas. When the
 * page arrives a cursor drags out a selection box for each number, the number is typed into it, its
 * corner handles pop and its name tag drops in underneath. The cursor then steps aside and idles.
 */

const STATS = [[100, "+"], [15, "+"], [10, "+"]] as const;
const NUM = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.05em" } as const;
const DOTS: CSSProperties = { backgroundImage: "radial-gradient(var(--nc-hair) 1.2px, transparent 1.3px)", backgroundSize: "22px 22px", maskImage: "radial-gradient(ellipse at center, #000 55%, transparent 100%)" };
const TONE = [{ c: ORANGE, fg: INK }, { c: PURPLE, fg: "#fff" }, { c: YELLOW, fg: INK }];
// Where each number sits on the canvas: font size, and its corner from the reading side and from the top.
const OBJ = [
  { size: "25cqw", at: "0%", top: "9%" },
  { size: "16cqw", at: "68%", top: "0%" },
  { size: "19cqw", at: "34%", top: "57%" },
];
const CORNERS = ["-left-[5px] -top-[5px]", "-right-[5px] -top-[5px]", "-bottom-[5px] -left-[5px]", "-bottom-[5px] -right-[5px]"];

export function HeroStats() {
  const { t, isRTL } = useI18n();
  const labels = t.about.manifesto.stats;
  const root = useRef<HTMLDivElement>(null);

  useEntrance(root, (tl) => {
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const cur = el.querySelector<HTMLElement>("[data-cur]")!;
    const corner = isRTL ? "100% 0%" : "0% 0%";
    tl.fromTo("[data-canvas]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.4)
      .set(cur, { x: box.width * (isRTL ? 0.9 : 0.1), y: box.height * 1.05 }, 0)
      .fromTo(cur, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.6);
    gsap.utils.toArray<HTMLElement>("[data-obj]", el).forEach((obj) => {
      const r = obj.getBoundingClientRect();
      // The drag runs from the box's reading-side top corner to the opposite bottom corner.
      const a = { x: (isRTL ? r.right : r.left) - box.left, y: r.top - box.top };
      const b = { x: (isRTL ? r.left : r.right) - box.left, y: r.bottom - box.top };
      const q = gsap.utils.selector(obj);
      tl.set(obj, { autoAlpha: 1 })
        .to(cur, { ...a, duration: 0.45, ease: "power3.inOut" })
        .to(cur, { scale: 0.8, duration: 0.08 })
        .fromTo(q("[data-drag]"), { autoAlpha: 1, scaleX: 0, scaleY: 0, transformOrigin: corner }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "power2.inOut" })
        .to(cur, { ...b, duration: 0.45, ease: "power2.inOut" }, "<")
        .to(cur, { scale: 1, duration: 0.1 })
        .fromTo(q("[data-typed]"), { clipPath: "inset(-10% 100% -10% 0%)" }, { clipPath: "inset(-10% 0% -10% 0%)", duration: 0.35, ease: "steps(4)" }, "<")
        .fromTo(q("[data-handle]"), { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.03 }, "<0.2")
        .fromTo(q("[data-tag]"), { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, "<");
    });
    // Done drawing: the cursor steps aside and idles.
    tl.to(cur, { x: box.width * (isRTL ? 0.14 : 0.8), y: box.height * 0.5, duration: 0.8, ease: "power3.inOut" })
      .to(cur, { x: "+=10", y: "-=8", duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true });
  });

  return (
    <div ref={root} className="relative mb-10 h-[clamp(240px,68vw,320px)] [container-type:inline-size] md:mb-14 md:h-[clamp(320px,33vw,460px)]">
      <span data-in="" data-canvas="" aria-hidden="true" className="absolute -inset-3 rounded-[18px]" style={DOTS} />
      {STATS.map(([value, suffix], i) => (
        <div key={i} data-in="" data-obj="" className="absolute px-[1.4cqw] py-[0.5cqw]" style={{ insetInlineStart: OBJ[i].at, top: OBJ[i].top }}>
          <p dir="ltr" data-typed="" className="font-medium" style={{ ...NUM, fontSize: OBJ[i].size, lineHeight: 0.92 }}>{value}{suffix}</p>
          <span data-in="" data-drag="" aria-hidden="true" className="pointer-events-none absolute inset-0 border-[1.5px] border-dashed" style={{ borderColor: TONE[i].c, background: `color-mix(in srgb, ${TONE[i].c} 9%, transparent)` }}>
            {CORNERS.map((at) => <span key={at} data-handle="" className={`absolute h-[9px] w-[9px] border-[1.5px] bg-white ${at}`} style={{ borderColor: TONE[i].c }} />)}
          </span>
          <span data-in="" data-tag="" className="nc-keep nc-mono absolute start-0 top-full mt-1.5 whitespace-nowrap rounded-[5px] px-2 py-1 text-[max(11px,2.4cqw)] font-medium uppercase" style={{ background: TONE[i].c, color: TONE[i].fg }}>{labels[i]}</span>
        </div>
      ))}
      {/* The cursor sits in a layer that is clipped just outside the stage on phones, so its name tag can never widen the page. */}
      <span aria-hidden="true" className="pointer-events-none absolute -inset-x-4 -inset-y-12 z-30 overflow-hidden md:overflow-visible">
        <span className="absolute left-4 top-12 block h-0 w-0">
          <span data-in="" data-cur="" dir="ltr" className="absolute left-0 top-0 block h-0 w-0">
            <PiCursorFill className="absolute left-0 top-0 h-[20px] w-[20px] text-black" />
            <span className="nc-mono absolute left-[14px] top-[19px] whitespace-nowrap rounded-full bg-black px-2.5 py-1 text-[10px] font-medium text-white">design</span>
          </span>
        </span>
      </span>
    </div>
  );
}
