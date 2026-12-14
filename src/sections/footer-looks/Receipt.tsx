import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Printer, Scissors } from "lucide-react";
import { INK, ORANGE, PAPER, PURPLE } from "@/sections/home-new/shared";
import {
  Go,
  HANDLE,
  PHONE,
  hashHex,
  useCairoTime,
  useCopyEmail,
  useFooterData,
  useInView,
} from "./data";

/**
 * Idea 3 — "Receipt". A small thermal printer sits on the purple desk and, when the footer arrives, prints the
 * footer as a receipt in steps, the way a printer pushes paper: the commands a developer would run
 * (`shiftup --contact`, `--links`, `--status`) and their output, an order of "your idea × 1, working software × 1",
 * a barcode and a jagged tear-off edge. "Tear" rips it off and prints a fresh one.
 */

const TAPE_W = 400;

const CSS = `
.fr{position:relative;overflow:hidden;container-type:inline-size;background:${PURPLE};color:#fff;font-family:var(--nc-sans);padding:clamp(28px,4cqw,48px) clamp(16px,5cqw,64px) 0;isolation:isolate}
.fr::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(70% 55% at 50% 30%,rgba(255,255,255,.14),transparent 65%)}
.fr-top{display:flex;justify-content:space-between;gap:12px;font-family:var(--nc-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.fr-ghost{position:absolute;left:50%;top:clamp(120px,14cqw,190px);transform:translateX(-50%);z-index:-1;font-weight:600;font-size:clamp(90px,24cqw,360px);line-height:.8;letter-spacing:-.065em;white-space:nowrap;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.22);user-select:none}
.fr-desk{display:grid;grid-template-columns:1fr minmax(0,${TAPE_W + 60}px) 1fr;gap:24px;align-items:start;margin-top:clamp(20px,3cqw,36px)}
.fr-side{padding-top:28px;font-size:clamp(15px,1.4cqw,18px);line-height:1.5;color:rgba(255,255,255,.75)}
.fr-side h2{margin-bottom:12px;font-size:clamp(28px,3.4cqw,48px);font-weight:500;line-height:1;letter-spacing:-.035em;color:#fff}
.fr-side.r{text-align:end}
.fr-printer{position:relative;z-index:2;height:84px;border-radius:18px 18px 10px 10px;background:linear-gradient(180deg,#2a2a2e,#111114 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 22px 40px -14px rgba(10,0,25,.75)}
.fr-printer::after{content:"";position:absolute;left:26px;right:26px;bottom:14px;height:8px;border-radius:4px;background:#000;box-shadow:inset 0 2px 4px rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.08)}
.fr-label{position:absolute;left:24px;top:18px;font-family:var(--nc-mono);font-size:10px;letter-spacing:.14em;color:rgba(255,255,255,.55)}
.fr-led{position:absolute;right:26px;top:20px;width:8px;height:8px;border-radius:50%;background:#3b3b3b}
.fr[data-printing=true] .fr-led{background:#7CFFB2;box-shadow:0 0 10px #7CFFB2;animation:fr-blink .3s steps(1) infinite}
.fr-btns{position:absolute;right:52px;top:14px;display:flex;gap:6px}
.fr-btn{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:99px;background:rgba(255,255,255,.1);font-family:var(--nc-mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#fff;transition:background-color .2s}
.fr-btn:hover{background:rgba(255,255,255,.2)}
.fr-feed{position:relative;z-index:1;margin:-22px 30px 0;overflow:hidden;padding-bottom:40px}
.fr-tape{position:relative;padding:30px 22px 26px;background:${PAPER};color:${INK};font-family:var(--nc-mono);font-size:12.5px;line-height:1.55;box-shadow:0 18px 30px -12px rgba(10,0,25,.55);transform:translateY(-101%);transition:transform 2.6s steps(26,end)}
.fr-tape::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(0,0,0,.018) 0 2px,transparent 2px 4px)}
.fr[data-state=printed] .fr-tape{transform:none}
.fr[data-state=torn] .fr-tape{transform:translateY(40px) rotate(6deg);opacity:0;transition:transform .5s cubic-bezier(.5,0,.75,0),opacity .45s}
.fr-edge{position:absolute;left:0;right:0;bottom:-10px;height:10px;background:linear-gradient(135deg,${PAPER} 50%,transparent 50%) 0 0/12px 10px repeat-x,linear-gradient(225deg,${PAPER} 50%,transparent 50%) 0 0/12px 10px repeat-x}
.fr-c{text-align:center}
.fr-b{font-weight:700;letter-spacing:.08em}
.fr-hr{margin:10px 0;border:0;border-top:1.5px dashed rgba(10,10,10,.45)}
.fr-cmd{margin-top:10px;color:${PURPLE}}
.fr-cmd::before{content:"$ ";opacity:.6}
.fr-row{display:flex;align-items:baseline;gap:6px}
.fr-row .k{flex:none;text-transform:uppercase}
.fr-row .dots{flex:1;min-width:12px;border-bottom:1.5px dotted rgba(10,10,10,.4);transform:translateY(-4px)}
.fr-row .v{flex:none;text-align:end}
.fr-row a,.fr-row button{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;transition:color .2s}
.fr-row a:hover,.fr-row button:hover{color:${PURPLE}}
.fr-live{display:inline-block;width:7px;height:7px;margin-inline-end:8px;border-radius:50%;background:${ORANGE};vertical-align:1px}
.fr-total{font-size:15px;font-weight:700}
.fr-bars{display:block;width:100%;height:46px;margin:8px 0 4px}
.fr-go{display:flex;align-items:center;justify-content:center;gap:8px;height:44px;margin-top:14px;border-radius:10px;background:${INK};color:#fff;font-family:var(--nc-sans);font-size:14px;font-weight:500;transition:background-color .2s}
.fr-go:hover{background:${PURPLE}}
.fr-soc{display:flex;justify-content:center;gap:16px;margin-top:14px}
.fr-soc a{transition:color .2s}.fr-soc a:hover{color:${PURPLE}}
.fr-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;padding:16px 0 20px;border-top:1px solid rgba(255,255,255,.18);font-family:var(--nc-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.7)}
@keyframes fr-blink{50%{opacity:.3}}
@container (max-width:900px){.fr-desk{grid-template-columns:1fr}.fr-side{display:none}.fr-side.l{display:block;padding-top:0;text-align:center}.fr-printer,.fr-feed{width:min(100%,${TAPE_W + 60}px);margin-left:auto;margin-right:auto}.fr-feed{width:min(calc(100% - 40px),${TAPE_W}px)}}
@container (max-width:420px){.fr-tape{padding:26px 14px 22px;font-size:11.5px}.fr-btns .t{display:none}}
@media (prefers-reduced-motion:reduce){.fr *{animation:none!important;transition-duration:.01s!important}}
`;

function Row({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div className="fr-row">
      <span className="k" dir="auto">
        {k}
      </span>
      <span className="dots" aria-hidden="true" />
      <span className="v">{v}</span>
    </div>
  );
}

/** Bars from a hash: a decorative barcode that stays the same between renders. */
function Barcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    const hex = hashHex(seed, 48);
    const out: { x: number; w: number }[] = [];
    let x = 0;
    for (const ch of hex) {
      const n = parseInt(ch, 16);
      const w = 1 + (n % 3);
      out.push({ x, w });
      x += w + 1 + ((n >> 2) % 3);
    }
    return { out, width: x };
  }, [seed]);
  return (
    <svg
      className="fr-bars"
      viewBox={`0 0 ${bars.width} 40`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars.out.map((b, i) => (
        <rect key={i} x={b.x} width={b.w} height="40" fill={INK} />
      ))}
    </svg>
  );
}

export function FooterReceipt() {
  const d = useFooterData();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, 0.2);
  const time = useCairoTime();
  const { copied, copy } = useCopyEmail(d.email);
  const [state, setState] = useState<"idle" | "printed" | "torn">("idle");
  const [printing, setPrinting] = useState(false);
  const [serial, setSerial] = useState(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const print = () => {
    setPrinting(true);
    // Let the reset frame paint before the tape starts feeding.
    requestAnimationFrame(() => requestAnimationFrame(() => setState("printed")));
    later(() => setPrinting(false), 2600);
  };
  useEffect(() => {
    if (seen) later(print, 350);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- prints once, when it first comes into view
  }, [seen]);

  const tear = () => {
    if (printing) return;
    setState("torn");
    later(() => {
      setSerial((n) => n + 1);
      setState("idle");
      later(print, 120);
    }, 520);
  };

  const order = hashHex(d.email + serial, 6).toUpperCase();

  return (
    <footer ref={root} className="fr" data-state={state} data-printing={printing}>
      <style>{CSS}</style>
      <span className="fr-ghost" aria-hidden="true">
        shift up.
      </span>
      <div className="fr-top">
        <span>lp0 · su-80 thermal</span>
        <span dir="ltr">
          {d.w.cairo} {time}
        </span>
      </div>

      <div className="fr-desk">
        <div className="fr-side l">
          <h2>
            {d.w.idea}
            <br />× 1
          </h2>
          <p>{d.badge}</p>
        </div>

        <div>
          <div className="fr-printer">
            <span className="fr-label">SU-80</span>
            <div className="fr-btns">
              <button type="button" className="fr-btn" onClick={tear} aria-label={d.w.printAgain}>
                <Scissors size={12} aria-hidden="true" />
                <span className="t">{d.w.printAgain}</span>
              </button>
            </div>
            <span className="fr-led" aria-hidden="true" />
          </div>
          <div className="fr-feed">
            <div className="fr-tape" dir="ltr">
              <div className="fr-c fr-b">SHIFT UP SOLUTIONS</div>
              <div className="fr-c" dir="auto">
                {d.address}
              </div>
              <div className="fr-c">
                ORDER #{order} · {time}
              </div>
              <hr className="fr-hr" />
              <div className="fr-cmd">shiftup --contact</div>
              <Row
                k="email"
                v={
                  <button type="button" onClick={copy} aria-live="polite">
                    {copied ? d.w.copied : d.email}
                  </button>
                }
              />
              <Row
                k="whatsapp"
                v={
                  <a href={d.socials[3].href} target="_blank" rel="noopener noreferrer">
                    {PHONE}
                  </a>
                }
              />
              <div className="fr-cmd">shiftup --links</div>
              {d.links.map((l) => (
                <Row key={l.key} k={l.label} v={<Go href={l.href}>{l.href}</Go>} />
              ))}
              <div className="fr-cmd">shiftup --status</div>
              <div dir="auto">
                <i className="fr-live" aria-hidden="true" />
                {d.badge}
              </div>
              <hr className="fr-hr" />
              <Row k={d.w.item} v={d.w.qty} />
              <Row k={d.w.idea} v="1" />
              <Row k={d.w.working} v="1" />
              <hr className="fr-hr" />
              <div className="fr-total">
                <Row k={d.w.total} v={<span dir="auto">{d.w.shipped} ✓</span>} />
              </div>
              <Barcode seed={d.email + order} />
              <div className="fr-c" style={{ letterSpacing: ".3em", fontSize: 10 }}>
                {order}
                {hashHex(order, 8).toUpperCase()}
              </div>
              <div className="fr-c" style={{ marginTop: 10 }} dir="auto">
                *** {d.w.receiptThanks} ***
              </div>
              <Go href={d.contact} className="fr-go">
                {d.w.start}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Go>
              <div className="fr-soc">
                {d.socials.map((s) => (
                  <Go key={s.label} href={s.href} label={s.label}>
                    <s.Icon size={16} aria-hidden="true" />
                  </Go>
                ))}
              </div>
              <span className="fr-edge" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="fr-side r">
          <h2>
            <Printer
              size={34}
              aria-hidden="true"
              style={{ display: "inline", marginInlineEnd: 10, verticalAlign: -4 }}
            />
            {d.w.working}
          </h2>
          <p>{d.tagline}</p>
        </div>
      </div>

      <div className="fr-foot">
        <span>© {d.year} Shift Up</span>
        <span>{d.w.place}</span>
        <Go href={d.socials[1].href}>{HANDLE}</Go>
      </div>
    </footer>
  );
}
