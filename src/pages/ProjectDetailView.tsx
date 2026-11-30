/**
 * ProjectDetailView — the shared editorial project-detail layout.
 *
 * Both /projects/$id and /case-studies/$slug render this component; they only
 * differ in how they build the `ProjectDetailModel`. Every narrative field is
 * optional, so a data source that has no research / process copy simply hides
 * those sections instead of rendering empty ones.
 */
import { useRef, useEffect, useState, useCallback } from "react";
import { Link } from "@/lib/router-compat";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import ImageGallery from "@/components/ui/image-gallery";
import { gsap } from "@/lib/gsap";
import { SplitText } from "@/vendor/gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ChevronDown, X } from "lucide-react";
import { ArrowForward, ArrowBack, ChevronForward, ChevronBack } from "@/components/DirectionalIcon";
import { useI18n } from "@/i18n";
import { useDirSign } from "@/lib/rtl";

export interface DetailTech {
  name: string;
  category: string;
}

export interface DetailResult {
  metric: string;
  value: string;
  desc?: string;
}

export interface DetailNext {
  href: string;
  name: string;
  tagline: string;
  image: string;
  color: string;
}

export interface ProjectDetailModel {
  num: string;
  name: string;
  tagline: string;
  desc: string;
  category: string;
  year: string;
  tags: string[];
  color: string;
  image: string;
  gallery: string[];
  challenge: string;
  /** Rendered directly under the challenge. */
  solution?: string;
  /** Key features list, rendered under the solution. */
  features?: string[];
  /** Optional per-feature hover images; the gallery is used when omitted. */
  featureImages?: string[];

  research?: string;
  designProcess?: string[];
  devProcess?: string[];
  technologies?: DetailTech[];
  results?: DetailResult[];
  backHref: string;
  backLabel: string;
  next?: DetailNext;
}

// ── Lightbox ──────────────────────────────────────────────────────────────────
function Lightbox({
  images,
  startIndex,
  color,
  onClose,
}: {
  images: string[];
  startIndex: number;
  color: string;
  onClose: () => void;
}) {
  const { t, isRTL } = useI18n();
  const dirSign = useDirSign();
  const [idx, setIdx] = useState(startIndex);
  const overlayRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    gsap.fromTo(
      overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: "power2.out" },
    );
    gsap.fromTo(
      imgRef.current,
      { scale: 0.93, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" },
    );
    // In RTL the physical ArrowLeft key means "next", matching the reading flow.
    const step = (delta: number) =>
      setIdx((i) => (i + delta * (isRTL ? -1 : 1) + images.length) % images.length);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length, onClose, isRTL]);

  const navigate = useCallback(
    (dir: 1 | -1) => {
      gsap.to(imgRef.current, {
        opacity: 0,
        x: dir * -40 * dirSign,
        duration: 0.18,
        ease: "power2.in",
        onComplete: () => {
          setIdx((i) => (i + dir + images.length) % images.length);
          gsap.fromTo(
            imgRef.current,
            { opacity: 0, x: dir * 40 * dirSign },
            { opacity: 1, x: 0, duration: 0.28, ease: "power3.out" },
          );
        },
      });
    },
    [images.length, dirSign],
  );

  const close = useCallback(() => {
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.25, onComplete: onClose });
  }, [onClose]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[999] flex items-center justify-center bg-black/92 backdrop-blur-md"
      onClick={close}
    >
      <button
        onClick={close}
        aria-label={t.projectDetail.lightboxClose}
        className="absolute top-6 end-6 p-2 text-white/60 hover:text-white transition-colors"
      >
        <X size={28} />
      </button>

      <div
        dir="ltr"
        className="absolute top-6 left-1/2 -translate-x-1/2 text-xs tracking-[0.3em] uppercase text-white/30 font-medium"
      >
        {idx + 1} / {images.length}
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(-1);
        }}
        aria-label={t.projectDetail.lightboxPrev}
        className="absolute start-6 p-3 text-white/40 hover:text-white transition-colors"
      >
        <ChevronBack size={32} />
      </button>

      <img
        ref={imgRef}
        src={images[idx]}
        alt=""
        className="max-w-[88vw] max-h-[82vh] object-contain rounded-2xl"
        style={{ boxShadow: `0 0 100px ${color}25` }}
        onClick={(e) => e.stopPropagation()}
      />

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(1);
        }}
        aria-label={t.projectDetail.lightboxNext}
        className="absolute end-6 p-3 text-white/40 hover:text-white transition-colors"
      >
        <ChevronForward size={32} />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={(e) => {
              e.stopPropagation();
              setIdx(i);
            }}
            className="w-1.5 h-1.5 rounded-full transition-all duration-300"
            style={{
              background: i === idx ? color : "rgba(255,255,255,0.25)",
              transform: i === idx ? "scale(1.4)" : "scale(1)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** Small eyebrow used to open every section. */
function Eyebrow({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 reveal-up">
      <div className="w-8 h-px" style={{ background: color }} />
      <span className="text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color }}>
        {children}
      </span>
    </div>
  );
}

export function ProjectDetailView({ project }: { project: ProjectDetailModel }) {
  const { t, isRTL } = useI18n();
  const dirSign = useDirSign();
  const containerRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);
  // Frame takes the cover's own proportions so the full picture is shown, never cropped.
  const [heroRatio, setHeroRatio] = useState(16 / 10);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [expandedFeature, setExpandedFeature] = useState<number | null>(null);
  const featurePreviewRef = useRef<HTMLDivElement>(null);

  // The editorial gallery shows exactly four images.
  const galleryImages = project.gallery.slice(0, 4);

  /** Image shown while hovering a key feature — falls back to the gallery. */
  const featureImage = (i: number) =>
    project.featureImages?.[i] ??
    (galleryImages.length ? galleryImages[i % galleryImages.length] : project.image);

  // The hover preview follows the cursor while a feature row is hovered.
  useEffect(() => {
    if (hoveredFeature === null) return;
    const onMove = (e: MouseEvent) => {
      gsap.to(featurePreviewRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [hoveredFeature]);


  useGSAP(
    () => {
      if (!containerRef.current) return;

      // ── Hero entrance: category → number → title → description → meta → image ──
      gsap.registerPlugin(SplitText);
      // Split the hero title so it reveals character by character.
      const titleEl = containerRef.current.querySelector<HTMLElement>(".hero-title");
      // Arabic letters join, so an Arabic title is revealed word by word instead.
      const arabicTitle = /[\u0600-\u06FF]/.test(titleEl?.textContent ?? "");
      const split = titleEl ? new SplitText(titleEl, { type: arabicTitle ? "words" : "chars,words" }) : null;

      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro
        .from(".hero-crumb", { y: 20, opacity: 0, duration: 0.55 })
        .from(".hero-num", { y: 40, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(
          (arabicTitle ? split?.words : split?.chars) ?? ".hero-title",
          { y: 80, opacity: 0, duration: 0.85, stagger: 0.018 },
          "-=0.45",
        )
        .from(".hero-desc", { y: 30, opacity: 0, duration: 0.7 }, "-=0.65")
        .from(".hero-meta-item", { y: 20, opacity: 0, duration: 0.5, stagger: 0.06 }, "-=0.55")
        // Starts alongside the title so the cover is on screen early, not after
        // the whole text sequence has played out.
        .fromTo(
          ".hero-visual",
          { clipPath: "inset(12% 8% 12% 8%)", scale: 1.06, opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            opacity: 1,
            duration: 1.2,
            ease: "power3.out",
          },
          0.5,
        );

      // ── Generic editorial reveals ──
      gsap.utils.toArray<HTMLElement>(".reveal-up").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>(".clip-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0 0 100% 0)", y: 24 },
          {
            clipPath: "inset(0 0 0% 0)",
            y: 0,
            duration: 1.1,
            ease: "power4.out",
            scrollTrigger: { trigger: el, start: "top 86%" },
          },
        );
      });

      // ── Gallery: mask reveal + gentle parallax ──
      gsap.utils.toArray<HTMLElement>(".gallery-item").forEach((el, i) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(10% 10% 10% 10%)", scale: 0.94, opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            scale: 1,
            opacity: 1,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%" },
          },
        );
        if (i % 2 === 1) {
          gsap.to(el.querySelector("img"), {
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          });
        }
      });

      // ── Gallery tiles: staggered curtain reveal + scrubbed inner drift ──
      const tiles = gsap.utils.toArray<HTMLElement>(".gallery-tile");
      if (tiles.length) {
        gsap.fromTo(
          tiles,
          { yPercent: 14, opacity: 0, clipPath: "inset(0 0 100% 0)" },
          {
            yPercent: 0,
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 1.05,
            ease: "power4.out",
            stagger: 0.09,
            scrollTrigger: { trigger: tiles[0], start: "top 85%" },
          },
        );
        tiles.forEach((tile, i) => {
          const img = tile.querySelector("img");
          if (!img) return;
          gsap.fromTo(
            img,
            { yPercent: i % 2 ? -5 : 5 },
            {
              yPercent: i % 2 ? 5 : -5,
              ease: "none",
              scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      }

      /**
       * Every narrative section is optional, so a tween is only created when both
       * its items and its scroll trigger exist — otherwise GSAP warns about
       * missing targets on pages that hide the section.
       */
      const revealList = (
        itemSel: string,
        triggerSel: string,
        from: gsap.TweenVars,
        to: gsap.TweenVars,
        start: string,
      ) => {
        const items = gsap.utils.toArray<HTMLElement>(itemSel);
        const trigger = document.querySelector(triggerSel);
        if (!items.length || !trigger) return;
        gsap.fromTo(items, from, { ...to, scrollTrigger: { trigger, start } });
      };

      // ── Key features ──
      revealList(
        ".feature-row",
        ".feature-list",
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, ease: "power3.out" },
        "top 85%",
      );

      // ── Research timeline ──
      revealList(
        ".research-step",
        ".research-track",
        { x: 40 * dirSign, opacity: 0 },
        { x: 0, opacity: 1, stagger: 0.12, duration: 0.8, ease: "power3.out" },
        "top 82%",
      );

      // ── Design process: active step brightens, others mute ──
      gsap.utils.toArray<HTMLElement>(".design-step").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.22 },
          {
            opacity: 1,
            duration: 0.4,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "bottom 45%",
              toggleActions: "play reverse play reverse",
            },
          },
        );
      });

      // ── Development rows ──
      revealList(
        ".dev-step",
        ".dev-list",
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.09, duration: 0.7, ease: "power3.out" },
        "top 84%",
      );

      // ── Technologies ──
      revealList(
        ".tech-row",
        ".tech-list",
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.07, duration: 0.6, ease: "power3.out" },
        "top 86%",
      );

      // ── Results ──
      gsap.utils.toArray<HTMLElement>(".result-card").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0 0 100% 0)", y: 20 },
          {
            clipPath: "inset(0 0 0% 0)",
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%" },
          },
        );
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="bg-[#050505] text-white min-h-screen overflow-x-clip">
      <Navigation />

      {/* ── 01 · HERO ── */}
      <section className="relative flex flex-col overflow-hidden pt-28 pb-10 md:h-[100dvh] md:min-h-[680px] md:pt-28 md:pb-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${project.color}18, transparent 70%)`,
          }}
        />

        <div className="relative container mx-auto px-6 lg:px-20 md:px-12">
          <div className="hero-crumb flex items-center gap-3 mb-5 text-[11px] font-bold uppercase tracking-[0.3em]">
            <Link
              href={project.backHref}
              className="flex items-center gap-2 text-white/35 hover:text-white/70 transition-colors"
            >
              <ArrowBack size={12} /> {project.backLabel}
            </Link>
            <span className="text-white/15">/</span>
            <span style={{ color: project.color }}>{project.category}</span>
          </div>

          <div className="hero-num font-mono text-5xl md:text-6xl font-black leading-none text-white/[0.09] mb-2 select-none">
            {project.num}
          </div>

          <h1
            className="hero-title font-black tracking-tighter leading-[0.85] mb-5"
            dir={/[\u0600-\u06FF]/.test(project.name) ? "rtl" : "ltr"}
            style={{ fontSize: "clamp(2.75rem, min(9vw, 11dvh), 9rem)", textAlign: isRTL ? "right" : "left" }}
          >
            {project.name}
          </h1>

          <div className="grid md:grid-cols-12 gap-8 items-end">
            <p className="hero-desc md:col-span-7 text-lg md:text-xl text-white/60 font-light leading-relaxed max-w-2xl">
              {project.tagline}
            </p>
            <div className="md:col-span-5 flex flex-wrap gap-x-10 gap-y-4 md:justify-end">
              <span className="hero-meta-item font-mono text-sm text-white/40">{project.year}</span>
              {project.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="hero-meta-item text-[11px] font-bold uppercase tracking-[0.22em] text-white/45"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Cinematic hero visual: fills the rest of the first screen and always shows the whole image. */}
        <div className="relative mt-8 flex min-h-0 flex-1 justify-center md:mt-10">
          <div
            className="hero-visual relative w-[88vw] max-w-[88vw] overflow-hidden rounded-[1.5rem] border border-white/[0.08] md:h-full md:max-h-full md:w-auto md:rounded-[2rem]"
            style={{ aspectRatio: heroRatio }}
          >
            <img
              ref={heroImgRef}
              src={project.image}
              alt={project.name}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth && img.naturalHeight) setHeroRatio(img.naturalWidth / img.naturalHeight);
              }}
              className="h-full w-full object-cover"
              style={{ filter: "brightness(0.9)" }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(180deg, transparent 70%, rgba(5,5,5,0.35) 100%), linear-gradient(135deg, ${project.color}10, transparent)`,
              }}
            />
          </div>
        </div>
      </section>

      {/* ── 02 · PROJECT OVERVIEW ── */}
      <section className="py-28 md:py-36 container mx-auto px-6 lg:px-20 md:px-12">
        <div className="grid md:grid-cols-12 gap-12 md:gap-16">
          <div className="md:col-span-4">
            <Eyebrow color={project.color}>{t.projectDetail.overviewEyebrow}</Eyebrow>
          </div>

          <div className="md:col-span-8 reveal-up">
            <p className="text-2xl md:text-[2rem] font-light leading-[1.45] text-white/80 tracking-tight">
              {project.desc}
            </p>

            <div className="mt-16 grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-8 border-t border-white/[0.08] pt-10">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-3">
                  {t.projectDetail.metaIndustry}
                </div>
                <div className="text-base text-white/75">{project.category}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-3">
                  {t.projectDetail.metaYear}
                </div>
                <div className="font-mono text-base text-white/75">{project.year}</div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-3">
                  {t.projectDetail.metaServices}
                </div>
                <div className="flex flex-col gap-1.5">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-base text-white/75">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 03 · THE CHALLENGE ── */}
      <section className="py-24 md:py-32 container mx-auto px-6 lg:px-20 md:px-12">
        <div className="mb-10">
          <Eyebrow color={project.color}>{t.projectDetail.challengeEyebrow}</Eyebrow>
        </div>
        <h2
          className="clip-reveal font-black tracking-tighter leading-[0.92] whitespace-pre-line mb-14 max-w-4xl"
          style={{ fontSize: "clamp(2.5rem, 6.5vw, 6rem)" }}
        >
          {t.projectDetail.challengeHeading}
        </h2>
        <div className="grid md:grid-cols-12">
          <p className="md:col-span-7 md:col-start-6 text-xl md:text-2xl text-white/65 font-light leading-relaxed reveal-up">
            {project.challenge}
          </p>
        </div>
      </section>

      {/* ── 03b · THE SOLUTION ── */}
      {project.solution && (
        <section className="py-24 md:py-32 border-y border-white/[0.06] bg-white/[0.015]">
          <div className="container mx-auto px-6 lg:px-20 md:px-12">
            <div className="mb-10">
              <Eyebrow color={project.color}>{t.projectPage.solutionTitle}</Eyebrow>
            </div>
            <div className="grid md:grid-cols-12 gap-12">
              <h2
                className="clip-reveal md:col-span-6 font-black tracking-tighter leading-[0.95]"
                style={{ fontSize: "clamp(2.25rem, 5.5vw, 5rem)" }}
              >
                {t.projectPage.solutionTitle}
              </h2>
              <p className="md:col-span-6 text-xl md:text-2xl text-white/65 font-light leading-relaxed reveal-up">
                {project.solution}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── 03c · KEY FEATURES ── */}
      {project.features && project.features.length > 0 && (
        <section className="py-16 md:py-32 container mx-auto px-6 lg:px-20 md:px-12">
          <div className="mb-8 md:mb-14">
            <Eyebrow color={project.color}>{t.projectPage.featuresTitle}</Eyebrow>
          </div>
          <div
            className="feature-list relative grid grid-cols-1 md:grid-cols-2 gap-x-16"
            onMouseLeave={() => setHoveredFeature(null)}
          >
            {project.features.map((feature, i) => (
              <div
                key={feature}
                className="feature-row group border-t border-white/[0.08] cursor-default"
                onMouseEnter={() => setHoveredFeature(i)}
              >
                <button
                  type="button"
                  aria-expanded={expandedFeature === i}
                  aria-controls={`feature-image-${i}`}
                  onClick={() => setExpandedFeature((current) => (current === i ? null : i))}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 py-5 text-start md:grid-cols-[auto_minmax(0,1fr)] md:gap-x-6 md:py-8"
                >
                  <span className="shrink-0 font-mono text-[10px] text-white/25 transition-colors group-hover:text-white/60 md:text-xs md:mt-[0.35em]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 break-words text-base font-light leading-snug text-white/70 transition-colors group-hover:text-white sm:text-lg md:text-2xl">
                    {feature}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`mt-0.5 h-5 w-5 shrink-0 text-white/45 transition-transform duration-300 md:hidden ${expandedFeature === i ? "rotate-180" : ""}`}
                  />
                </button>

                <div
                  id={`feature-image-${i}`}
                  className={`overflow-hidden transition-[max-height,opacity] duration-500 ease-out md:hidden ${expandedFeature === i ? "max-h-80 opacity-100" : "max-h-0 opacity-0"}`}
                >
                  <div className="mb-5 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
                    <img
                      src={featureImage(i)}
                      alt={`${feature} preview`}
                      className="block aspect-[4/3] h-auto w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cursor-following preview of the hovered feature */}
          <div
            ref={featurePreviewRef}
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block"
          >
            <div
              className="-translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-white/10 transition-all duration-300"
              style={{
                width: 340,
                height: 220,
                opacity: hoveredFeature === null ? 0 : 1,
                transform: `translate(-50%, -50%) scale(${hoveredFeature === null ? 0.92 : 1})`,
                boxShadow: `0 30px 80px ${project.color}30`,
              }}
            >
              {hoveredFeature !== null && (
                <img
                  src={featureImage(hoveredFeature)}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{ filter: "brightness(0.9)" }}
                />
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── 04 · PROJECT GALLERY ── */}
      {galleryImages.length > 0 && (
        <section className="py-24 md:py-32 container mx-auto px-6 lg:px-20 md:px-12">
          <div className="mb-10">
            <Eyebrow color={project.color}>{t.projectDetail.galleryEyebrow}</Eyebrow>
          </div>

          <div className="gallery-item">
            <ImageGallery
              images={galleryImages}
              title={project.name}
              description={project.tagline}
              onSelect={(i) => setLightboxIdx(i)}
            />
          </div>
        </section>
      )}

      {/* ── 05 · RESEARCH & DISCOVERY ── */}
      {project.research && (
        <section className="py-24 md:py-32 border-y border-white/[0.06] bg-white/[0.015]">
          <div className="container mx-auto px-6 lg:px-20 md:px-12">
            <div className="mb-10">
              <Eyebrow color={project.color}>{t.projectDetail.researchEyebrow}</Eyebrow>
            </div>

            <div className="grid md:grid-cols-12 gap-12 mb-20">
              <h2
                className="clip-reveal md:col-span-6 font-black tracking-tighter leading-[0.95] whitespace-pre-line"
                style={{ fontSize: "clamp(2.25rem, 5vw, 4.5rem)" }}
              >
                {t.projectDetail.researchHeading}
              </h2>
              <p className="md:col-span-6 text-lg md:text-xl text-white/60 font-light leading-relaxed reveal-up">
                {project.research}
              </p>
            </div>

            {/* Horizontal editorial timeline */}
            <div className="research-track grid grid-cols-2 md:grid-cols-4 border-t border-white/[0.08]">
              {t.projectDetail.researchSteps.map((step, i) => (
                <div
                  key={i}
                  className="research-step px-0 md:px-8 py-10 border-white/[0.08] md:border-s first:md:border-s-0"
                >
                  <div className="font-mono text-xs mb-6" style={{ color: project.color }}>
                    0{i + 1}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm text-white/45 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 06 · DESIGN PROCESS ── */}
      {project.designProcess && project.designProcess.length > 0 && (
        <section className="py-24 md:py-32 container mx-auto px-6 lg:px-20 md:px-12">
          <div className="mb-16">
            <Eyebrow color={project.color}>{t.projectDetail.designEyebrow}</Eyebrow>
          </div>

          <div>
            {project.designProcess.map((step, i) => {
              const [title, desc] = step.split(" — ");
              return (
                <div
                  key={i}
                  className="design-step grid md:grid-cols-12 gap-6 py-14 md:py-20 border-t border-white/[0.08]"
                >
                  <div className="md:col-span-3 font-mono text-sm text-white/30">0{i + 1}</div>
                  <h3
                    className="md:col-span-5 font-black tracking-tighter leading-[1]"
                    style={{ fontSize: "clamp(1.9rem, 3.6vw, 3.25rem)" }}
                  >
                    {title}
                  </h3>
                  {desc && (
                    <p className="md:col-span-4 text-base md:text-lg text-white/50 font-light leading-relaxed self-end">
                      {desc}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 07 · LARGE VISUAL BREAK ── */}
      <div className="relative overflow-hidden" style={{ height: "min(85vh, 900px)" }}>
        <img
          src={galleryImages[2] ?? project.image}
          alt={project.name}
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.38) saturate(0.75)" }}
        />
        <div
          className="absolute inset-0 flex items-center justify-center px-8"
          style={{ background: "linear-gradient(135deg, rgba(5,5,5,0.62), rgba(5,5,5,0.35))" }}
        >
          <div className="max-w-4xl text-center">
            <p
              className="clip-reveal font-light tracking-tight leading-[1.2] text-white/90"
              style={{ fontSize: "clamp(1.75rem, 4.2vw, 3.5rem)" }}
            >
              {t.projectDetail.quote}
            </p>
            <p className="reveal-up mt-8 text-[11px] font-bold uppercase tracking-[0.35em] text-white/40">
              {t.projectDetail.quoteAttribution}
            </p>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/60 pointer-events-none" />
      </div>

      {/* ── 08 · DEVELOPMENT ── */}
      {project.devProcess && project.devProcess.length > 0 && (
        <section className="py-24 md:py-32 container mx-auto px-6 lg:px-20 md:px-12">
          <div className="mb-16">
            <Eyebrow color={project.color}>{t.projectDetail.developmentEyebrow}</Eyebrow>
          </div>

          <div className="dev-list">
            {project.devProcess.map((step, i) => (
              <div
                key={i}
                className="dev-step group grid md:grid-cols-12 gap-4 md:gap-8 py-10 border-t border-white/[0.08] last:border-b transition-colors"
              >
                <div className="md:col-span-2 font-mono text-sm text-white/25 group-hover:text-white/60 transition-colors">
                  0{i + 1}
                </div>
                <p className="md:col-span-10 text-xl md:text-2xl font-light leading-relaxed text-white/55 group-hover:text-white transition-colors">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── 09 · TECHNOLOGIES ── */}
      {project.technologies && project.technologies.length > 0 && (
        <section className="py-24 md:py-32 border-y border-white/[0.06] bg-white/[0.015]">
          <div className="container mx-auto px-6 lg:px-20 md:px-12">
            <div className="mb-16">
              <Eyebrow color={project.color}>{t.projectDetail.technologiesEyebrow}</Eyebrow>
            </div>

            <div className="tech-list">
              {project.technologies.map((tech, i) => (
                <div
                  key={i}
                  className="tech-row group flex items-baseline justify-between gap-6 py-7 border-t border-white/[0.08] last:border-b"
                >
                  <span
                    className="font-black uppercase tracking-tighter leading-none text-white/70 group-hover:text-white transition-colors"
                    style={{ fontSize: "clamp(1.5rem, 3.4vw, 3rem)" }}
                  >
                    {tech.name}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/30 whitespace-nowrap">
                    {tech.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 10 · RESULTS ── */}
      {project.results && project.results.length > 0 && (
        <section className="py-24 md:py-36 container mx-auto px-6 lg:px-20 md:px-12">
          <div className="mb-20">
            <Eyebrow color={project.color}>{t.projectDetail.resultsEyebrow}</Eyebrow>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-16">
            {project.results.map((result, i) => (
              <div key={i} className="result-card border-t border-white/[0.08] pt-8">
                <div className="font-mono text-xs text-white/25 mb-6">0{i + 1}</div>
                <div
                  className="font-black tracking-tighter leading-[0.9] mb-5"
                  style={{
                    fontSize: "clamp(2.75rem, 6vw, 5.5rem)",
                    WebkitTextFillColor: "transparent",
                    background: `linear-gradient(135deg, #FFFFFF, ${project.color})`,
                    WebkitBackgroundClip: "text",
                  }}
                >
                  {result.value}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/70 mb-3">
                  {result.metric}
                </div>
                {result.desc && (
                  <p className="text-base text-white/45 leading-relaxed max-w-md">{result.desc}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── NEXT PROJECT ── */}
      {project.next && (
        <section className="relative overflow-hidden" style={{ height: "80vh" }}>
          <Link href={project.next.href} className="block w-full h-full group relative">
            <img
              src={project.next.image}
              alt={project.next.name}
              className="w-full h-full object-cover transition-transform duration-[900ms] group-hover:scale-105"
              style={{ filter: "brightness(0.3)" }}
            />
            <div
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 lg:px-20"
              style={{ background: "linear-gradient(180deg, rgba(5,5,5,0.35), rgba(5,5,5,0.6))" }}
            >
              <span className="text-[11px] font-bold tracking-[0.35em] uppercase text-white/35 mb-8">
                {t.projectDetail.nextProject}
              </span>
              <h3
                className="font-black tracking-tighter mb-5"
                style={{ fontSize: "clamp(2.75rem, 7vw, 6rem)" }}
              >
                {project.next.name}
              </h3>
              <p className="text-white/50 text-lg mb-10 max-w-xl font-light">
                {project.next.tagline}
              </p>
              <div
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full border text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 group-hover:scale-105"
                style={{
                  borderColor: `${project.next.color}50`,
                  color: project.next.color,
                  background: `${project.next.color}15`,
                }}
              >
                {t.projectDetail.exploreCaseStudy} <ArrowForward size={16} />
              </div>
            </div>
          </Link>
        </section>
      )}

      <Footer />

      {/* ── LIGHTBOX ── */}
      {lightboxIdx !== null && (
        <Lightbox
          images={galleryImages}
          startIndex={lightboxIdx}
          color={project.color}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
}

export default ProjectDetailView;
