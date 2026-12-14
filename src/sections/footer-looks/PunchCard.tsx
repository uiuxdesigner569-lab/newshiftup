import { useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { ORANGE, PURPLE } from "@/sections/home-new/shared";
import { Go, HANDLE, useCopyEmail, useFooterData, useInView } from "./data";

/**
 * Idea 2 — "Punch card". Before screens, a program was a deck of paper cards, one line of code per card, the
 * characters punched as holes. Here the footer is one such card on the purple desk, punched with a real
 * IBM 029 encoding of the brand line, its holes showing the purple through. The fields printed along the
 * bottom of the card are the site's links; pointing at one lights up its columns.
 */

const LINE = "SHIFT UP SOLUTIONS - FROM AN IDEA TO WORKING SOFTWARE. EL SHOROUK, CAIRO";

// Rows top to bottom: 12, 11, 0, 1 … 9.
const ROWS = ["12", "11", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const SPECIAL: Record<string, number[]> = {
  " ": [],
  ".": [0, 5, 10],
  "-": [1],
  ",": [2, 5, 10],
  "!": [1, 4, 10],
  "/": [2, 3],
  ":": [4, 10],
  "@": [6, 10],
  "'": [7, 10],
  "?": [2, 9, 10],
  "&": [0],
  "+": [0, 8, 10],
};
/** IBM 029 Hollerith code: the rows punched for one character. */
function holes(ch: string): number[] {
  const c = ch.toUpperCase();
  if (c in SPECIAL) return SPECIAL[c];
  const code = c.charCodeAt(0);
  if (code >= 48 && code <= 57) return [2 + (code - 48)];
  if (code >= 65 && code <= 73) return [0, 3 + (code - 65)];
  if (code >= 74 && code <= 82) return [1, 3 + (code - 74)];
  if (code >= 83 && code <= 90) return [2, 4 + (code - 83)];
  return [];
}

// The card in SVG units: 80 columns, 12 rows, a printed strip along the bottom.
const W = 1000,
  H = 440,
  X0 = 34,
  CW = (W - 2 * X0) / 80,
  Y0 = 62,
  RH = 26;
const STRIP_Y = Y0 + 12 * RH + 6;
/** Column ranges of the printed fields, in card columns. */
const FIELDS = [
  [0, 16],
  [16, 32],
  [32, 48],
  [48, 64],
  [64, 80],
] as const;

const CSS = `
.fp{position:relative;overflow:hidden;container-type:inline-size;background:${PURPLE};color:#fff;font-family:var(--nc-sans);padding:clamp(36px,6cqw,84px) clamp(16px,5cqw,64px) 22px;isolation:isolate}
.fp::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 60% at 60% 55%,rgba(255,255,255,.13),transparent 65%)}
.fp-head{display:grid;grid-template-columns:1.2fr 1fr;gap:24px 48px;align-items:end;max-width:1120px;margin:0 auto}
.fp-title{font-size:clamp(34px,5.4cqw,72px);font-weight:500;line-height:.98;letter-spacing:-.04em}
.fp-sub{max-width:34em;font-size:clamp(14px,1.35cqw,16px);line-height:1.55;color:rgba(255,255,255,.72)}
.fp-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.fp-btn{display:inline-flex;align-items:center;gap:10px;height:48px;padding:0 20px;border-radius:99px;font-weight:500;font-size:15px;transition:transform .25s cubic-bezier(.2,1.4,.4,1),background-color .2s}
.fp-btn:hover{transform:translateY(-2px)}
.fp-btn.o{background:${ORANGE};color:#fff}.fp-btn.g{background:rgba(255,255,255,.12);color:#fff}.fp-btn.g:hover{background:rgba(255,255,255,.2)}
.fp-stage{position:relative;max-width:1120px;margin:clamp(30px,5cqw,64px) auto 0;perspective:1600px}
.fp-card{position:relative;transform:rotate(-1.6deg) rotateX(6deg);transform-origin:50% 80%;filter:drop-shadow(0 30px 40px rgba(20,4,40,.45)) drop-shadow(0 4px 6px rgba(20,4,40,.3));transition:transform .8s cubic-bezier(.2,1,.3,1)}
.fp:not([data-seen=true]) .fp-card{transform:translateY(60px) rotate(-6deg) rotateX(30deg);opacity:0}
.fp-card,.fp-back{opacity:1;transition:transform .9s cubic-bezier(.2,1,.3,1),opacity .6s}
.fp-back{position:absolute;inset:0;transform:rotate(2.4deg) translate(1.5%,3%);opacity:.55}
.fp-card > svg,.fp-back > svg{display:block;width:100%;height:auto}
.fp-hole{transform-box:fill-box;transform-origin:50% 50%;animation:fp-punch .32s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(900ms + var(--c)*28ms)}
.fp:not([data-seen=true]) .fp-hole{animation:none;opacity:0}
.fp-glow{fill:${ORANGE};opacity:0;transition:opacity .25s}
.fp-glow[data-on=true]{opacity:.22}
.fp-strip{position:absolute;left:calc(${X0 / W} * 100%);right:calc(${X0 / W} * 100%);top:calc(${STRIP_Y / H} * 100%);bottom:calc(${8 / H} * 100%);display:grid;grid-template-columns:repeat(5,1fr)}
.fp-field{display:flex;flex-direction:column;justify-content:center;gap:2px;padding:0 10px;border-inline-start:1px dashed color-mix(in srgb,${PURPLE} 55%,transparent);color:${PURPLE};font-family:var(--nc-mono);font-size:clamp(8px,1.05cqw,12px);letter-spacing:.06em;text-transform:uppercase;line-height:1.15;transition:background-color .2s,color .2s}
.fp-field:first-child{border-inline-start:0}
.fp-field b{font-family:var(--nc-sans);font-weight:500;font-size:clamp(10px,1.45cqw,17px);letter-spacing:-.01em;text-transform:none}
.fp-field:hover,.fp-field:focus-visible{background:color-mix(in srgb,${ORANGE} 16%,transparent);color:#b23d14;outline:none}
.fp-list{display:none;flex-wrap:wrap;gap:8px;margin-top:22px}
.fp-list a{display:inline-flex;align-items:center;height:40px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.3);font-size:14px}
.fp-foot{max-width:1120px;margin:clamp(30px,5cqw,56px) auto 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.18);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;font-family:var(--nc-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.fp-soc{display:flex;gap:8px}
.fp-soc a{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.25);transition:border-color .2s,transform .25s}
.fp-soc a:hover{border-color:#fff;transform:translateY(-2px)}
@keyframes fp-punch{0%{transform:scale(0);opacity:0}60%{opacity:1}100%{transform:scale(1);opacity:1}}
@container (max-width:760px){.fp-head{grid-template-columns:1fr}.fp-strip{display:none}.fp-list{display:flex}.fp-card{transform:rotate(-1.2deg)}}
@media (prefers-reduced-motion:reduce){.fp *{animation:none!important;transition-duration:.01s!important}.fp:not([data-seen=true]) .fp-card{opacity:1;transform:none}.fp:not([data-seen=true]) .fp-hole{opacity:1}}
`;

/** The card outline with the cut corner. */
const OUTLINE = `M22 0H${W - 14}Q${W} 0 ${W} 14V${H - 14}Q${W} ${H} ${W - 14} ${H}H14Q0 ${H} 0 ${H - 14}V34Z`;

function Card({ hot, back = false }: { hot: number; back?: boolean }) {
  const cols = useMemo(() => LINE.padEnd(80, " ").slice(0, 80).split(""), []);
  const range = hot >= 0 ? FIELDS[hot] : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <path d={OUTLINE} fill={back ? "#e7dfcb" : "#f3ecdc"} />
      {back ? null : (
        <>
          {/* the printed line along the top, as a keypunch prints it */}
          {cols.map((ch, c) => (
            <text
              key={"t" + c}
              x={X0 + c * CW + CW / 2}
              y={30}
              textAnchor="middle"
              fontSize="13"
              fontFamily="var(--nc-mono)"
              fill="#2b2333"
            >
              {ch}
            </text>
          ))}
          {range ? (
            <rect
              className="fp-glow"
              data-on="true"
              x={X0 + range[0] * CW}
              y={Y0 - 14}
              width={(range[1] - range[0]) * CW}
              height={12 * RH + 4}
              rx="4"
            />
          ) : null}
          {/* the printed digit grid (rows 0-9) */}
          {ROWS.map((r, ri) =>
            ri < 2
              ? null
              : cols.map((_, c) => (
                  <text
                    key={r + c}
                    x={X0 + c * CW + CW / 2}
                    y={Y0 + ri * RH + 4}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="var(--nc-mono)"
                    fill={PURPLE}
                    opacity=".55"
                  >
                    {r}
                  </text>
                )),
          )}
          {/* column numbers, printed small between rows 0 and 1, and under row 9 */}
          {cols.map((_, c) =>
            c % 5 === 4 ? (
              <text
                key={"n" + c}
                x={X0 + c * CW + CW / 2}
                y={Y0 + 2 * RH + 16}
                textAnchor="middle"
                fontSize="5.5"
                fontFamily="var(--nc-mono)"
                fill={PURPLE}
                opacity=".45"
              >
                {c + 1}
              </text>
            ) : null,
          )}
          <text
            x={X0}
            y={Y0 - 16}
            fontSize="9"
            fontFamily="var(--nc-mono)"
            fill={PURPLE}
            opacity=".6"
            letterSpacing="1.5"
          >
            SHIFT UP · STATEMENT CARD · SU-5081
          </text>
          <text
            x={W - X0}
            y={Y0 - 16}
            textAnchor="end"
            fontSize="9"
            fontFamily="var(--nc-mono)"
            fill={PURPLE}
            opacity=".6"
            letterSpacing="1.5"
          >
            FORM 80 COL
          </text>
          <line
            x1={X0}
            x2={W - X0}
            y1={STRIP_Y}
            y2={STRIP_Y}
            stroke={PURPLE}
            strokeOpacity=".35"
            strokeWidth="1"
          />
          {/* the holes */}
          {cols.map((ch, c) =>
            holes(ch).map((ri) => (
              <rect
                key={"h" + c + "-" + ri}
                className="fp-hole"
                style={{ "--c": c } as CSSProperties}
                x={X0 + c * CW + CW / 2 - 3.6}
                y={Y0 + ri * RH - 8}
                width="7.2"
                height="17"
                rx="1.6"
                fill={PURPLE}
              />
            )),
          )}
        </>
      )}
    </svg>
  );
}

export function FooterPunchCard() {
  const d = useFooterData();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, 0.2);
  const [hot, setHot] = useState(-1);
  const { copied, copy } = useCopyEmail(d.email);
  const fields = [
    ...d.links.map((l, i) => ({ code: `0${i + 1}`, title: l.label, href: l.href })),
    { code: "05", title: d.w.whatsapp, href: d.socials[3].href },
  ];

  return (
    <footer ref={root} className="fp" data-seen={seen}>
      <style>{CSS}</style>
      <div className="fp-head">
        <h2 className="fp-title">{d.w.punchTitle}</h2>
        <div>
          <p className="fp-sub">{d.w.punchSub}</p>
          <div className="fp-actions">
            <Go href={d.contact} className="fp-btn o">
              {d.w.punchCta}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Go>
            <button type="button" className="fp-btn g" onClick={copy} dir="ltr" aria-live="polite">
              {copied ? d.w.copied : d.email}
              <Copy size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="fp-stage" dir="ltr">
        <div className="fp-back">
          <Card hot={-1} back />
        </div>
        <div className="fp-card">
          <Card hot={hot} />
          <nav className="fp-strip" aria-label={d.quickTitle}>
            {fields.map((f, i) => (
              <Go
                key={f.code}
                href={f.href}
                className="fp-field"
                onMouseEnter={() => setHot(i)}
                onMouseLeave={() => setHot(-1)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(-1)}
              >
                <span>
                  FIELD {f.code} · COL {FIELDS[i][0] + 1}–{FIELDS[i][1]}
                </span>
                <b dir="auto">{f.title}</b>
              </Go>
            ))}
          </nav>
        </div>
      </div>
      <nav className="fp-list" aria-label={d.quickTitle}>
        {fields.map((f) => (
          <Go key={f.code} href={f.href}>
            {f.title}
          </Go>
        ))}
      </nav>

      <div className="fp-foot">
        <span>
          © {d.year} Shift Up · {d.w.place}
        </span>
        <div className="fp-soc">
          {d.socials.map((s) => (
            <Go key={s.label} href={s.href} label={s.label}>
              <s.Icon size={15} aria-hidden="true" />
            </Go>
          ))}
        </div>
        <Go href={d.socials[1].href}>{HANDLE}</Go>
      </div>
    </footer>
  );
}
