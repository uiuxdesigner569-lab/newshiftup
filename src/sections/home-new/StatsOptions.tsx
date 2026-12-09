import type { CSSProperties, ReactNode } from "react";
import { useI18n } from "@/i18n";
import { INK, ORANGE, PURPLE, YELLOW } from "./shared";

/**
 * Alternatives for the three numbers in the About hero (products, sectors, years). Each one is a whole
 * replacement for HeroStats, passed to the About Body through its `stats` slot, so they can be compared in place.
 */

const VALUES = [100, 15, 10] as const;
const NUM: CSSProperties = { fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.05em" };
const TONES = [ORANGE, PURPLE, YELLOW];
const ON = [INK, "#fff", INK];
const FRAME = "relative mb-10 md:mb-14 md:h-[clamp(320px,33vw,460px)]";
const DOTS: CSSProperties = { backgroundImage: "radial-gradient(var(--nc-hair) 1.2px, transparent 1.3px)", backgroundSize: "22px 22px" };

function useStats() {
  const { t } = useI18n();
  const labels = t.about.manifesto.stats;
  return VALUES.map((v, i) => ({ v, label: labels[i], tone: TONES[i], on: ON[i] }));
}

/** 1. A design tool's layers panel beside its canvas: each number is a layer, the selected one is drawn big. */
function Layers() {
  const s = useStats();
  return (
    <div className={`${FRAME} flex overflow-hidden rounded-[14px] border border-black/15`} dir="ltr">
      <div className="w-[38%] shrink-0 border-e border-black/15 bg-black/[0.03] p-3">
        <p className="nc-mono mb-3 text-[10px] uppercase text-black/50">Layers</p>
        {s.map((x, i) => (
          <div key={i} className="nc-mono mb-1 flex items-center justify-between rounded-[6px] px-2.5 py-2 text-[11px] uppercase" style={i === 0 ? { background: ORANGE, color: INK } : undefined}>
            <span className="flex items-center gap-2"><span className="inline-block h-2.5 w-2.5 rounded-[2px] border border-current" />{x.label}</span>
            <span>{x.v}+</span>
          </div>
        ))}
        <p className="nc-mono mt-6 text-[10px] uppercase text-black/50">Fill</p>
        <div className="mt-2 flex gap-1.5">{TONES.map((c) => <span key={c} className="h-5 w-5 rounded-[4px]" style={{ background: c }} />)}</div>
      </div>
      <div className="relative flex-1" style={DOTS}>
        <div className="absolute left-[8%] top-[18%] border-[1.5px] border-dashed px-3" style={{ borderColor: ORANGE, background: `color-mix(in srgb, ${ORANGE} 9%, transparent)` }}>
          <p className="font-medium leading-[0.95]" style={{ ...NUM, fontSize: "clamp(5rem,11vw,10rem)" }}>100+</p>
          <span className="nc-mono absolute -top-6 left-0 text-[10px]" style={{ color: ORANGE }}>Products</span>
          <span className="nc-mono absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-[4px] px-1.5 py-0.5 text-[10px]" style={{ background: ORANGE, color: INK }}>W 100+ × H 15+</span>
        </div>
        <p className="nc-mono absolute bottom-4 left-4 text-[10px] uppercase text-black/45">15+ sectors · 10+ years · {s[0].label} selected</p>
      </div>
    </div>
  );
}

/** 2. A terminal that prints the numbers as a command's output. */
function Terminal() {
  const s = useStats();
  const bars = [16, 7, 5];
  return (
    <div className={`${FRAME} overflow-hidden rounded-[14px]`} style={{ background: INK, color: "#f2f2ee" }} dir="ltr">
      <div className="flex items-center gap-1.5 border-b px-4 py-3" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
        {[ORANGE, YELLOW, PURPLE].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
        <span className="nc-mono ms-3 text-[11px]" style={{ color: "rgba(242,242,238,0.45)" }}>~/shiftup</span>
      </div>
      <div className="nc-mono p-5 text-[13px] leading-relaxed md:p-7">
        <p><span style={{ color: ORANGE }}>$</span> shiftup stats --since 2016</p>
        <p style={{ color: "rgba(242,242,238,0.4)" }}>fetching shipped work… done</p>
        <div className="mt-5 space-y-3">
          {s.map((x, i) => (
            <div key={i} className="grid grid-cols-[auto_1fr] items-baseline gap-x-5">
              <span className="font-medium leading-none" style={{ fontSize: "clamp(2.6rem,5vw,4.4rem)", color: x.tone }}>{x.v}+</span>
              <span style={{ color: "rgba(242,242,238,0.7)" }}><span className="uppercase">{x.label}</span><br /><span style={{ color: x.tone }}>{"█".repeat(bars[i])}</span><span style={{ color: "rgba(242,242,238,0.15)" }}>{"░".repeat(16 - bars[i])}</span></span>
            </div>
          ))}
        </div>
        <p className="mt-5"><span style={{ color: ORANGE }}>$</span> <span className="inline-block h-[1em] w-[0.55em] translate-y-[2px] animate-pulse" style={{ background: ORANGE }} /></p>
      </div>
    </div>
  );
}

/** 3. A flip counter: every digit sits on its own split card, like a departures board. */
function Flip() {
  const s = useStats();
  const Card = ({ ch, accent }: { ch: string; accent?: boolean }) => (
    <span className="relative inline-flex items-center justify-center overflow-hidden rounded-[10px] font-medium" style={{ ...NUM, letterSpacing: 0, width: "1.15em", height: "1.4em", background: accent ? ORANGE : INK, color: accent ? INK : "#f2f2ee" }}>
      {ch}
      <span className="absolute inset-x-0 top-1/2 h-px" style={{ background: "rgba(0,0,0,0.6)" }} />
    </span>
  );
  return (
    <div className={`${FRAME} flex flex-col justify-center gap-5`} dir="ltr">
      {s.map((x, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="flex gap-1.5" style={{ fontSize: i === 0 ? "clamp(3.4rem,6.4vw,5.6rem)" : "clamp(2.2rem,3.8vw,3.4rem)" }}>
            {String(x.v).split("").map((d, k) => <Card key={k} ch={d} />)}
            <Card ch="+" accent />
          </div>
          <span className="nc-mono text-[11px] uppercase text-black/60 md:text-xs">{x.label}</span>
        </div>
      ))}
    </div>
  );
}

/** 4. The number made literal: one hundred squares, one for each product, next to the sectors and the years. */
function Squares() {
  const s = useStats();
  const tone = (k: number) => (k % 7 === 3 ? PURPLE : k % 11 === 5 ? YELLOW : ORANGE);
  return (
    <div className={`${FRAME} grid grid-cols-[auto_1fr] gap-6 md:gap-10`} dir="ltr">
      <div className="grid aspect-square h-full max-h-[420px] grid-cols-10 gap-[5px] self-center">
        {Array.from({ length: 100 }, (_, k) => <span key={k} className="rounded-[3px]" style={{ background: tone(k), opacity: 0.35 + ((k * 37) % 65) / 100 }} />)}
      </div>
      <div className="flex flex-col justify-between py-2">
        <div>
          <p className="font-medium leading-[0.9]" style={{ ...NUM, fontSize: "clamp(3.6rem,7vw,6.4rem)" }}>100+</p>
          <p className="nc-mono mt-2 text-[11px] uppercase text-black/60">{s[0].label} · one square each</p>
        </div>
        <div>
          <div className="flex items-baseline gap-3"><span className="text-4xl font-medium" style={NUM}>15+</span><span className="nc-mono text-[11px] uppercase text-black/60">{s[1].label}</span></div>
          <div className="mt-2 flex flex-wrap gap-1">{Array.from({ length: 15 }, (_, k) => <span key={k} className="h-2 w-5 rounded-full" style={{ background: PURPLE, opacity: 0.4 + k / 25 }} />)}</div>
        </div>
        <div>
          <div className="flex items-baseline gap-3"><span className="text-4xl font-medium" style={NUM}>10+</span><span className="nc-mono text-[11px] uppercase text-black/60">{s[2].label}</span></div>
          <div className="nc-mono mt-2 flex justify-between border-t border-black/25 pt-1 text-[9px] text-black/50">{["16", "18", "20", "22", "24", "26"].map((y) => <span key={y}>&apos;{y}</span>)}</div>
        </div>
      </div>
    </div>
  );
}

/** 5. Developer handoff: each number carries redline measurements, and the measurement is its label. */
function Redlines() {
  const s = useStats();
  return (
    <div className={`${FRAME} flex flex-col justify-center gap-12`} style={DOTS} dir="ltr">
      {s.map((x, i) => (
        <div key={i} className="relative w-fit min-w-[11rem]" style={{ marginInlineStart: ["0%", "18%", "36%"][i] }}>
          <div className="absolute -top-4 left-0 right-0 flex items-center">
            <span className="h-2.5 w-px" style={{ background: ORANGE }} />
            <span className="h-px flex-1" style={{ background: ORANGE }} />
            <span className="nc-mono mx-1.5 whitespace-nowrap rounded-[4px] px-1.5 py-0.5 text-[10px] uppercase leading-none" style={{ background: ORANGE, color: INK }}>{x.label}</span>
            <span className="h-px flex-1" style={{ background: ORANGE }} />
            <span className="h-2.5 w-px" style={{ background: ORANGE }} />
          </div>
          <p className="font-medium leading-[0.9]" style={{ ...NUM, fontSize: i === 0 ? "clamp(4.4rem,8vw,7.4rem)" : "clamp(3rem,5vw,4.6rem)" }}>{x.v}+</p>
          {i < 2 && (
            <span className="absolute -bottom-12 left-[40%] flex h-12 flex-col items-center">
              <span className="w-px flex-1 border-s border-dashed" style={{ borderColor: ORANGE }} />
              <span className="nc-mono absolute top-1/2 ms-10 -translate-y-1/2 text-[10px]" style={{ color: ORANGE }}>{i === 0 ? "24" : "32"}</span>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** 6. A receipt from the studio, printed and torn off. */
function Receipt() {
  const s = useStats();
  const zig = "linear-gradient(135deg, transparent 33%, var(--nc-paper) 33.5%) 0 0/14px 14px, linear-gradient(225deg, transparent 33%, var(--nc-paper) 33.5%) 0 0/14px 14px";
  return (
    <div className={`${FRAME} flex items-center justify-center`} dir="ltr">
      <div className="relative w-[min(100%,360px)] rotate-[-2.5deg]" style={{ background: "#f7f5ef", color: INK }}>
        <div className="nc-mono px-7 pb-10 pt-7 text-[12px] uppercase">
          <p className="text-center text-[13px] font-medium">Shift Up Studio</p>
          <p className="text-center text-[10px] opacity-60">Order #2016 · Cairo</p>
          <div className="my-4 border-t border-dashed border-[rgba(0,0,0,0.4)]" />
          {s.map((x, i) => (
            <div key={i} className="flex items-baseline gap-2 py-1">
              <span>{x.label}</span><span className="flex-1 translate-y-[-3px] border-b border-dotted border-[rgba(0,0,0,0.4)]" />
              <span className="font-medium" style={{ ...NUM, fontSize: i === 0 ? 40 : 26, letterSpacing: "-0.03em" }}>{x.v}+</span>
            </div>
          ))}
          <div className="my-4 border-t border-dashed border-[rgba(0,0,0,0.4)]" />
          <div className="flex justify-between"><span>Total</span><span className="rounded-[4px] px-1.5" style={{ background: ORANGE }}>Still shipping</span></div>
          <div className="mt-5 flex h-9 items-stretch justify-center gap-[2px]">
            {Array.from({ length: 34 }, (_, k) => <span key={k} style={{ width: [1, 2, 1, 3, 1, 2][k % 6], background: INK }} />)}
          </div>
        </div>
        <span className="absolute inset-x-0 -bottom-[7px] h-[14px]" style={{ background: zig }} />
      </div>
    </div>
  );
}

/** 7. Three die-cut stickers slapped on the canvas, tilted like the "You" tag. */
function Stickers() {
  const s = useStats();
  const shapes: { cls: string; style: CSSProperties }[] = [
    { cls: "rounded-full aspect-square w-[52%] left-[2%] top-[4%] rotate-[-8deg]", style: {} },
    { cls: "rounded-[28px] w-[40%] right-[2%] top-[10%] rotate-[7deg] py-6", style: {} },
    { cls: "rounded-full w-[46%] left-[38%] bottom-[2%] rotate-[-4deg] py-5", style: {} },
  ];
  return (
    <div className={`${FRAME} h-[340px]`} style={DOTS} dir="ltr">
      {s.map((x, i) => (
        <div key={i} className={`absolute flex flex-col items-center justify-center border-[5px] text-center ${shapes[i].cls}`} style={{ borderColor: "#fff", background: x.tone, color: x.on, boxShadow: "0 6px 0 rgba(0,0,0,0.18)" }}>
          <span className="font-semibold leading-[0.9]" style={{ ...NUM, fontSize: i === 0 ? "clamp(4rem,7.6vw,7rem)" : "clamp(2.6rem,4.4vw,4rem)" }}>{x.v}+</span>
          <span className="nc-mono mt-1 text-[11px] font-medium uppercase md:text-xs">{x.label}</span>
        </div>
      ))}
    </div>
  );
}

/** 8. Bento: three solid tiles in the brand colours, the big number cut off by the tile's edge. */
function Bento() {
  const s = useStats();
  const Tile = ({ i, className, size }: { i: number; className: string; size: string }) => (
    <div className={`relative overflow-hidden rounded-[16px] p-4 ${className}`} style={{ background: s[i].tone, color: s[i].on }}>
      <div className="nc-mono flex justify-between text-[11px] font-medium uppercase"><span>{s[i].label}</span><span className="opacity-60">0{i + 1}</span></div>
      <p className="absolute -bottom-[0.07em] start-3 font-medium leading-[0.8]" style={{ ...NUM, fontSize: size }}>{s[i].v}+</p>
    </div>
  );
  return (
    <div className={`${FRAME} grid h-[380px] grid-cols-[1.35fr_1fr] grid-rows-2 gap-2.5`} dir="ltr">
      <Tile i={0} className="row-span-2" size="clamp(6rem,11vw,10.5rem)" />
      <Tile i={1} className="" size="clamp(4rem,6.4vw,6rem)" />
      <Tile i={2} className="" size="clamp(4rem,6.4vw,6rem)" />
    </div>
  );
}

/** 9. A git history: the numbers are commits on the studio's main branch, newest on top. */
function Commits() {
  const s = useStats();
  const rows = [
    { hash: "a91f3c0", msg: "ship product #100", ...s[0] },
    { hash: "4be27d1", msg: "enter sector #15", ...s[1] },
    { hash: "0c5d156", msg: "init studio (2016)", ...s[2] },
  ];
  return (
    <div className={`${FRAME} relative flex flex-col justify-center gap-7 ps-10`} dir="ltr">
      <span className="absolute bottom-[12%] left-[11px] top-[12%] w-[2px] bg-black/20" />
      <span className="absolute left-[11px] top-[30%] h-[22%] w-6 rounded-tl-[14px] border-l-2 border-t-2 border-dashed" style={{ borderColor: PURPLE }} />
      {rows.map((r, i) => (
        <div key={i} className="relative">
          <span className="absolute -start-[36px] top-3 h-4 w-4 rounded-full border-[3px]" style={{ borderColor: r.tone, background: "var(--nc-paper)" }} />
          <p className="nc-mono text-[11px] text-black/50"><span style={{ color: r.tone }}>{r.hash}</span> · {i === 0 ? "HEAD → main" : "main"} · {r.msg}</p>
          <div className="flex items-baseline gap-3">
            <span className="font-medium leading-none" style={{ ...NUM, fontSize: i === 0 ? "clamp(4rem,7.4vw,6.8rem)" : "clamp(2.6rem,4.2vw,3.8rem)" }}>{r.v}+</span>
            <span className="nc-mono text-[11px] uppercase text-black/60">{r.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** 10. Editorial: outlined numbers stacked and overlapping, the first one filled in orange, labels standing up the side. */
function Outline() {
  const s = useStats();
  return (
    <div className={`${FRAME} flex flex-col justify-center`} dir="ltr">
      {s.map((x, i) => (
        <div key={i} className="flex items-center gap-4" style={{ marginTop: i ? "-0.12em" : 0, fontSize: "clamp(4.6rem,8.6vw,8rem)" }}>
          <p className="font-semibold leading-[0.88]" style={{ ...NUM, color: i === 0 ? ORANGE : "transparent", WebkitTextStroke: i === 0 ? undefined : "1.5px var(--nc-ink)" }}>{x.v}+</p>
          <span className="nc-mono text-[12px] uppercase" style={{ color: i === 0 ? ORANGE : undefined }}>{String(i + 1).padStart(2, "0")} / {x.label}</span>
        </div>
      ))}
    </div>
  );
}

export const STATS_OPTIONS: { name: string; node: () => ReactNode }[] = [
  { name: "Layers panel", node: () => <Layers /> },
  { name: "Terminal", node: () => <Terminal /> },
  { name: "Flip counter", node: () => <Flip /> },
  { name: "100 squares", node: () => <Squares /> },
  { name: "Redlines", node: () => <Redlines /> },
  { name: "Receipt", node: () => <Receipt /> },
  { name: "Stickers", node: () => <Stickers /> },
  { name: "Bento tiles", node: () => <Bento /> },
  { name: "Git commits", node: () => <Commits /> },
  { name: "Outline editorial", node: () => <Outline /> },
];
