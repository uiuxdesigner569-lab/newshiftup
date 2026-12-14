import { useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, Copy, GitBranch, GitMerge } from "lucide-react";
import { INK, ORANGE, PAPER, PURPLE, YELLOW } from "@/sections/home-new/shared";
import { Go, HANDLE, hashHex, useCairoTime, useCopyEmail, useFooterData, useInView } from "./data";

/**
 * Idea 4 — "Merge your idea". The footer is the site's own git history, drawn the way `git log --graph` draws it.
 * Main carries the pages (about, services, case studies, contact), a short branch brings in the socials, and an
 * orange branch called `your-idea` forks off and is merged at the top: that merge commit is the call to action.
 * The graph draws itself from the first commit upwards when the footer arrives.
 */

const LANES = [PURPLE, ORANGE, YELLOW];

type Commit = {
  lane: number;
  parents: [number, number][];
  msg: ReactNode;
  meta?: ReactNode;
  head?: boolean;
  tag?: string;
};

const CSS = `
.fg{position:relative;overflow:hidden;container-type:inline-size;background:${PAPER};color:${INK};font-family:var(--nc-sans);padding:clamp(36px,6cqw,84px) clamp(16px,5cqw,64px) 0;isolation:isolate}
.fg::before{content:"";position:absolute;inset:0;z-index:-1;background-image:radial-gradient(rgba(10,10,10,.12) 1px,transparent 1.2px);background-size:22px 22px;mask-image:linear-gradient(180deg,#000,transparent 85%)}
.fg-grid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(28px,5cqw,72px);max-width:1180px;margin:0 auto;align-items:start}
.fg-title{font-size:clamp(36px,5.6cqw,78px);font-weight:500;line-height:.96;letter-spacing:-.045em}
.fg-title span{display:block}.fg-title span+span{color:${PURPLE}}
.fg-sub{max-width:30em;margin-top:18px;font-size:clamp(15px,1.35cqw,17px);line-height:1.55;color:rgba(10,10,10,.65)}
.fg-cta{display:inline-flex;align-items:center;gap:10px;height:52px;margin-top:26px;padding:0 22px;border-radius:99px;background:${INK};color:#fff;font-weight:500;transition:transform .25s cubic-bezier(.2,1.4,.4,1),background-color .2s}
.fg-cta:hover{transform:translateY(-2px);background:${PURPLE}}
.fg-mail{display:flex;align-items:center;gap:8px;margin-top:14px;font-family:var(--nc-mono);font-size:13px;color:rgba(10,10,10,.7)}
.fg-mail button{display:inline-flex;align-items:center;gap:6px;text-decoration:underline;text-underline-offset:3px}
.fg-repo{border-radius:20px;background:#fff;box-shadow:0 1px 0 rgba(10,10,10,.06),0 30px 60px -30px rgba(40,10,80,.35),0 0 0 1px rgba(10,10,10,.07);overflow:hidden}
.fg-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:14px 18px;border-bottom:1px solid rgba(10,10,10,.08);font-family:var(--nc-mono);font-size:12px;color:rgba(10,10,10,.65)}
.fg-bar b{font-weight:600;color:${INK}}
.fg-pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:99px;background:color-mix(in srgb,${PURPLE} 10%,#fff);color:${PURPLE};font-weight:500}
.fg-log{--rh:clamp(64px,7cqw,78px);--gw:96px;position:relative;padding:6px 0}
.fg-svg{position:absolute;left:0;top:6px;width:var(--gw);overflow:visible}
.fg-edge{fill:none;stroke-width:3;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .55s cubic-bezier(.4,0,.2,1);transition-delay:var(--d)}
.fg[data-seen=true] .fg-edge{stroke-dashoffset:0}
.fg-node{transform-box:fill-box;transform-origin:50% 50%;transform:scale(0);transition:transform .45s cubic-bezier(.3,1.7,.5,1);transition-delay:var(--d)}
.fg[data-seen=true] .fg-node{transform:none}
.fg-row{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:4px 14px;height:var(--rh);padding-inline:calc(var(--gw) + 4px) 18px;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s cubic-bezier(.2,1,.3,1),background-color .2s;transition-delay:var(--d)}
.fg[data-seen=true] .fg-row{opacity:1;transform:none}
.fg-row:hover{background:color-mix(in srgb,${PURPLE} 5%,transparent)}
.fg-hash{font-family:var(--nc-mono);font-size:12px;color:${PURPLE}}
.fg-msg{min-width:0;font-size:clamp(14px,1.35cqw,16px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fg-msg i{font-style:normal;font-family:var(--nc-mono);font-size:.86em;color:rgba(10,10,10,.5)}
.fg-msg a{text-decoration:underline;text-decoration-color:color-mix(in srgb,${PURPLE} 40%,transparent);text-underline-offset:4px;transition:color .2s}
.fg-msg a:hover{color:${PURPLE}}
.fg-meta{display:flex;align-items:center;gap:8px;font-family:var(--nc-mono);font-size:11px;color:rgba(10,10,10,.5)}
.fg-tag{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-family:var(--nc-mono);font-size:11px;font-weight:500}
.fg-head{height:calc(var(--rh) * 1.25)}
.fg-head .fg-msg{font-size:clamp(15px,1.5cqw,18px);font-weight:500}
.fg-merge{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:99px;background:${ORANGE};color:#fff;font-size:14px;font-weight:500;white-space:nowrap;transition:transform .25s cubic-bezier(.2,1.4,.4,1)}
.fg-merge:hover{transform:translateY(-2px)}
.fg-soc{display:flex;gap:10px}
.fg-soc a{color:rgba(10,10,10,.6);transition:color .2s}.fg-soc a:hover{color:${PURPLE}}
.fg-word{display:flex;align-items:flex-end;justify-content:center;gap:.15em;margin-top:clamp(30px,5cqw,70px);font-weight:600;font-size:clamp(64px,18cqw,250px);line-height:.78;letter-spacing:-.06em;color:${PURPLE};white-space:nowrap;user-select:none}
.fg-word small{margin-bottom:.32em;font-family:var(--nc-mono);font-size:max(12px,.075em);letter-spacing:0;font-weight:500;padding:.3em .7em;border-radius:99px;background:${ORANGE};color:#fff}
.fg-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;padding:16px 0 20px;border-top:1px solid rgba(10,10,10,.12);font-family:var(--nc-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(10,10,10,.6)}
@container (max-width:900px){.fg-grid{grid-template-columns:1fr}}
@container (max-width:560px){.fg-row{grid-template-columns:minmax(0,1fr);padding-inline-end:12px;gap:2px}.fg-hash{display:none}.fg-meta{display:none}.fg-head .fg-meta{display:flex}}
@media (prefers-reduced-motion:reduce){.fg *{transition-duration:.01s!important;transition-delay:0s!important}}
`;

export function FooterGitGraph() {
  const d = useFooterData();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, 0.15);
  const time = useCairoTime();
  const { copied, copy } = useCopyEmail(d.email);
  const [about, services, work, contact] = d.links;

  const link = (href: string, text: ReactNode) => <Go href={href}>{text}</Go>;
  // Newest first, like `git log`. parents: [row, lane].
  const commits: Commit[] = [
    {
      lane: 0,
      parents: [
        [2, 0],
        [1, 1],
      ],
      head: true,
      msg: (
        <>
          Merge <b style={{ color: ORANGE }}>your-idea</b>
        </>
      ),
      meta: (
        <Go href={d.contact} className="fg-merge">
          <GitMerge size={16} aria-hidden="true" />
          {d.w.merge}
        </Go>
      ),
    },
    {
      lane: 1,
      parents: [[3, 1]],
      msg: (
        <>
          <i>feat:</i> {d.w.start}
        </>
      ),
      meta: <span>you + Shift Up</span>,
    },
    {
      lane: 0,
      parents: [[4, 0]],
      msg: (
        <>
          <i>docs:</i> {link(work.href, work.label)}
        </>
      ),
      meta: <span>{work.href}</span>,
    },
    {
      lane: 1,
      parents: [[4, 0]],
      tag: "your-idea",
      msg: (
        <>
          <i>wip:</i> {d.w.idea}
        </>
      ),
      meta: (
        <span
          className="fg-tag"
          style={{ background: "color-mix(in srgb," + ORANGE + " 14%,#fff)", color: "#b23d14" }}
        >
          <GitBranch size={11} aria-hidden="true" style={{ marginInlineEnd: 4 }} />
          your-idea
        </span>
      ),
    },
    {
      lane: 0,
      parents: [
        [6, 0],
        [5, 2],
      ],
      msg: (
        <>
          <i>feat:</i> {link(contact.href, contact.label)} <i>+ socials</i>
        </>
      ),
      meta: <span dir="ltr">{d.email}</span>,
    },
    {
      lane: 2,
      parents: [[6, 0]],
      msg: (
        <>
          <i>chore:</i> socials
        </>
      ),
      meta: (
        <span className="fg-soc">
          {d.socials.map((s) => (
            <Go key={s.label} href={s.href} label={s.label}>
              <s.Icon size={15} aria-hidden="true" />
            </Go>
          ))}
        </span>
      ),
    },
    {
      lane: 0,
      parents: [[7, 0]],
      msg: (
        <>
          <i>feat:</i> {link(services.href, services.label)}{" "}
          <i>· {d.services.slice(0, 3).join(" · ")}</i>
        </>
      ),
      meta: <span>{services.href}</span>,
    },
    {
      lane: 0,
      parents: [[8, 0]],
      msg: (
        <>
          <i>feat:</i> {link(about.href, about.label)}
        </>
      ),
      meta: <span>{about.href}</span>,
    },
    {
      lane: 0,
      parents: [],
      tag: "init",
      msg: (
        <>
          <i>init:</i> Shift Up · {d.w.place}
        </>
      ),
      meta: (
        <span>
          {d.w.cairo} {time}
        </span>
      ),
    },
  ];
  const n = commits.length;
  // Row heights in px for the drawing; the CSS rows use the same numbers through --rh.
  const RH = 72,
    HEAD = RH * 1.25,
    LANE_X = (l: number) => 26 + l * 24;
  const rowY = (r: number) => (r === 0 ? HEAD / 2 : HEAD + (r - 1) * RH + RH / 2);
  const total = HEAD + (n - 1) * RH;
  // Builds from the root up: the oldest commit appears first.
  const delay = (r: number) => `${(n - 1 - r) * 110}ms`;

  const edges = commits.flatMap((c, r) =>
    c.parents.map(([pr, pl], k) => {
      const x1 = LANE_X(c.lane),
        y1 = rowY(r),
        x2 = LANE_X(pl),
        y2 = rowY(pr);
      let path: string;
      if (x1 === x2) path = `M${x1} ${y1}V${y2}`;
      else if (c.lane > pl)
        path = `M${x1} ${y1}V${y2 - RH * 0.7}C${x1} ${y2 - RH * 0.25} ${x2} ${y2 - RH * 0.45} ${x2} ${y2}`;
      else
        path = `M${x1} ${y1}C${x1} ${y1 + RH * 0.45} ${x2} ${y1 + RH * 0.25} ${x2} ${y1 + RH * 0.7}V${y2}`;
      const color = LANES[Math.max(c.lane, pl)];
      return (
        <path
          key={r + "-" + k}
          d={path}
          className="fg-edge"
          pathLength={1}
          stroke={color}
          style={{ "--d": delay(r) } as CSSProperties}
        />
      );
    }),
  );

  return (
    <footer ref={root} className="fg" data-seen={seen}>
      <style>{CSS}</style>
      <div className="fg-grid">
        <div>
          <h2 className="fg-title">
            <span>{d.w.gitTitle[0]}</span>
            <span>{d.w.gitTitle[1]}</span>
          </h2>
          <p className="fg-sub">{d.w.gitSub}</p>
          <Go href={d.contact} className="fg-cta">
            {d.cta}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Go>
          <div className="fg-mail" dir="ltr">
            <button type="button" onClick={copy} aria-live="polite">
              {copied ? d.w.copied : d.email}
              <Copy size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="fg-repo" dir="ltr">
          <div className="fg-bar">
            <b>shift-up / website</b>
            <span className="fg-pill">
              <GitBranch size={13} aria-hidden="true" />
              main
            </span>
            <span>
              {n} {d.w.commits}
            </span>
            <span style={{ marginInlineStart: "auto" }}>
              {d.w.cairo} {time}
            </span>
          </div>
          <div className="fg-log" style={{ "--rh": `${RH}px` } as CSSProperties}>
            <svg className="fg-svg" height={total} viewBox={`0 0 96 ${total}`} aria-hidden="true">
              {edges}
              {commits.map((c, r) => (
                <g key={"n" + r} className="fg-node" style={{ "--d": delay(r) } as CSSProperties}>
                  <circle
                    cx={LANE_X(c.lane)}
                    cy={rowY(r)}
                    r={c.head ? 10 : 7}
                    fill={c.head ? LANES[c.lane] : "#fff"}
                    stroke={LANES[c.lane]}
                    strokeWidth="3"
                  />
                  {c.head ? <circle cx={LANE_X(c.lane)} cy={rowY(r)} r="3.5" fill="#fff" /> : null}
                </g>
              ))}
            </svg>
            {commits.map((c, r) => (
              <div
                key={"r" + r}
                className={"fg-row" + (c.head ? " fg-head" : "")}
                style={{ "--d": delay(r) } as CSSProperties}
              >
                <span className="fg-hash">{hashHex(String(r) + d.email)}</span>
                <span className="fg-msg" dir="auto">
                  {c.head ? (
                    <span
                      className="fg-tag"
                      style={{ background: INK, color: "#fff", marginInlineEnd: 8 }}
                    >
                      HEAD → main
                    </span>
                  ) : null}
                  {c.msg}
                </span>
                <span className="fg-meta">{c.meta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fg-word" aria-hidden="true" dir="ltr">
        shift up.<small>main</small>
      </div>
      <div className="fg-foot">
        <span>© {d.year} Shift Up</span>
        <span>{d.tagline}</span>
        <Go href={d.socials[1].href}>{HANDLE}</Go>
      </div>
    </footer>
  );
}
