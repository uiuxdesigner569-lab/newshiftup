import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Link } from "@/lib/router-compat";
import { useCaseStudies } from "@/data/caseStudies";

/**
 * WorksArchive — scroll-driven, pinned editorial works stage.
 *
 * A tall spacer drives a ScrollTrigger whose progress maps to the active
 * project index. The pinned stage shows prev / active / next simultaneously on
 * a GSAP-tweened horizontal track, with corner brackets around the active
 * frame, an animated title, a numeric counter and a status indicator.
 */
export function WorksArchive() {
  const projects = useCaseStudies();
  const total = projects.length;

  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [moving, setMoving] = useState(false);
  const [seconds, setSeconds] = useState(0);

  // Session timer, mirroring the reference's 00:00:00 readout
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const elapsed = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");

  // Scroll → project index
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let idleTimer: ReturnType<typeof setTimeout>;

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top top",
      end: "bottom bottom",
      scrub: 1.2,

      onUpdate: (self) => {
        const next = Math.min(total - 1, Math.round(self.progress * (total - 1)));
        if (next !== indexRef.current) {
          indexRef.current = next;
          setIndex(next);
        }
        setMoving(true);
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => setMoving(false), 450);
      },
    });

    return () => {
      clearTimeout(idleTimer);
      st.kill();
    };
  }, [total]);

  // Track slide + title / counter animation on index change
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const slot = track.querySelector<HTMLElement>("[data-slot]");
    const step = slot ? slot.offsetWidth + 24 : 0;

    gsap.to(track, {
      x: -index * step,
      duration: 1,
      ease: "expo.out",
      overwrite: true,
    });

    gsap.fromTo(
      titleRef.current,
      { opacity: 0, y: 24, clipPath: "inset(0 0 100% 0)" },
      { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power3.out" },
    );

    gsap.fromTo(
      counterRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
    );
  }, [index]);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    const wrap = wrapRef.current;
    if (!wrap) return;
    const scrollable = wrap.offsetHeight - window.innerHeight;
    const target = wrap.offsetTop + (clamped / (total - 1)) * scrollable;
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  // Free 1:1 pointer drag with snap-to-nearest on release (like the reference)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let startX = 0;
    let baseX = 0;
    let dx = 0;
    let dragging = false;
    let moved = false;

    const stepWidth = () => {
      const slot = track.querySelector<HTMLElement>("[data-slot]");
      return slot ? slot.offsetWidth + 24 : 1;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      moved = false;
      dx = 0;
      startX = e.clientX;
      baseX = (gsap.getProperty(track, "x") as number) || 0;
      gsap.killTweensOf(track);
      // custom cursor handles drag affordance
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      // follow the pointer 1:1, with rubber-band resistance at the ends
      const step = stepWidth();
      let x = baseX + dx;
      const min = -(total - 1) * step;
      if (x > 0) x = x * 0.35;
      if (x < min) x = min + (x - min) * 0.35;
      gsap.set(track, { x });
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      // custom cursor handles drag affordance
      const step = stepWidth();
      const x = (gsap.getProperty(track, "x") as number) || 0;
      const nearest = Math.round(-x / step);
      const next = Math.max(0, Math.min(total - 1, nearest));
      if (next === indexRef.current) {
        gsap.to(track, { x: -next * step, duration: 0.8, ease: "expo.out" });
      } else {
        gsap.to(track, { x: -next * step, duration: 0.9, ease: "expo.out" });
        indexRef.current = next;
        setIndex(next);
        goTo(next);
      }
    };

    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    track.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    track.addEventListener("click", onClick, true);
    // custom cursor handles drag affordance
    track.style.touchAction = "pan-y";

    return () => {
      track.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      track.removeEventListener("click", onClick, true);
    };
  }, [total]);



  const active = projects[index];

  return (
    <div ref={wrapRef} className="relative" style={{ height: `${total * 100}vh` }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-background text-foreground">
        {/* technical guide lines */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {/* vertical frame columns */}
          <span className="absolute inset-y-0 left-[31.5%] w-px bg-border" />
          <span className="absolute inset-y-0 right-[31.5%] w-px bg-border" />
          {/* horizontal rules: under the header, image top, image bottom */}
          <span className="absolute inset-x-0 top-[6.5vh] h-px bg-border" />
          <span className="absolute inset-x-0 top-[28.5vh] h-px bg-border" />
          <span className="absolute inset-x-0 top-[71.5vh] h-px bg-border" />
        </div>

        {/* top-left technical info */}
        <div className="absolute left-6 top-[9vh] z-20 flex items-center gap-8 text-[11px] font-bold uppercase tracking-[0.12em] text-foreground/85 md:left-12">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
            Shift Up
          </span>
          <span className="hidden md:inline">Digital Product Studio</span>
          <span className="hidden lg:inline">Cairo, EG</span>
        </div>

        {/* active title */}
        <div className="absolute left-0 right-0 top-[22vh] z-20 text-center">
          <div
            ref={titleRef}
            className="font-display text-2xl font-black uppercase tracking-[0.18em] md:text-4xl"
          >
            {active?.title}
          </div>
        </div>

        {/* prev / next */}
        <button
          onClick={() => goTo(index - 1)}
          className="group absolute left-6 top-[25vh] z-30 text-[10px] font-bold uppercase tracking-[0.35em] text-foreground/50 transition-opacity hover:text-foreground md:left-12"
        >
          <span className="inline-block transition-transform group-hover:-translate-x-1">←</span> Prev
        </button>
        <button
          onClick={() => goTo(index + 1)}
          className="group absolute right-6 top-[25vh] z-30 text-[10px] font-bold uppercase tracking-[0.35em] text-foreground/50 transition-opacity hover:text-foreground md:right-12"
        >
          Next <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </button>

        {/* three-project composition — each project inside its own box */}
        <div className="absolute inset-x-0 top-[50vh] z-10 -translate-y-1/2">
          <div className="relative mx-auto w-[62vw] md:w-[37vw]">
            <div ref={trackRef} className="flex items-stretch gap-6">
              {projects.map((p, i) => {
                const isActive = i === index;
                const isNeighbour = Math.abs(i - index) === 1;
                return (
                  <div
                    key={p.slug}
                    data-slot
                    className="relative shrink-0"
                    style={{ width: "100%" }}
                  >
                    <Link
                      href={`/case-studies/${p.slug}`}
                      data-cursor-text={p.title}
                      className="block"
                    >
                      {/* the box */}
                      <div
                        className="relative border bg-card p-2 transition-[opacity,border-color,transform] duration-700 ease-out"
                        style={{
                          opacity: isActive ? 1 : isNeighbour ? 0.9 : 0.35,
                          borderColor: isActive
                            ? "rgba(255,255,255,0.35)"
                            : "rgba(255,255,255,0.1)",
                        }}
                      >
                        <div className="relative aspect-[2/1] overflow-hidden">
                          <img
                            src={p.image}
                            alt={p.title}
                            draggable={false}
                            className="h-full w-full select-none object-cover"
                            loading={i < 3 ? "eager" : "lazy"}
                          />

                        </div>

                        {/* box label row */}
                        <div className="flex items-center justify-between px-1 pt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/45">
                          <span className="truncate">{p.title}</span>
                          <span dir="ltr">{p.num}</span>
                        </div>
                      </div>
                    </Link>

                    {/* corner brackets on the active box */}
                    {isActive && (
                      <div aria-hidden className="pointer-events-none absolute -inset-3">
                        {[
                          "left-0 top-0 border-l border-t",
                          "right-0 top-0 border-r border-t",
                          "left-0 bottom-0 border-l border-b",
                          "right-0 bottom-0 border-r border-b",
                        ].map((cls) => (
                          <span
                            key={cls}
                            className={`absolute h-4 w-4 border-foreground/40 ${cls}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>


        {/* active project metadata — tiny, aligned to the left frame column */}
        <div className="absolute bottom-[16vh] left-6 z-20 hidden flex-col gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/35 md:flex md:left-12">
          <span dir="ltr">{active?.num}</span>
          <span>{active?.services.slice(0, 2).join(" / ")}</span>
          <span dir="ltr">{active?.year}</span>
        </div>

        {/* counter */}
        <div className="absolute bottom-[9vh] left-0 right-0 z-20 flex flex-col items-center gap-2">
          <div dir="ltr" className="flex items-center gap-4 font-mono text-xs tabular-nums">
            {[-2, -1, 0, 1, 2].map((offset) => {
              const i = index + offset;
              if (i < 0 || i > total - 1) return <span key={offset} className="w-4" />;
              return (
                <button
                  key={offset}
                  onClick={() => goTo(i)}
                  className={
                    offset === 0
                      ? "w-4 text-base font-bold text-foreground"
                      : "w-4 text-foreground/25 transition-colors hover:text-foreground/60"
                  }
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <span
            ref={counterRef}
            dir="ltr"
            className="font-mono text-[11px] tabular-nums text-foreground/50"
          >
            {index + 1} / {total}
          </span>
        </div>

        {/* status */}
        <div
          dir="ltr"
          className="absolute bottom-6 right-6 z-20 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-foreground/85 md:right-12"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${moving ? "bg-accent" : "bg-destructive"}`}
          />
          {moving ? "Playing" : "Paused"}
        </div>
        {/* elapsed timer */}
        <div
          dir="ltr"
          className="absolute bottom-6 left-6 z-20 text-[11px] font-bold tabular-nums tracking-[0.12em] text-foreground/85 md:left-12"
        >
          {elapsed}
        </div>
      </div>
    </div>
  );
}
