import type { CSSProperties } from "react";
import { ORANGE, PURPLE, YELLOW, pad2 } from "@/sections/home-new/shared";

/**
 * PREVIEW ONLY: other ways to show the project "at a glance" (the first, the project.json, lives in the page).
 * b is a printed receipt, c a board of stickers, d big type on hairlines, e a project ID card.
 */

export type GlanceLook = "a" | "b" | "c" | "d" | "e";
const LOOKS: GlanceLook[] = ["a", "b", "c", "d", "e"];
export function readGlance(): GlanceLook {
  const picked = (globalThis as { __ncPick?: Record<string, string> }).__ncPick?.sheet;
  return picked && (LOOKS as string[]).includes(picked) ? (picked as GlanceLook) : "a";
}

export type GlanceFact = { label: string; value: string };
type Props = {
  look: Exclude<GlanceLook, "a">;
  num: string;
  name: string;
  image: string;
  brand: string;
  facts: GlanceFact[];
  services: string[];
  servicesLabel: string;
  year: string;
  yearLabel: string;
  lean: (deg: number) => string;
};

const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 2, 1, 4, 1, 2, 3, 1, 1, 3, 2];
const zig: CSSProperties = {
  WebkitMaskImage: "linear-gradient(#000,#000), radial-gradient(circle at 50% 100%, transparent 7px, #000 7.5px)",
  WebkitMaskSize: "100% calc(100% - 10px), 20px 10px",
  WebkitMaskPosition: "top, bottom",
  WebkitMaskRepeat: "no-repeat, repeat-x",
  maskImage: "linear-gradient(#000,#000), radial-gradient(circle at 50% 100%, transparent 7px, #000 7.5px)",
  maskSize: "100% calc(100% - 10px), 20px 10px",
  maskPosition: "top, bottom",
  maskRepeat: "no-repeat, repeat-x",
};

export function Glance({ look, num, name, image, brand, facts, services, servicesLabel, year, yearLabel, lean }: Props) {
  const n = pad2(Number(num));

  if (look === "b") return (
    // A printed receipt: dotted leaders from each label to its value, every service a line, a barcode at the foot.
    <div data-hin="0.1" className="nc-keep mt-8 w-full max-w-[470px] bg-white px-7 pb-10 pt-7 text-black shadow-[0_40px_70px_-40px_rgba(0,0,0,.55)] lg:mt-0 lg:w-[34vw] lg:shrink-0" style={{ ...zig, rotate: lean(-1.5) }}>
      <p className="nc-mono flex items-center justify-between text-[10px] font-medium uppercase text-black/50"><span dir="ltr">SHIFT UP</span><span dir="ltr">N° {n}</span></p>
      <p className="nc-tight mt-3 text-center text-[26px] font-semibold leading-tight">{name}</p>
      <div className="my-4 border-t-2 border-dashed border-black/25" />
      <ul className="space-y-2.5 text-[14px]">
        {facts.map((f) => (
          <li key={f.label} data-hin="" className="flex items-baseline gap-2">
            <span className="nc-mono shrink-0 text-[10.5px] uppercase text-black/50">{f.label}</span>
            <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-black/20" />
            <span className="shrink-0 font-medium">{f.value}</span>
          </li>
        ))}
      </ul>
      <div className="my-4 border-t-2 border-dashed border-black/25" />
      <p className="nc-mono text-[10.5px] uppercase text-black/50">{servicesLabel}</p>
      <ul className="mt-2 space-y-1.5 text-[14px]">
        {services.map((s, i) => (
          <li key={s} data-hin={String(0.03 * i)} className="flex items-baseline gap-3"><span dir="ltr" className="nc-mono text-[10.5px] text-black/40">{pad2(i + 1)}</span><span className="font-medium">{s}</span></li>
        ))}
      </ul>
      <div className="my-4 border-t-2 border-dashed border-black/25" />
      <p className="flex items-baseline justify-between"><span className="nc-mono text-[10.5px] uppercase text-black/50">{yearLabel}</span><span dir="ltr" className="nc-tight text-[28px] font-semibold" style={{ color: ORANGE }}>{year}</span></p>
      <div dir="ltr" className="mt-4 flex h-12 items-stretch justify-center gap-[2px]">{BARS.map((b, k) => <span key={k} className="bg-black" style={{ width: b }} />)}</div>
    </div>
  );

  if (look === "c") {
    // A board of stickers: the name as the big one, the rest slapped around it in the brand colours.
    const skins = [{ background: ORANGE, color: "#fff" }, { background: PURPLE, color: "#fff" }, { background: YELLOW, color: "#0a0a0a" }];
    return (
      <div className="mt-8 flex w-full flex-wrap content-center items-center gap-3 lg:mt-0 lg:w-[42vw] lg:shrink-0">
        <div data-hin="" className="nc-keep flex items-center gap-3 rounded-[22px] bg-black px-6 py-4 text-white shadow-[0_24px_40px_-20px_rgba(0,0,0,.5)]" style={{ rotate: lean(-3) }}>
          <span className="h-4 w-4 rounded-full" style={{ background: brand }} />
          <span className="nc-tight text-[clamp(1.8rem,3vw,3rem)] font-semibold leading-none">{name}</span>
        </div>
        {facts.filter((f) => f.value !== name).map((f, i) => (
          <div key={f.label} data-hin={String(0.06 * (i + 1))} className="nc-keep rounded-[18px] px-5 py-3 shadow-[0_18px_30px_-18px_rgba(0,0,0,.5)]" style={{ ...skins[i % skins.length], rotate: lean([4, -5, 3][i % 3]) }}>
            <p className="nc-mono text-[9.5px] uppercase opacity-70">{f.label}</p>
            <p className="text-[18px] font-semibold leading-tight md:text-[20px]">{f.value}</p>
          </div>
        ))}
        {services.map((s, i) => (
          <span key={s} data-hin={String(0.2 + 0.04 * i)} className="rounded-full border-2 border-black bg-white px-4 py-2 text-[14px] font-medium text-black" style={{ rotate: lean([-2, 2, -1, 3, -3, 1, 2][i % 7]) }}>{s}</span>
        ))}
        <div data-hin="0.5" className="nc-keep flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full text-black shadow-[0_18px_30px_-18px_rgba(0,0,0,.5)]" style={{ background: YELLOW, rotate: lean(-10) }}>
          <span className="nc-mono text-[9px] uppercase opacity-70">{yearLabel}</span>
          <span dir="ltr" className="nc-tight text-[28px] font-semibold leading-none">{year}</span>
        </div>
      </div>
    );
  }

  if (look === "d") return (
    // Big type on hairlines, like a spec sheet in a magazine; the year sits huge and faint behind.
    <div className="relative mt-8 w-full lg:mt-0 lg:w-[46vw] lg:shrink-0">
      <span aria-hidden="true" dir="ltr" className="nc-tight pointer-events-none absolute -top-[0.12em] end-0 select-none text-[clamp(7rem,15vw,15rem)] font-semibold leading-none text-black/[0.06]">{year}</span>
      <dl className="relative">
        {facts.map((f, i) => (
          <div key={f.label} data-hin={String(0.05 * i)} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-t py-3.5 md:grid-cols-[8rem_1fr] md:py-4" style={{ borderColor: "var(--nc-hair)" }}>
            <dt className="nc-mono text-[10px] uppercase text-black/45 md:text-[11px]">{f.label}</dt>
            <dd className="nc-tight text-[clamp(1.5rem,2.4vw,2.4rem)] font-medium leading-[1.1]">{f.value}</dd>
          </div>
        ))}
        <div data-hin="0.25" className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-y py-3.5 md:grid-cols-[8rem_1fr] md:py-4" style={{ borderColor: "var(--nc-hair)" }}>
          <dt className="nc-mono text-[10px] uppercase text-black/45 md:text-[11px]">{servicesLabel}</dt>
          <dd className="text-[16px] font-medium leading-relaxed md:text-[18px]">{services.map((s, i) => <span key={s}>{s}{i < services.length - 1 ? <span style={{ color: ORANGE }}> / </span> : null}</span>)}</dd>
        </div>
      </dl>
    </div>
  );

  // A project ID card: a band in the brand colour, the cover as the photo, the facts beside it, the year as a stamp
  // and a machine-readable line along the foot.
  const mrz = `P<SHIFTUP<<${name.toUpperCase().replace(/[^A-Z0-9]+/g, "<")}`.padEnd(34, "<").slice(0, 34) + `<<${year}`;
  return (
    <div data-hin="0.1" className="nc-keep relative mt-8 w-full max-w-[560px] overflow-hidden rounded-[26px] bg-white text-black shadow-[0_40px_80px_-40px_rgba(0,0,0,.55)] lg:mt-0 lg:w-[38vw] lg:shrink-0" style={{ rotate: lean(1.5) }}>
      <div className="nc-mono flex items-center justify-between px-6 py-3 text-[10px] font-medium uppercase text-white" style={{ background: brand }}><span dir="ltr">SHIFT UP · PROJECT ID</span><span dir="ltr">N° {n}</span></div>
      <div className="grid grid-cols-[34%_1fr] gap-5 p-6">
        <div className="relative">
          <div className="aspect-[3/4] overflow-hidden rounded-[16px]" style={{ background: brand }}><img src={image} alt="" className="h-full w-full object-cover" /></div>
          <span className="nc-mono absolute -bottom-4 -end-5 flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full border-[3px] bg-white/90 text-center text-[9px] font-semibold uppercase" style={{ borderColor: PURPLE, color: PURPLE, rotate: lean(-14) }}>{yearLabel}<span dir="ltr" className="text-[17px] leading-none">{year}</span></span>
        </div>
        <dl className="min-w-0 space-y-3 ps-3">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="nc-mono text-[9.5px] uppercase text-black/45">{f.label}</dt>
              <dd className="truncate text-[16px] font-semibold leading-tight md:text-[17px]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-wrap gap-1.5 px-6 pb-5">{services.map((s) => <span key={s} className="rounded-full bg-black/[0.06] px-3 py-1 text-[12px] font-medium">{s}</span>)}</div>
      <p dir="ltr" className="nc-mono overflow-hidden whitespace-nowrap border-t border-dashed border-black/20 px-6 py-3 text-[11px] tracking-[.18em] text-black/50">{mrz}</p>
    </div>
  );
}
