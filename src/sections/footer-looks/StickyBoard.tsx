import {
  useRef,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import { ArrowUpRight, Check, Copy, Square } from "lucide-react";
import { INK, ORANGE, PAPER, PURPLE, YELLOW } from "@/sections/home-new/shared";
import { Go, HANDLE, scrollTop, useCopyEmail, useFooterData, useInView } from "./data";

/**
 * Idea 5 — "Sprint board". The footer is the team's task board: three columns (backlog, in progress, shipped)
 * covered in taped sticky notes. Your idea waits in the backlog with the button to start it, the services are
 * the work in progress, and the pages we have already shipped are done. The notes drop onto the board when the
 * footer arrives and can be dragged around, like real ones.
 */

type Tone = "yellow" | "orange" | "purple" | "white";
const NOTE: Record<Tone, { bg: string; ink: string; sub: string }> = {
  yellow: { bg: "#FFD166", ink: INK, sub: "rgba(10,10,10,.55)" },
  orange: { bg: ORANGE, ink: "#fff", sub: "rgba(255,255,255,.75)" },
  purple: { bg: PURPLE, ink: "#fff", sub: "rgba(255,255,255,.7)" },
  white: { bg: "#fff", ink: INK, sub: "rgba(10,10,10,.5)" },
};

const CSS = `
.fs{position:relative;overflow:hidden;container-type:inline-size;background:${PAPER};color:${INK};font-family:var(--nc-sans);padding:clamp(36px,5cqw,72px) clamp(16px,4cqw,56px) 0;isolation:isolate}
.fs::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(10,10,10,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(10,10,10,.05) 1px,transparent 1px);background-size:32px 32px}
.fs-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;max-width:1240px;margin:0 auto}
.fs-title{font-size:clamp(34px,5cqw,68px);font-weight:500;line-height:.98;letter-spacing:-.04em}
.fs-title em{font-style:normal;color:${PURPLE}}
.fs-hint{font-family:var(--nc-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(10,10,10,.55)}
.fs-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,2cqw,24px);max-width:1240px;margin:clamp(22px,3cqw,36px) auto 0}
.fs-col{position:relative;min-height:440px;padding:16px;border-radius:22px;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1.5px rgba(10,10,10,.08)}
.fs-colh{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;font-family:var(--nc-mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.fs-colh span{display:inline-flex;align-items:center;gap:8px}
.fs-colh i{width:9px;height:9px;border-radius:50%}
.fs-count{display:grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border-radius:99px;background:rgba(10,10,10,.07);font-size:11px}
.fs-notes{display:flex;flex-wrap:wrap;gap:14px;align-content:flex-start}
.fs-note{--r:0deg;position:relative;width:calc(50% - 7px);min-height:150px;padding:22px 14px 14px;background:var(--bg);color:var(--ink);transform:translate(var(--x,0px),var(--y,0px)) rotate(var(--r));box-shadow:0 1px 1px rgba(0,0,0,.08),0 12px 18px -10px rgba(30,10,60,.35);touch-action:none;cursor:grab;user-select:none;transition:box-shadow .2s}
.fs-note.w{width:100%}
.fs-note[data-drag=true]{cursor:grabbing;z-index:5;box-shadow:0 2px 2px rgba(0,0,0,.08),0 28px 40px -14px rgba(30,10,60,.5);transition:none}
.fs-note::after{content:"";position:absolute;right:0;bottom:0;width:26px;height:26px;background:linear-gradient(135deg,transparent 50%,rgba(0,0,0,.12) 50%,rgba(255,255,255,.35) 70%);border-top-left-radius:6px}
.fs-tape{position:absolute;left:50%;top:-10px;width:78px;height:22px;transform:translateX(-50%) rotate(var(--t,-3deg));background:rgba(255,255,255,.55);box-shadow:0 1px 2px rgba(0,0,0,.08);clip-path:polygon(4% 0,96% 0,100% 20%,96% 45%,100% 70%,96% 100%,4% 100%,0 75%,4% 50%,0 25%)}
.fs-kicker{display:block;margin-bottom:8px;font-family:var(--nc-mono);font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--sub)}
.fs-big{font-size:clamp(22px,2.4cqw,32px);font-weight:500;line-height:1;letter-spacing:-.03em}
.fs-txt{font-size:14px;font-weight:500;line-height:1.25}
.fs-p{margin-top:8px;font-size:13px;line-height:1.45;color:var(--sub)}
.fs-btn{display:inline-flex;align-items:center;gap:8px;height:42px;margin-top:14px;padding:0 16px;border-radius:99px;background:#fff;color:${PURPLE};font-size:14px;font-weight:500;transition:transform .25s cubic-bezier(.2,1.4,.4,1)}
.fs-btn:hover{transform:translateY(-2px)}
.fs-note a.fs-line,.fs-note button.fs-line{display:inline-flex;align-items:center;gap:6px;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.fs-soc{display:flex;gap:10px;margin-top:12px}
.fs-soc a{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(10,10,10,.08);transition:background-color .2s}
.fs-soc a:hover{background:rgba(10,10,10,.16)}
.fs-drop{animation:fs-drop .7s cubic-bezier(.2,1.3,.4,1) both;animation-delay:calc(var(--i)*70ms + 150ms)}
.fs:not([data-seen=true]) .fs-note{opacity:0}
.fs-word{margin-top:clamp(28px,5cqw,64px);text-align:center;font-weight:600;font-size:clamp(64px,18cqw,250px);line-height:.78;letter-spacing:-.06em;color:${INK};white-space:nowrap;user-select:none}
.fs-word span{color:${PURPLE}}
.fs-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;margin-top:6px;padding:16px 0 20px;border-top:1px solid rgba(10,10,10,.12);font-family:var(--nc-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(10,10,10,.6)}
.fs-foot button:hover,.fs-foot a:hover{color:${PURPLE}}
@keyframes fs-drop{0%{opacity:0;translate:0 -50px;scale:1.06}100%{opacity:1;translate:0 0;scale:1}}
@container (max-width:860px){.fs-board{grid-template-columns:1fr}.fs-col{min-height:0}}
@media (prefers-reduced-motion:reduce){.fs *{animation:none!important}.fs:not([data-seen=true]) .fs-note{opacity:1}}
`;

/** A sticky note that can be dragged; links and buttons inside it still click. */
function Note({
  tone,
  r,
  i,
  wide,
  tape,
  children,
}: {
  tone: Tone;
  r: number;
  i: number;
  wide?: boolean;
  tape?: number;
  children: ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, sx: 0, sy: 0, x: 0, y: 0 });
  const c = NOTE[tone];
  const down = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    const s = drag.current;
    s.on = true;
    s.sx = e.clientX - s.x;
    s.sy = e.clientY - s.y;
    el.current?.setPointerCapture(e.pointerId);
    el.current?.setAttribute("data-drag", "true");
  };
  const move = (e: RPointerEvent) => {
    const s = drag.current;
    if (!s.on || !el.current) return;
    s.x = e.clientX - s.sx;
    s.y = e.clientY - s.sy;
    el.current.style.setProperty("--x", s.x + "px");
    el.current.style.setProperty("--y", s.y + "px");
  };
  const up = () => {
    drag.current.on = false;
    el.current?.removeAttribute("data-drag");
  };
  const style = {
    "--bg": c.bg,
    "--ink": c.ink,
    "--sub": c.sub,
    "--r": `${r}deg`,
    "--i": i,
    "--t": `${tape ?? -3}deg`,
  } as CSSProperties;
  return (
    <div
      ref={el}
      className={"fs-note fs-drop" + (wide ? " w" : "")}
      style={style}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <span className="fs-tape" aria-hidden="true" />
      {children}
    </div>
  );
}

function Column({
  title,
  dot,
  count,
  children,
}: {
  title: string;
  dot: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="fs-col" aria-label={title}>
      <div className="fs-colh">
        <span>
          <i style={{ background: dot }} />
          {title}
        </span>
        <span className="fs-count">{count}</span>
      </div>
      <div className="fs-notes">{children}</div>
    </section>
  );
}

export function FooterStickyBoard() {
  const d = useFooterData();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, 0.15);
  const { copied, copy } = useCopyEmail(d.email);
  const [about, services, work] = d.links;
  const tags = ["#web", "#mobile", "#ux", "#qa"];
  let i = 0;
  const k = () => i++;

  return (
    <footer ref={root} className="fs" data-seen={seen}>
      <style>{CSS}</style>
      <div className="fs-head">
        <h2 className="fs-title">
          Sprint <em>#{d.year}</em> · Shift Up
        </h2>
        <span className="fs-hint">{d.w.dragHint}</span>
      </div>

      <div className="fs-board">
        <Column title={d.w.backlog} dot={PURPLE} count={2}>
          <Note tone="purple" r={-1.5} i={k()} wide tape={2}>
            <span className="fs-kicker">SU-01 · #new</span>
            <p className="fs-big">{d.w.idea}</p>
            <p className="fs-p">{d.w.boardIdea}</p>
            <Go href={d.contact} className="fs-btn">
              {d.w.start}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Go>
          </Note>
          <Note tone="white" r={2} i={k()} wide tape={-4}>
            <span className="fs-kicker">SU-02 · #contact</span>
            <button
              type="button"
              className="fs-line fs-txt"
              onClick={copy}
              dir="ltr"
              aria-live="polite"
            >
              {copied ? d.w.copied : d.email}
              <Copy size={13} aria-hidden="true" />
            </button>
            <p className="fs-p" dir="auto">
              {d.address}
            </p>
          </Note>
        </Column>

        <Column title={d.w.doing} dot={YELLOW} count={4}>
          {d.services.slice(0, 4).map((s, n) => (
            <Note key={s} tone="yellow" r={[-2, 1.5, 1, -1.2][n]} i={k()} tape={[3, -2, -4, 2][n]}>
              <span className="fs-kicker">
                SU-0{n + 3} · {tags[n]}
              </span>
              <Go href={services.href} className="fs-line fs-txt">
                <Square size={13} aria-hidden="true" />
                {s}
              </Go>
            </Note>
          ))}
        </Column>

        <Column title={d.w.shipped2} dot={ORANGE} count={3}>
          <Note tone="orange" r={1.2} i={k()} wide tape={-2}>
            <span className="fs-kicker">SU-07 · done</span>
            <Go href={work.href} className="fs-line fs-big">
              <Check size={22} aria-hidden="true" />
              {work.label}
            </Go>
          </Note>
          <Note tone="white" r={-2.2} i={k()} tape={3}>
            <span className="fs-kicker">SU-08 · done</span>
            <Go href={about.href} className="fs-line fs-txt">
              <Check size={14} aria-hidden="true" />
              {about.label}
            </Go>
          </Note>
          <Note tone="yellow" r={2.4} i={k()} tape={-3}>
            <span className="fs-kicker">SU-09 · done</span>
            <span className="fs-txt">{d.w.whatsapp} + socials</span>
            <div className="fs-soc">
              {d.socials.map((s) => (
                <Go key={s.label} href={s.href} label={s.label}>
                  <s.Icon size={14} aria-hidden="true" />
                </Go>
              ))}
            </div>
          </Note>
        </Column>
      </div>

      <div className="fs-word" aria-hidden="true" dir="ltr">
        shift <span>up.</span>
      </div>
      <div className="fs-foot">
        <span>
          © {d.year} Shift Up · {d.w.place}
        </span>
        <button type="button" onClick={scrollTop}>
          ↑ {d.w.top}
        </button>
        <Go href={d.socials[1].href}>{HANDLE}</Go>
      </div>
    </footer>
  );
}
