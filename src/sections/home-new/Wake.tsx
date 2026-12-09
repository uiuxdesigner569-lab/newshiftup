import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * The page's living background. Soft clouds drift on their own, and the mouse stirs them like a hand through
 * water: a small fluid simulation carries the cursor's motion on, the clouds are dragged along with it, and
 * the path the cursor took stays lit for a couple of seconds before the light thins out.
 *
 * Two passes on a low resolution canvas (it is all soft shapes, so a third of the screen is plenty):
 *   1. a velocity field and a "light" field, pushed by the cursor and carried along by the velocity;
 *   2. the picture: clouds from a few wandering centres, nudged by the velocity and cleared by the light.
 * Needs WebGL2 with float render targets; `onFail` tells the caller to fall back to plain blobs.
 */

type RGB = [number, number, number];
export type WakeLook = { cloud: RGB; cloudAlpha: number; glow: RGB; glowAlpha: number };

const VERT = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const head = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;`;

// Adds a soft round push (velocity) or a soft round patch of light where the cursor is. Pushes add up;
// light does not (uTop), so a cursor that lingers never grows the lit patch beyond its own size.
const SPLAT = `${head}
uniform sampler2D uT; uniform vec2 uP; uniform vec3 uC; uniform float uR, uAsp, uTop;
void main(){
  vec2 d = uv - uP; d.x *= uAsp;
  vec3 was = texture(uT, uv).xyz, add = uC * exp(-dot(d, d) / uR);
  o = vec4(mix(was + add, max(was, add), uTop), 1.);
}`;

// Carries a field along the velocity field, and lets it fade.
const ADVECT = `${head}
uniform sampler2D uV, uS; uniform vec2 uTexel; uniform float uDt, uFade;
void main(){ vec2 from = uv - uDt * texture(uV, uv).xy * uTexel; o = vec4(texture(uS, from).xyz * uFade, 1.); }`;

const DIVERGENCE = `${head}
uniform sampler2D uV; uniform vec2 uTexel;
void main(){
  float l = texture(uV, uv - vec2(uTexel.x, 0.)).x, r = texture(uV, uv + vec2(uTexel.x, 0.)).x;
  float b = texture(uV, uv - vec2(0., uTexel.y)).y, t = texture(uV, uv + vec2(0., uTexel.y)).y;
  o = vec4(.5 * (r - l + t - b), 0., 0., 1.);
}`;

const PRESSURE = `${head}
uniform sampler2D uP, uD; uniform vec2 uTexel;
void main(){
  float l = texture(uP, uv - vec2(uTexel.x, 0.)).x, r = texture(uP, uv + vec2(uTexel.x, 0.)).x;
  float b = texture(uP, uv - vec2(0., uTexel.y)).x, t = texture(uP, uv + vec2(0., uTexel.y)).x;
  o = vec4((l + r + b + t - texture(uD, uv).x) * .25, 0., 0., 1.);
}`;

const PROJECT = `${head}
uniform sampler2D uP, uV; uniform vec2 uTexel;
void main(){
  float l = texture(uP, uv - vec2(uTexel.x, 0.)).x, r = texture(uP, uv + vec2(uTexel.x, 0.)).x;
  float b = texture(uP, uv - vec2(0., uTexel.y)).x, t = texture(uP, uv + vec2(0., uTexel.y)).x;
  o = vec4(texture(uV, uv).xy - .5 * vec2(r - l, t - b), 0., 1.);
}`;

const PAINT = `${head}
uniform sampler2D uV, uL; uniform vec2 uRes, uSim; uniform float uTime, uCloudA, uGlowA; uniform vec3 uCloud, uGlow;
mat2 turn(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// Six centres wander on slow loops of their own. Every other one carries cloud; whichever is nearest wins.
float clouds(vec2 p, float t){
  float sum = 0., all = 0.;
  for (int i = 0; i < 6; i++){
    float k = float(i);
    vec2 c = vec2(sin(t * (.071 + .013 * k) + k * 2.4), cos(t * (.057 + .011 * k) + k * 1.7)) * vec2(1.25, .8);
    float w = 1. / pow(length(p - c) + .06, 3.);
    sum += w * mod(k, 2.); all += w;
  }
  return sum / all;
}
void main(){
  vec2 p = (uv - .5) * uRes / min(uRes.x, uRes.y) * 2.;
  // The wake: a few taps of the velocity, so its edges stay soft, turned into a push on the picture.
  vec2 e = 1.6 / uSim;
  vec2 v = (texture(uV, uv).xy * 2. + texture(uV, uv + vec2(e.x, 0.)).xy + texture(uV, uv - vec2(e.x, 0.)).xy + texture(uV, uv + vec2(0., e.y)).xy + texture(uV, uv - vec2(0., e.y)).xy) / 6.;
  vec2 drift = v / uSim * .42;
  float m = length(drift);
  if (m > .22) drift *= .22 / m;
  p -= drift * 2.;
  // Fold the space a little, more towards the middle, and let it turn slowly.
  float t = uTime, mid = smoothstep(1.9, 0., length(p));
  vec2 q = p;
  for (float i = 1.; i < 4.; i++){
    q.x += .34 / i * mid * sin(t * .11 + i * 1.6 * q.y + i);
    q.y += .34 / i * mid * cos(t * .09 + i * 1.3 * q.x + i * 2.);
  }
  q = turn(.6 * mid * sin(t * .05)) * q;
  float cloud = smoothstep(.12, .9, clouds(q, t));
  // Light: where the cursor has just been. It clears the cloud under it and lays the glow colour over the page.
  float l = (texture(uL, uv).x * 2. + texture(uL, uv + vec2(e.x, 0.)).x + texture(uL, uv - vec2(e.x, 0.)).x + texture(uL, uv + vec2(0., e.y)).x + texture(uL, uv - vec2(0., e.y)).x) / 6.;
  float lit = smoothstep(0., .8, l);
  float c = cloud * uCloudA * (1. - lit * .8);
  float g = lit * uGlowA;
  o = vec4(uCloud * c * (1. - g) + uGlow * g, c * (1. - g) + g);
}`;

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer };
type Pair = { read: Target; write: Target; swap: () => void };

export function Wake({ look, onFail }: { look: WakeLook; onFail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(look);
  live.current = look;
  const fail = useRef(onFail);
  fail.current = onFail;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) { fail.current(); return; }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vert = compile(gl.VERTEX_SHADER, VERT);
    const program = (frag: string) => {
      const p = gl.createProgram()!;
      gl.attachShader(p, vert);
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
      gl.bindAttribLocation(p, 0, "a");
      gl.linkProgram(p);
      const at: Record<string, WebGLUniformLocation | null> = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i)!.name; at[name] = gl.getUniformLocation(p, name); }
      return { p, at, ok: gl.getProgramParameter(p, gl.LINK_STATUS) as boolean };
    };
    const splat = program(SPLAT), advect = program(ADVECT), divergence = program(DIVERGENCE), pressure = program(PRESSURE), project = program(PROJECT), paint = program(PAINT);
    if (![splat, advect, divergence, pressure, project, paint].every((x) => x.ok)) { fail.current(); return; }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // The simulation grid: 112 cells on the short side is enough for shapes this soft.
    const aspect0 = Math.max(0.4, Math.min(2.6, window.innerWidth / Math.max(1, window.innerHeight)));
    const SH = aspect0 >= 1 ? 112 : Math.round(112 / aspect0), SW = aspect0 >= 1 ? Math.round(112 * aspect0) : 112;
    const target = (): Target => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SW, SH, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fbo };
    };
    const pair = (): Pair => {
      const self: Pair = { read: target(), write: target(), swap: () => { const t = self.read; self.read = self.write; self.write = t; } };
      return self;
    };
    const velocity = pair(), light = pair(), press = pair(), div = target();
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { fail.current(); return; }

    const bind = (unit: number, tex: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; };
    const draw = (to: Target | null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
      gl.viewport(0, 0, to ? SW : el.width, to ? SH : el.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const size = () => {
      const w = Math.max(2, Math.round(el.clientWidth / 3)), h = Math.max(2, Math.round(el.clientHeight / 3));
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    // The cursor: every move queues a push in the direction it travelled.
    type Push = { x: number; y: number; dx: number; dy: number };
    const queue: Push[] = [];
    let last: { x: number; y: number; at: number } | null = null;
    let stirred = -1e9; // when the cursor last moved, in seconds
    let clock = 0;
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = (e.clientX - box.left) / box.width, y = 1 - (e.clientY - box.top) / box.height;
      const now = performance.now();
      if (last && now - last.at < 140 && queue.length < 24) queue.push({ x, y, dx: x - last.x, dy: y - last.y });
      last = { x, y, at: now };
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let seen = true;
    const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
    io.observe(el);

    const step = (dt: number) => {
      const asp = el.clientWidth / Math.max(1, el.clientHeight);
      gl.disable(gl.BLEND);
      // 1. The cursor's pushes.
      if (queue.length) {
        gl.useProgram(splat.p);
        gl.uniform1f(splat.at.uAsp, asp);
        for (const q of queue) {
          const speed = Math.min(1, Math.hypot(q.dx * asp, q.dy) * 26);
          gl.uniform2f(splat.at.uP, q.x, q.y);
          gl.uniform1i(splat.at.uT, bind(0, velocity.read.tex));
          gl.uniform3f(splat.at.uC, q.dx * SW * 28, q.dy * SH * 28, 0);
          gl.uniform1f(splat.at.uR, 0.0022);
          gl.uniform1f(splat.at.uTop, 0);
          draw(velocity.write); velocity.swap();
          gl.uniform1i(splat.at.uT, bind(0, light.read.tex));
          gl.uniform3f(splat.at.uC, 0.3 + speed * 0.5, 0, 0);
          gl.uniform1f(splat.at.uR, 0.0026);
          gl.uniform1f(splat.at.uTop, 1);
          draw(light.write); light.swap();
        }
        queue.length = 0;
        stirred = clock;
      }
      // Still water needs no solving: once the wake has died down, only the picture is drawn.
      if (clock - stirred > 9) return;
      // 2. Keep the flow from piling up: remove its divergence.
      gl.useProgram(divergence.p);
      gl.uniform2f(divergence.at.uTexel, 1 / SW, 1 / SH);
      gl.uniform1i(divergence.at.uV, bind(0, velocity.read.tex));
      draw(div);
      gl.useProgram(pressure.p);
      gl.uniform2f(pressure.at.uTexel, 1 / SW, 1 / SH);
      gl.uniform1i(pressure.at.uD, bind(1, div.tex));
      for (let i = 0; i < 14; i++) { gl.uniform1i(pressure.at.uP, bind(0, press.read.tex)); draw(press.write); press.swap(); }
      gl.useProgram(project.p);
      gl.uniform2f(project.at.uTexel, 1 / SW, 1 / SH);
      gl.uniform1i(project.at.uP, bind(0, press.read.tex));
      gl.uniform1i(project.at.uV, bind(1, velocity.read.tex));
      draw(velocity.write); velocity.swap();
      // 3. Carry the velocity and the light along the flow; both thin out with time.
      gl.useProgram(advect.p);
      gl.uniform2f(advect.at.uTexel, 1 / SW, 1 / SH);
      gl.uniform1f(advect.at.uDt, dt);
      gl.uniform1i(advect.at.uV, bind(0, velocity.read.tex));
      gl.uniform1i(advect.at.uS, bind(1, velocity.read.tex));
      gl.uniform1f(advect.at.uFade, Math.exp(-1.15 * dt));
      draw(velocity.write); velocity.swap();
      gl.uniform1i(advect.at.uV, bind(0, velocity.read.tex));
      gl.uniform1i(advect.at.uS, bind(1, light.read.tex));
      gl.uniform1f(advect.at.uFade, Math.exp(-1.0 * dt));
      draw(light.write); light.swap();
    };

    let odd = false, carry = 0;
    const frame = (_time: number, delta: number) => {
      if (!seen || document.hidden) return;
      const tick = Math.min(0.033, Math.max(0.001, delta / 1000));
      clock += tick;
      // Clouds drifting on their own move slowly enough that every other frame looks the same; only a stirred
      // wake is drawn at the full frame rate. Halves the GPU work while nobody moves the mouse.
      if (!queue.length && clock - stirred > 1.5 && (odd = !odd)) { carry += tick; return; }
      const dt = Math.min(0.05, tick + carry);
      carry = 0;
      step(dt);
      const now = live.current;
      gl.useProgram(paint.p);
      gl.uniform2f(paint.at.uRes, el.width, el.height);
      gl.uniform2f(paint.at.uSim, SW, SH);
      gl.uniform1f(paint.at.uTime, clock + 40);
      gl.uniform3f(paint.at.uCloud, now.cloud[0], now.cloud[1], now.cloud[2]);
      gl.uniform3f(paint.at.uGlow, now.glow[0], now.glow[1], now.glow[2]);
      gl.uniform1f(paint.at.uCloudA, now.cloudAlpha);
      gl.uniform1f(paint.at.uGlowA, now.glowAlpha);
      gl.uniform1i(paint.at.uV, bind(0, velocity.read.tex));
      gl.uniform1i(paint.at.uL, bind(1, light.read.tex));
      draw(null);
    };
    gsap.ticker.add(frame);

    return () => {
      gsap.ticker.remove(frame);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={canvas} className="absolute inset-0 block h-full w-full" />;
}
