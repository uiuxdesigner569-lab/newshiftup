import { useEffect, useRef } from "react";

interface Node {
  x: number; y: number;
  vx: number; vy: number;
  bx: number; by: number;
  r: number;
  color: string;
  phase: number;
}

interface Packet {
  from: number; to: number;
  t: number; speed: number;
  color: string;
}

const COLORS = ["#713DAD", "#FF6B35", "#FFB100", "#3D136C"];
const MAX_DIST = 150;
const ATTRACT_R = 200;

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    let mx = W / 2;
    let my = H / 2;
    let raf: number;
    let frame = 0;
    let running = false;

    // Fewer nodes: cap at 45 (was 70) — halves connection pair count
    const count = Math.max(25, Math.min(Math.floor((W * H) / 22000), 45));
    const nodes: Node[] = Array.from({ length: count }, () => {
      const bx = Math.random() * W;
      const by = Math.random() * H;
      return {
        x: bx, y: by,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        bx, by,
        r: Math.random() * 2 + 1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        phase: Math.random() * Math.PI * 2,
      };
    });

    const packets: Packet[] = [];

    const spawnPacket = () => {
      if (packets.length >= 6) return;
      const fi = Math.floor(Math.random() * nodes.length);
      let ti = -1, minD = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        if (i === fi) continue;
        const d = Math.hypot(nodes[i].x - nodes[fi].x, nodes[i].y - nodes[fi].y);
        if (d < MAX_DIST * 1.3 && d < minD) { minD = d; ti = i; }
      }
      if (ti >= 0) {
        packets.push({
          from: fi, to: ti, t: 0,
          speed: 0.007 + Math.random() * 0.01,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    };

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);

      if (frame % 60 === 0) spawnPacket();

      // Update nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = mx - n.x, dy = my - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ATTRACT_R && dist > 0) {
          const f = (1 - dist / ATTRACT_R) * 0.025;
          n.vx += (dx / dist) * f;
          n.vy += (dy / dist) * f;
        }
        n.vx += (n.bx - n.x) * 0.01;
        n.vy += (n.by - n.y) * 0.01;
        n.vx *= 0.92; n.vy *= 0.92;
        n.x += n.vx; n.y += n.vy;
        n.phase += 0.015;
      }

      // Connections — batch with single beginPath per color group
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < MAX_DIST * MAX_DIST) {
            const d = Math.sqrt(d2);
            const a = (1 - d / MAX_DIST) * 0.18;
            ctx.globalAlpha = a;
            ctx.strokeStyle = "rgba(113,61,173,1)";
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // Packets
      for (let p = packets.length - 1; p >= 0; p--) {
        const pk = packets[p];
        pk.t += pk.speed;
        if (pk.t >= 1) { packets.splice(p, 1); continue; }
        const n1 = nodes[pk.from], n2 = nodes[pk.to];
        const px = n1.x + (n2.x - n1.x) * pk.t;
        const py = n1.y + (n2.y - n1.y) * pk.t;
        // Simple circle — no radial gradient (expensive)
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = pk.color;
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Nodes — no shadowBlur (GPU killer), simple opacity pulse
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = Math.sin(n.phase) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (0.85 + pulse * 0.3), 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.globalAlpha = 0.3 + pulse * 0.45;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(render);
    };

    const onMove = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
      }, 150);
    };

    // Only start after idle — don't block LCP
    const startAnimation = () => {
      if (running) return;
      running = true;
      render();
      window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
    };

    // Use IntersectionObserver to pause when off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (!running) startAnimation();
        } else {
          if (running) {
            cancelAnimationFrame(raf);
            running = false;
          }
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    // Defer start until after LCP using requestIdleCallback
    const idle = typeof requestIdleCallback !== "undefined"
      ? requestIdleCallback(startAnimation, { timeout: 2000 })
      : setTimeout(startAnimation, 100) as unknown as number;

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      clearTimeout(resizeTimer);
      if (typeof requestIdleCallback !== "undefined") cancelIdleCallback(idle);
      else clearTimeout(idle as unknown as ReturnType<typeof setTimeout>);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
      style={{ opacity: 0.5 }}
      aria-hidden="true"
    />
  );
}
