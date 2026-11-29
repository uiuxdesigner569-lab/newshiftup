import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Download } from "lucide-react";
import { useI18n } from "@/i18n";
import { useCaseStudies } from "@/data/caseStudies";
import { useLocation } from "@/lib/router-compat";

/** How many covers ride the ribbon; the first six land in the grid. */

const STYLES = `
.wr-track{height:700vh}
.wr-track[data-static="true"]{height:100svh}
.wr-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:#050505;color:#fff}
.wr-hl{position:absolute;left:0;right:0;font-weight:900;font-size:clamp(52px,9.5vw,180px);line-height:1;letter-spacing:-.055em;white-space:nowrap;text-align:center;text-transform:uppercase;will-change:transform}
[dir="rtl"] .wr-hl{letter-spacing:0}
.wr-l1{top:calc(50% - .98em)}
.wr-l2{top:calc(50% + .03em);color:#FF6B35}
.wr-hl span{display:inline-block}
.wr-l1 span{margin-right:15vw}
.wr-l2 span{margin-left:15vw}
.wr-cap{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:15em;text-align:center;font-size:clamp(9px,.74vw,13px);font-weight:700;line-height:1.3;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.8)}
[dir="rtl"] .wr-cap{letter-spacing:0;font-size:clamp(11px,.9vw,15px)}
.wr-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.wr-glow{position:absolute;left:0;right:0;top:0;height:42%;background:linear-gradient(rgba(113,61,173,.34),rgba(113,61,173,0))}
.wr-cross{position:absolute;left:32px;right:32px;top:37.5%;height:1px;background:rgba(255,255,255,.14)}
.wr-cross i{position:absolute;left:50%;top:-.62em;margin-left:-.6em;font:400 13px ui-monospace,monospace;color:#FF6B35;background:#050505;padding:0 .3em;line-height:1.2}
.wr-rule{position:absolute;left:3.5vw;right:3.5vw;top:50%;height:1px;background:rgba(255,255,255,.14);transform-origin:left;transform:scaleX(0)}
[dir="rtl"] .wr-rule{transform-origin:right}
.wr-bot{position:absolute;left:32px;right:32px;bottom:26px;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:24px;font-size:12.5px;line-height:1.45;pointer-events:none}
.wr-bot p{color:rgba(255,255,255,.7);max-width:30em}
.wr-bot .wr-mid{font-size:11px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:rgba(255,255,255,.5)}
[dir="rtl"] .wr-bot .wr-mid{letter-spacing:0;font-size:13px}
.wr-bot .wr-r{justify-self:end;pointer-events:auto}
.wr-name{position:absolute;left:0;top:0;padding:6px 12px;background:linear-gradient(135deg,#F15533,#FCA125);color:#1B0C30;border-radius:99px;font-size:12px;font-weight:700;pointer-events:none;opacity:0;transition:opacity .16s;white-space:nowrap;z-index:5}
@media (max-width:760px){
  .wr-bot{left:18px;right:18px;bottom:18px;grid-template-columns:1fr auto}.wr-bot .wr-mid{display:none}
  .wr-bot p{max-width:17em;font-size:11px}.wr-cross{left:18px;right:18px}
}
`;

const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.086,.047,.141),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

/**
 * Case-studies hero: the two-line title slides apart while a ribbon of project
 * covers sweeps around the viewer in 3D, then six of them land in a grid that
 * links to their case studies. Everything is driven by one smoothed scroll value.
 */
export function WorkRibbonHero() {
  const { t } = useI18n();
  const c = t.caseStudiesPage;
  const studies = useCaseStudies();
  const [, navigate] = useLocation();

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  // Stable signature so the scene is rebuilt only when the project set changes.
  const work = studies.map((s) => ({ title: s.title, slug: s.slug, image: s.image }));
  const workKey = work.map((w) => `${w.slug}|${w.title}|${w.image}`).join(";");

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current;
    if (!track || !stage || !canvas || work.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.dataset.static = String(reduced);

    const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const mix = (a: number, b: number, k: number) => a + (b - a) * k;
    const ease = (k: number) => k * k * (3 - 2 * k);
    const out = (k: number) => 1 - (1 - k) ** 3;
    const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

    /* ---------- renderer ---------- */
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the title and the list below still stand on their own.
    }
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const FOV = 35;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    /* ---------- ribbon path ---------- */
    const SAMPLES = 1200;
    const pathP: THREE.Vector3[] = [], pathT: THREE.Vector3[] = [];
    const PH0 = -1.5, PH1 = Math.PI * 2 + 1.35;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const k = i / 160, ph = mix(PH0, PH1, k), cs = Math.cos(ph), u = 2 * k - 1;
      // A shallow arc close to the camera, then long runs far behind it.
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - k, 0, 0.14) + 0.8 * span(k, 0.84, 1);
      pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63, -depth));
    }
    const path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    path.arcLengthDivisions = 1500;
    const PATH_L = path.getLength();
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }
    const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(f)), k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    /* ---------- cards ---------- */
    const CARD_W = 2.1, CARD_H = 1.32, GAP = 0.03, STEP = CARD_W + GAP, NX = 28, NY = 3;
    type Slot = { x: number; y: number; w: number; h: number; vw: number; vh: number; c: number; r: number };
    const loader = new THREE.TextureLoader();
    const cards = work.map((w, i) => {
      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide,
        uniforms: {
          map: { value: null as THREE.Texture | null },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          radius: { value: 0.018 },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      const tex = w.image
        ? loader.load(w.image, (loaded) => {
            const img = loaded.image as HTMLImageElement;
            const va = img.width / img.height, ca = CARD_W / CARD_H;
            mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
            mat.uniforms.ready.value = 1;
          })
        : null;
      if (tex) {
        tex.colorSpace = THREE.NoColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        mat.uniforms.map.value = tex;
      }
      return { i, title: w.title, slug: w.slug, geo, mat, mesh, tex, rect: null as Slot | null };
    });

    /* ---------- layout ---------- */
    const GZ = 8;
    let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = 0.3153;
    const resize = () => {
      W = stage.clientWidth; H = stage.clientHeight; asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
      // Every project lands in the grid: pick the column count that gives the largest cards.
      const n = cards.length, ar = CARD_W / CARD_H, maxW = asp < 0.9 ? 0.9 : 0.8, maxH = 0.64;
      let best = 0;
      for (let c = 1; c <= n; c++) {
        const r = Math.ceil(n / c), cw = Math.min((maxW * asp) / c, (maxH / r) * ar);
        if (cw > best + 1e-6) { best = cw; cols = c; rows = r; }
      }
    };
    const grid = (i: number): Slot => {
      const vh = 2 * GZ * tanH, vw = vh * asp, ar = CARD_W / CARD_H, n = cards.length;
      const gap = vw * (asp < 0.9 ? 0.016 : 0.01), vgap = gap * 1.6;
      const cw = Math.min((vw * (asp < 0.9 ? 0.9 : 0.8) - gap * (cols - 1)) / cols, ((vh * 0.64 - vgap * (rows - 1)) / rows) * ar);
      const ch = cw / ar, gw = cw * cols + gap * (cols - 1), gh = ch * rows + vgap * (rows - 1);
      const col = i % cols, row = Math.floor(i / cols);
      // A short last row sits centred.
      const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols, shift = ((cols - inRow) * (cw + gap)) / 2;
      return { x: -gw / 2 + cw / 2 + col * (cw + gap) + shift, y: gh / 2 - ch / 2 - row * (ch + gap * 1.6), w: cw, h: ch, vw, vh, c: col, r: row };
    };

    /* ---------- scroll ---------- */
    let target = reduced ? 1 : 0, p = target;
    const readScroll = () => {
      if (reduced) return;
      const top = track.getBoundingClientRect().top + window.scrollY;
      target = clamp((window.scrollY - top) / (track.offsetHeight - window.innerHeight));
    };

    /* ---------- pose ---------- */
    const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
    const poseRibbon = (card: (typeof cards)[number], head: number) => {
      const pos = card.geo.attributes.position, centre = head - card.i * STEP;
      for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix, lu = ix / NX - 0.5, lv = 0.5 - iy / NY;
        at(centre + lu * CARD_W, op, ot);
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
        vp.copy(op).addScaledVector(up, lv * CARD_H);
        pos.setXYZ(k, vp.x, vp.y, vp.z);
      }
      pos.needsUpdate = true;
    };
    const poseGrid = (card: (typeof cards)[number], q: number) => {
      const g = grid(card.i), pos = card.geo.attributes.position;
      const dx = (g.c - (cols - 1) / 2) * 1.2, dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.62 * (1 - q), oy = dy * g.vh * (Math.abs(g.c - (cols - 1) / 2) < 1 ? 0.95 : 0.34) * (1 - q), tilt = (1 - q) * 0.22 * (g.c - (cols - 1) / 2 || 0.5) * dy;
      const cs = Math.cos(tilt), sn = Math.sin(tilt);
      for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix, x = (ix / NX - 0.5) * g.w, y = (0.5 - iy / NY) * g.h;
        pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI));
      }
      pos.needsUpdate = true;
      card.rect = g;
    };

    const RIB_A = 0.14, RIB_B = 0.63;
    const l1 = l1Ref.current, l2 = l2Ref.current, cap = capRef.current;
    const render = () => {
      const rise = 1 - out(span(p, 0, 0.12));
      const run = mix(-50, 76, span(p, 0, 0.58));
      if (l1) l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
      if (l2) l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
      if (cap) {
        cap.style.opacity = String(1 - span(p, 0.52, 0.57));
        cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
      }
      const intro = String(1 - span(p, 0, 0.05));
      if (glowRef.current) glowRef.current.style.opacity = intro;
      if (crossRef.current) crossRef.current.style.opacity = intro;
      if (ruleRef.current) ruleRef.current.style.transform = `scaleX(${ease(span(p, 0.72, 0.86))})`;

      const pr = span(p, RIB_A, RIB_B), head = mix(0, PATH_L + cards.length * STEP, pr);
      const slots = cards.length;
      for (const card of cards) {
        const s = head - card.i * STEP, end = PATH_L - CARD_W;
        if (s < end) {
          card.mesh.visible = s > CARD_W; card.rect = null;
          if (card.mesh.visible) poseRibbon(card, head);
        } else if (card.i < slots) {
          // Each card flies to its slot the moment it leaves the rail.
          const st = mix(RIB_A, RIB_B, (end + card.i * STEP) / (PATH_L + cards.length * STEP)), q = out(span(p, st, st + 0.13));
          card.mesh.visible = q > 0.001;
          if (card.mesh.visible) poseGrid(card, q);
        } else { card.mesh.visible = false; card.rect = null; }
      }
      renderer.render(scene, camera);
    };

    /* ---------- hover + click ---------- */
    const nameEl = nameRef.current;
    const hitAt = (e: PointerEvent | MouseEvent) => {
      if (p <= 0.86) return null;
      const box = stage.getBoundingClientRect();
      const nx = (e.clientX - box.left) / W - 0.5, ny = 0.5 - (e.clientY - box.top) / H;
      let hit: (typeof cards)[number] | null = null;
      for (const card of cards) {
        const g = card.rect; if (!g) continue;
        const x = nx * g.vw, y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) hit = card;
      }
      return hit;
    };
    const onMove = (e: PointerEvent) => {
      const hit = hitAt(e);
      stage.style.cursor = hit ? "pointer" : "";
      if (!nameEl) return;
      nameEl.style.opacity = hit ? "1" : "0";
      if (hit) {
        const box = stage.getBoundingClientRect();
        nameEl.textContent = hit.title;
        nameEl.style.transform = `translate(${e.clientX - box.left + 14}px,${e.clientY - box.top + 16}px)`;
      }
    };
    const onClick = (e: MouseEvent) => {
      const hit = hitAt(e);
      if (hit) navigateRef.current(`/case-studies/${hit.slug}`);
    };

    /* ---------- loop ---------- */
    let raf = 0;
    const loop = () => {
      p += (target - p) * 0.09;
      if (Math.abs(target - p) < 0.00005) p = target;
      render();
      raf = requestAnimationFrame(loop);
    };

    resize();
    readScroll();
    p = target;
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", readScroll, { passive: true });
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("click", onClick);
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", readScroll);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("click", onClick);
      stage.style.cursor = "";
      for (const card of cards) { card.geo.dispose(); card.mat.dispose(); card.tex?.dispose(); }
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workKey]);

  return (
    <div ref={trackRef} className="wr-track" data-testid="section-work-ribbon">
      <style>{STYLES}</style>
      <section ref={stageRef} className="wr-stage">
        <h1 aria-label={`${c.heroTitleA} ${c.heroTitleB}`}>
          <div ref={l1Ref} className="wr-hl wr-l1" aria-hidden="true"><span>{c.heroTitleA}</span></div>
          <div ref={l2Ref} className="wr-hl wr-l2" aria-hidden="true"><span>{c.heroTitleB}</span></div>
        </h1>
        <div ref={capRef} className="wr-cap">{c.heroEyebrow}</div>
        <div ref={glowRef} className="wr-glow" aria-hidden="true" />
        <div ref={crossRef} className="wr-cross" aria-hidden="true"><i>+</i></div>
        <div ref={ruleRef} className="wr-rule" aria-hidden="true" />
        <canvas ref={canvasRef} className="wr-gl" aria-hidden="true" />
        <footer className="wr-bot">
          <p>{c.heroP1}</p>
          <div className="wr-mid">{c.selectedEyebrow}</div>
          <a
            href="/portfolio/shift-up-full-portfolio.pdf"
            download
            aria-label={c.heroCtaAria}
            className="wr-r cta-button px-5 text-xs font-bold"
          >
            {c.heroCta}
            <Download className="h-4 w-4" aria-hidden="true" />
          </a>
        </footer>
        <div ref={nameRef} className="wr-name" />

        {/* Same six projects as real links for keyboards and screen readers. */}
        <nav className="sr-only" aria-label={c.selectedEyebrow}>
          {work.map((w) => (
            <a key={w.slug} href={`/case-studies/${w.slug}`}>{w.title}</a>
          ))}
        </nav>
      </section>
    </div>
  );
}
