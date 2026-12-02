import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useI18n } from "@/i18n";
import { useCaseStudies } from "@/data/caseStudies";
import { ORANGE, Rise } from "@/sections/home-new/shared";

/**
 * How the Case Studies page opens, carried over from the previous site and redrawn in this one's type and
 * colours: the stage holds still while you scroll, the two lines of the title slide apart, and a ribbon of
 * every project cover sweeps round the viewer in 3D and out of the frame. The shelf of cards follows it.
 * Everything is driven by one smoothed scroll value. Without WebGL, or with reduced motion, only the title
 * stands, at its resting place.
 */

const STYLES = `
.wk-track{position:relative;z-index:10;height:360vh;height:360svh}
.wk-track[data-static="true"]{height:auto}
.wk-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
.wk-track[data-static="true"] .wk-stage{position:relative;height:min(76svh,720px)}
.wk-track[data-static="true"] .wk-gl{display:none}
/* The shelf that follows starts while the last covers are still leaving the stage. */
.wk-track+[data-shelf]{margin-top:-55vh;margin-top:-55svh}
.wk-track[data-static="true"]+[data-shelf]{margin-top:0}
.wk-hl{position:absolute;left:0;right:0;font-weight:500;font-size:clamp(48px,8.6vw,168px);line-height:1;white-space:nowrap;text-align:center;text-transform:uppercase;will-change:transform}
.wk-l1{top:calc(50% - 1.1em)}
.wk-l2{top:calc(50% + .12em)}
[dir="rtl"] .wk-hl{line-height:1.3}
[dir="rtl"] .wk-l1{top:calc(50% - 1.42em)}
[dir="rtl"] .wk-l2{top:calc(50% + .02em)}
.wk-hl>span{display:inline-block}
.wk-l1>span{margin-right:15vw}
.wk-l2>span{margin-left:15vw}
/* A small caption tucked between the two lines, starting where the indented line starts (set in JS). */
.wk-cap{position:absolute;left:50%;top:50%;transform:translate(0,-50%);width:26em;text-align:left;font-size:clamp(10px,.8vw,14px);font-weight:500;line-height:1.35;letter-spacing:.04em;text-transform:uppercase}
[dir="rtl"] .wk-cap{letter-spacing:0;text-align:right;font-size:clamp(12px,.95vw,16px)}
.wk-gl{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.wk-glow{position:absolute;left:0;right:0;top:0;height:42%;background:linear-gradient(rgba(113,61,173,.14),rgba(113,61,173,0));pointer-events:none}
.nc[data-theme="dark"] .wk-glow{background:linear-gradient(rgba(113,61,173,.36),rgba(113,61,173,0))}
.wk-bot{position:absolute;left:0;right:0;bottom:26px;padding:0 48px;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;pointer-events:none}
.wk-bot p{max-width:30em;font-size:13px;line-height:1.5}
@media (max-width:760px){
  .wk-bot{padding:0 20px;bottom:20px}.wk-bot p{max-width:19em;font-size:12px}
  .wk-cap{width:20em;top:calc(50% + 7.2em)}
}
`;

const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;uniform vec3 blank;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=max(fwidth(d),1e-4),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(blank,texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  gl_FragColor=vec4(c,a);
}`;

const WORDS = { en: { scroll: "Scroll" }, ar: { scroll: "مرّر للأسفل" } };

export function WorkRibbon() {
  const { t, lang } = useI18n();
  const c = t.caseStudiesPage;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const studies = useCaseStudies();

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLElement>(null);

  // A stable signature, so the scene is rebuilt only when the set of projects changes.
  const work = studies.map((s) => ({ slug: s.slug, image: s.image, color: s.brandColor }));
  const workKey = work.map((item) => `${item.slug}|${item.image}`).join(";");

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current;
    if (!track || !stage || !canvas || work.length === 0) return;
    const l1 = l1Ref.current, l2 = l2Ref.current, cap = capRef.current, bot = botRef.current, glow = glowRef.current;
    const still = () => { track.dataset.static = "true"; [l1, l2, cap, bot, glow].forEach((el) => { if (el) { el.style.transform = ""; el.style.opacity = ""; } }); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { still(); return; }

    const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const mix = (a: number, b: number, k: number) => a + (b - a) * k;
    const out = (k: number) => 1 - (1 - k) ** 3;
    const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

    /* ---------- renderer ---------- */
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      still(); // No WebGL: the title stands on its own and the shelf follows.
      return;
    }
    track.dataset.static = "false";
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
    const BASE_W = 2.1, BASE_H = 1.32, NX = 28, NY = 3;
    // Cards grow on a phone (see resize), where the frame is tall and the ribbon would otherwise read as a thin strip.
    let CARD_W = BASE_W, CARD_H = BASE_H, STEP = CARD_W + 0.03;
    const loader = new THREE.TextureLoader();
    const cards = work.map((item, i) => {
      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide,
        uniforms: {
          map: { value: null as THREE.Texture | null },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: BASE_W / BASE_H },
          ready: { value: 0 },
          radius: { value: 0.07 },
          // Until its picture arrives a card shows the client's own colour.
          blank: { value: new THREE.Color(item.color || "#16092a") },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      const tex = item.image
        ? loader.load(item.image, (loaded) => {
            const img = loaded.image as HTMLImageElement;
            const va = img.width / img.height, ca = BASE_W / BASE_H;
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
      return { i, geo, mat, mesh, tex };
    });

    /* ---------- layout ---------- */
    const PHONE_CARD = 1.7, PHONE_ZOOM = 1.3;
    let W = 1, H = 1, asp = 1;
    // The caption starts where the indented second line starts (LTR), or ends where the first line ends
    // (RTL). offsetLeft ignores the transforms the scroll puts on the lines.
    const placeCaption = () => {
      const s1 = l1?.firstElementChild as HTMLElement | null, s2 = l2?.firstElementChild as HTMLElement | null;
      if (!cap || !s1 || !s2) return;
      const rtl = getComputedStyle(stage).direction === "rtl";
      const x = rtl ? s1.offsetLeft + s1.offsetWidth - cap.offsetWidth : s2.offsetLeft + s2.offsetWidth * 0.04;
      cap.style.left = `${Math.max(16, Math.min(W - cap.offsetWidth - 16, x))}px`;
    };
    const resize = () => {
      W = stage.clientWidth; H = stage.clientHeight; asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      // On a phone the cards are larger and the camera looks a little closer, so the covers can be read as they pass.
      const big = asp < 0.9 ? PHONE_CARD : 1, zoom = asp < 0.9 ? PHONE_ZOOM : 1;
      CARD_W = BASE_W * big; CARD_H = BASE_H * big; STEP = CARD_W + 0.03 * big;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp / zoom) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      placeCaption();
    };
    document.fonts?.ready.then(() => placeCaption());

    /* ---------- scroll ---------- */
    // The ribbon has left the frame by END, so no scroll is spent on an empty stage.
    const END = 0.66;
    let target = 0, p = 0;
    const readScroll = () => {
      const top = track.getBoundingClientRect().top + window.scrollY;
      target = clamp((window.scrollY - top) / Math.max(1, track.offsetHeight - stage.offsetHeight)) * END;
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

    const RIB_A = 0.14, RIB_B = 0.63;
    const render = () => {
      const rise = 1 - out(span(p, 0, 0.12));
      // Phones start with the title readable and close to its resting place, so the first screen is not half empty.
      const narrow = asp < 0.9;
      const drop = rise * (narrow ? 12 : 34);
      const run = mix(narrow ? -12 : -50, narrow ? 124 : 104, span(p, 0, 0.6));
      if (l1) l1.style.transform = `translate3d(${run}vw,${drop}vh,0)`;
      if (l2) l2.style.transform = `translate3d(${-run}vw,${drop}vh,0)`;
      if (cap) {
        cap.style.opacity = String(1 - span(p, 0.4, 0.46));
        cap.style.transform = `translate(0,calc(-50% + ${drop}vh))`;
      }
      if (bot) bot.style.opacity = String(1 - span(p, 0.5, 0.58));
      if (glow) glow.style.opacity = String(1 - span(p, 0.5, 0.62));

      const head = mix(0, PATH_L + cards.length * STEP, span(p, RIB_A, RIB_B));
      for (const card of cards) {
        const s = head - card.i * STEP;
        card.mesh.visible = s > CARD_W && s < PATH_L - CARD_W;
        if (card.mesh.visible) poseRibbon(card, head);
      }
      renderer.render(scene, camera);
    };

    /* ---------- loop ---------- */
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      p += (target - p) * 0.09;
      if (Math.abs(target - p) < 0.00005) p = target;
      // Nothing is drawn while the stage is off screen.
      const box = stage.getBoundingClientRect();
      if (box.bottom > -40 && box.top < window.innerHeight + 40) render();
    };

    const onResize = () => { resize(); readScroll(); };
    resize();
    readScroll();
    p = target;
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", readScroll, { passive: true });
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", readScroll);
      for (const card of cards) { card.geo.dispose(); card.mat.dispose(); card.tex?.dispose(); }
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workKey, lang]);

  return (
    <div ref={trackRef} className="wk-track" data-ribbon="">
      <style>{STYLES}</style>
      <section ref={stageRef} className="wk-stage">
        <div ref={glowRef} className="wk-glow" aria-hidden="true" />
        <h1 aria-label={`${c.heroTitleA} ${c.heroTitleB}`}>
          <div ref={l1Ref} className="wk-hl wk-l1 nc-tight" aria-hidden="true"><span><Rise text={c.heroTitleA} /></span></div>
          <div ref={l2Ref} className="wk-hl wk-l2 nc-tight" aria-hidden="true"><span><Rise text={c.heroTitleB} color={ORANGE} /></span></div>
        </h1>
        <div ref={capRef} className="wk-cap"><span data-in="" className="block text-black/75">{c.heroCaption}</span></div>
        <canvas ref={canvasRef} className="wk-gl" aria-hidden="true" />
        <footer ref={botRef} className="wk-bot">
          <p data-in="" className="text-black/65">{c.heroP1}</p>
          <span data-in="" className="nc-mono flex shrink-0 items-center gap-2 whitespace-nowrap pe-14 text-[10px] font-medium uppercase text-black/55 md:pe-16 md:text-[11px]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />
            {w.scroll}
          </span>
        </footer>
      </section>
    </div>
  );
}
