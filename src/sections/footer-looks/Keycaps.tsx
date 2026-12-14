import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUp, AtSign, CornerDownLeft } from "lucide-react";
import { INK, ORANGE, PAPER, PURPLE, YELLOW } from "@/sections/home-new/shared";
import {
  Go,
  HANDLE,
  scrollTop,
  useCairoTime,
  useCopyEmail,
  useFooterData,
  useInView,
} from "./data";

/**
 * Idea 1 — "Press Shift". The footer is a slab of mechanical keyboard on the purple desk. Every key is a link
 * that sinks when pressed. The big orange Shift key is the brand's own pun: hold it (or the real Shift key while
 * the footer is on screen) and every legend on the board goes upper case and the wordmark below shifts up.
 * Enter starts a project, @ copies the email, and the little screen above types the address out.
 */

type Tone = "paper" | "orange" | "yellow" | "ink";
const TONES: Record<Tone, { cap: string; side: string; ink: string }> = {
  paper: { cap: "#f6f6f3", side: "#c6c5bf", ink: INK },
  orange: { cap: ORANGE, side: "#b9431a", ink: "#fff" },
  yellow: { cap: YELLOW, side: "#b77f00", ink: INK },
  ink: { cap: "#1d1d1f", side: "#000", ink: "#fff" },
};

const CSS = `
.fk{position:relative;overflow:hidden;container-type:inline-size;background:${PURPLE};color:#fff;font-family:var(--nc-sans);padding:clamp(28px,5cqw,64px) var(--pad) 0;--pad:clamp(16px,5cqw,64px);isolation:isolate}
.fk::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(90% 70% at 50% 35%,rgba(255,255,255,.14),transparent 60%),radial-gradient(60% 50% at 50% 110%,rgba(0,0,0,.35),transparent 70%)}
.fk-top{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:980px;margin:0 auto;font-family:var(--nc-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.fk-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#7CFFB2;box-shadow:0 0 0 0 rgba(124,255,178,.6);animation:fk-ping 2.2s infinite;margin-inline-end:8px;vertical-align:1px}
.fk-wrap{max-width:980px;margin:clamp(18px,3cqw,32px) auto 0}
.fk-case{--bp:clamp(10px,1.6cqw,18px);--g:clamp(5px,.8cqw,9px);--u:min(116px,calc((min(100cqw - 2*var(--pad),980px) - 2*var(--bp) - 7*var(--g)) / 8));--kh:clamp(50px,calc(var(--u)*.78),88px);position:relative;padding:var(--bp);border-radius:calc(var(--bp) + 12px);background:linear-gradient(180deg,#4d2681,#38195f);box-shadow:inset 0 2px 0 rgba(255,255,255,.12),inset 0 -6px 14px rgba(0,0,0,.35),0 30px 60px -20px rgba(20,5,40,.7),0 12px 0 -4px #2a1148}
.fk-screen{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:var(--g);padding:0 14px;height:calc(var(--kh)*.62);border-radius:12px;background:#0b0b10;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),inset 0 6px 18px rgba(0,0,0,.6);font-family:var(--nc-mono);font-size:clamp(11px,1.5cqw,14px);color:#d9c8ff;overflow:hidden;white-space:nowrap}
.fk-screen b{font-weight:400;color:#7CFFB2}
.fk-caret{display:inline-block;width:.55em;height:1.1em;margin-inline-start:2px;background:#d9c8ff;vertical-align:-.2em;animation:fk-blink 1s steps(1) infinite}
.fk-row{display:flex;gap:var(--g)}
.fk-row+.fk-row{margin-top:var(--g)}
.fk-key{--w:1;position:relative;flex:none;width:calc(var(--w)*var(--u) + (var(--w) - 1)*var(--g));height:var(--kh);border-radius:12px;background:var(--side);padding-bottom:7px;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 8px 14px -6px rgba(10,0,25,.55);transition:box-shadow .18s}
.fk-key:hover{box-shadow:0 5px 10px -6px rgba(10,0,25,.6)}
.fk-cap{position:relative;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;text-align:start;height:100%;padding:clamp(6px,1cqw,11px) clamp(7px,1.1cqw,12px);border-radius:11px;background:linear-gradient(180deg,color-mix(in srgb,var(--cap) 86%,#fff),var(--cap) 45%,color-mix(in srgb,var(--cap) 92%,#000));color:var(--ink);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 0 rgba(0,0,0,.08);transition:transform .14s cubic-bezier(.3,.7,.4,1)}
.fk-key:hover .fk-cap{transform:translateY(2px)}
.fk-key:active .fk-cap,.fk-key[data-down=true] .fk-cap{transform:translateY(5px);transition-duration:.06s}
.fk-key:focus-visible{outline:2px solid #fff;outline-offset:3px}
.fk-sub{font-family:var(--nc-mono);font-size:clamp(8px,calc(var(--u)*.12),11px);letter-spacing:.06em;opacity:.6;line-height:1}
.fk-lab{font-size:clamp(10px,calc(var(--u)*.17),16px);font-weight:500;line-height:1.05;letter-spacing:-.01em}
.fk-ico{position:absolute;inset:0;display:grid;place-items:center}
.fk-ico svg{width:clamp(14px,calc(var(--u)*.3),24px);height:auto}
.fk[data-shift=true] .fk-lab,.fk[data-shift=true] .fk-sub{text-transform:uppercase}
.fk-hint{max-width:980px;margin:14px auto 0;display:flex;justify-content:space-between;gap:12px;font-family:var(--nc-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.fk-hint kbd{font:inherit;padding:2px 6px;border-radius:5px;background:rgba(255,255,255,.14);color:#fff}
.fk-word{display:block;margin-top:clamp(18px,3cqw,30px);text-align:center;font-weight:600;font-size:clamp(64px,19cqw,260px);line-height:.8;letter-spacing:-.06em;color:${PAPER};transform:translateY(14%);transition:transform .45s cubic-bezier(.2,1.4,.4,1),letter-spacing .45s;user-select:none;white-space:nowrap}
.fk[data-shift=true] .fk-word{transform:translateY(-4%);letter-spacing:-.04em}
.fk-foot{position:relative;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;padding:14px 0 18px;border-top:1px solid rgba(255,255,255,.18);font-family:var(--nc-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.7);background:${PURPLE}}
.fk-foot a:hover{color:#fff}
.fk-in{animation:fk-drop .7s cubic-bezier(.2,1.3,.4,1) both;animation-delay:calc(var(--i)*45ms)}
.fk:not([data-seen=true]) .fk-key{opacity:0}
@keyframes fk-drop{0%{opacity:0;transform:translateY(-34px) rotate(var(--r,0deg))}100%{opacity:1;transform:none}}
@keyframes fk-blink{50%{opacity:0}}
@keyframes fk-ping{0%{box-shadow:0 0 0 0 rgba(124,255,178,.6)}80%,100%{box-shadow:0 0 0 8px rgba(124,255,178,0)}}
@container (max-width:620px){.fk-case{--kh:max(var(--u),54px)}.fk-hint span+span{display:none}}
@media (prefers-reduced-motion:reduce){.fk *{animation:none!important;transition-duration:.01s!important}.fk:not([data-seen=true]) .fk-key{opacity:1}}
`;

function Key({
  w = 1,
  tone = "paper",
  sub,
  label,
  icon,
  href,
  onClick,
  down,
  i,
  aria,
  style,
}: {
  w?: number;
  tone?: Tone;
  sub?: ReactNode;
  label?: ReactNode;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
  down?: boolean;
  i: number;
  aria?: string;
  style?: CSSProperties;
}) {
  const c = TONES[tone];
  const vars = {
    "--w": w,
    "--cap": c.cap,
    "--side": c.side,
    "--ink": c.ink,
    "--i": i,
    "--r": `${((i * 37) % 7) - 3}deg`,
    ...style,
  } as CSSProperties;
  const body = (
    <span className="fk-cap">
      {icon ? (
        <span className="fk-ico" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="fk-sub">{sub}</span>
      <span className="fk-lab">{label}</span>
    </span>
  );
  if (href)
    return (
      <Go href={href} className="fk-key fk-in" style={vars} label={aria}>
        {body}
      </Go>
    );
  return (
    <button
      type="button"
      className="fk-key fk-in"
      style={vars}
      onClick={onClick}
      aria-label={aria}
      data-down={down ? "true" : undefined}
    >
      {body}
    </button>
  );
}

export function FooterKeycaps() {
  const d = useFooterData();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, 0.2);
  const time = useCairoTime();
  const { copied, copy } = useCopyEmail(d.email);
  const [shift, setShift] = useState(false);
  const [typed, setTyped] = useState(0);
  const tapTimer = useRef(0);

  // The real Shift key works while the footer is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onScreen = () => {
      const r = el.getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0;
    };
    const down = (e: KeyboardEvent) => {
      if (e.key === "Shift" && onScreen()) setShift(true);
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "Shift") setShift(false);
    };
    const blur = () => setShift(false);
    const timer = tapTimer;
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.clearTimeout(timer.current);
    };
  }, []);

  // The screen types the address once the board has landed.
  useEffect(() => {
    if (!seen) return;
    let n = 0;
    let id = 0;
    const step = () => {
      n += 1;
      setTyped(n);
      if (n < d.email.length) id = window.setTimeout(step, 38);
    };
    id = window.setTimeout(step, 700);
    return () => window.clearTimeout(id);
  }, [seen, d.email]);

  const tapShift = () => {
    setShift(true);
    window.clearTimeout(tapTimer.current);
    tapTimer.current = window.setTimeout(() => setShift(false), 1400);
  };

  let i = 0;
  const k = () => i++;
  const [about, services, work, contact] = d.links;

  return (
    <footer ref={root} className="fk" data-shift={shift} data-seen={seen} dir="ltr">
      <style>{CSS}</style>
      <div className="fk-top">
        <span>shift-up · keyboard</span>
        <span>
          <i className="fk-dot" aria-hidden="true" />
          {d.badge}
        </span>
      </div>

      <div className="fk-wrap">
        <div className="fk-case">
          <div className="fk-screen" aria-live="polite">
            <span>
              <b>&gt;</b> {copied ? d.w.copied : d.email.slice(0, typed)}
              <i className="fk-caret" aria-hidden="true" />
            </span>
            <span style={{ opacity: 0.6 }}>
              {d.w.cairo} {time}
            </span>
          </div>
          <div className="fk-row">
            <Key
              i={k()}
              tone="ink"
              sub="esc"
              icon={<ArrowUp />}
              onClick={scrollTop}
              aria={d.w.top}
            />
            <Key i={k()} w={1.75} sub="F1" label={about.label} href={about.href} />
            <Key i={k()} w={1.75} sub="F2" label={services.label} href={services.href} />
            <Key i={k()} w={1.75} sub="F3" label={work.label} href={work.href} />
            <Key i={k()} w={1.75} sub="F4" label={contact.label} href={contact.href} />
          </div>
          <div className="fk-row">
            {d.socials.map((s) => (
              <Key
                key={s.label}
                i={k()}
                tone="ink"
                icon={<s.Icon />}
                href={s.href}
                aria={s.label}
              />
            ))}
            <Key
              i={k()}
              w={4}
              tone="yellow"
              sub={
                <>
                  return{" "}
                  <CornerDownLeft size={11} style={{ display: "inline", verticalAlign: -1 }} />
                </>
              }
              label={d.w.start}
              href={d.contact}
            />
          </div>
          <div className="fk-row">
            <Key
              i={k()}
              w={5.5}
              tone="orange"
              sub="⇧ shift"
              label={d.cta}
              onClick={tapShift}
              down={shift}
              aria={d.w.pressShift}
            />
            <Key
              i={k()}
              w={1.25}
              sub={copied ? d.w.copied : d.w.copy}
              icon={<AtSign />}
              onClick={copy}
              aria={`${d.w.copy} ${d.email}`}
            />
            <Key
              i={k()}
              w={1.25}
              tone="ink"
              sub="⌥ wa"
              icon={
                <span
                  style={{
                    fontFamily: "var(--nc-mono)",
                    fontSize: "clamp(10px,calc(var(--u)*.16),14px)",
                  }}
                >
                  {time}
                </span>
              }
              href={d.socials[3].href}
              aria={d.w.whatsapp}
            />
          </div>
        </div>
        <p className="fk-hint">
          <span>
            <kbd>⇧</kbd> {d.w.pressShift}
          </span>
          <span>{d.w.pressHint}</span>
        </p>
      </div>

      <span className="fk-word" aria-hidden="true">
        {shift ? "SHIFT UP." : "shift up."}
      </span>
      <div className="fk-foot">
        <span>© {d.year} Shift Up</span>
        <span>{d.tagline}</span>
        <Go href={d.socials[1].href}>{HANDLE}</Go>
      </div>
    </footer>
  );
}
