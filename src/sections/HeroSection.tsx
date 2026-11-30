import { useEffect, useRef } from "react";
import { Link } from "@/lib/router-compat";
import heroDesktopAsset from "@/assets/hero-desktop.mp4.asset.json";
import { useI18n } from "@/i18n";

const MOBILE_QUERY = "(max-width: 767px)";
const ENGLISH_MOBILE_HERO_VIDEO_URL =
  "https://files.manuscdn.com/user_upload_by_module/session_file/310519663888300866/zsUEGeUQQnwRlHsS.mp4";
const ARABIC_HERO_VIDEO_URL =
  "https://files.manuscdn.com/user_upload_by_module/session_file/310519663888300866/gfUGuTIYrhDZCuuJ.mp4";

export function HeroSection() {
  const { lang, t } = useI18n();
  const headline = t.hero.headline;
  const desktopVideoUrl = lang === "ar" ? ARABIC_HERO_VIDEO_URL : heroDesktopAsset.url;
  const mobileVideoUrl = lang === "ar" ? ARABIC_HERO_VIDEO_URL : ENGLISH_MOBILE_HERO_VIDEO_URL;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const mql = window.matchMedia(MOBILE_QUERY);

    const apply = () => {
      const wanted = mql.matches ? mobileVideoUrl : desktopVideoUrl;
      if (!video.currentSrc || video.currentSrc.endsWith(wanted)) return;
      video.src = wanted;
      video.load();
      void video.play().catch(() => {});
    };

    video.addEventListener("loadedmetadata", apply);
    mql.addEventListener("change", apply);
    apply();
    return () => {
      video.removeEventListener("loadedmetadata", apply);
      mql.removeEventListener("change", apply);
    };
  }, [desktopVideoUrl, mobileVideoUrl]);

  return (
    <section id="hero" className="relative overflow-hidden bg-[#050505]" data-testid="section-hero">
      <div className="pointer-events-none absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover object-center"
        >
          <source src={mobileVideoUrl} media={MOBILE_QUERY} type="video/mp4" />
          <source src={desktopVideoUrl} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#050505]/55 md:bg-[#050505]/70" />
      </div>

      <div className="container relative z-10 mx-auto flex min-h-[100dvh] flex-col justify-center px-5 pb-14 pt-20 sm:px-6 md:px-12 md:pb-16 lg:px-20">
        <div className="mb-6 flex items-center gap-2.5 md:mb-8 md:gap-3">
          <span className="h-1.5 w-1.5 shrink-0 bg-[#FF6B35] md:h-2 md:w-2" aria-hidden="true" />
          <span className="text-xs font-medium text-white/80 md:text-sm md:text-white/65">
            {t.hero.badge}
          </span>
          <span className="hidden h-px w-4 bg-white/25 md:block" aria-hidden="true" />
          <span className="hidden text-xs font-medium tracking-[0.18em] text-white/40 md:block">
            {t.hero.tagline}
          </span>
        </div>

        <h1
          className="mb-8 max-w-3xl font-black text-[clamp(2rem,8.5vw,3.5rem)] leading-[0.92] tracking-[-0.045em] text-white md:mb-10 md:text-[clamp(2rem,5vw,3.5rem)] md:leading-[0.98] md:tracking-[-0.04em]"
          aria-label={t.hero.headlineLabel}
        >
          {headline.map((line, i) => (
            <span
              key={i}
              className={`block whitespace-normal ${i % 2 === 0 ? "text-[#FF6B35]" : "text-white"}`}
            >
              {line}
            </span>
          ))}
        </h1>

        <div className="flex flex-col gap-8 md:flex-row md:items-end md:gap-16">
          <div className="max-w-[360px]">
            <p className="mb-6 max-w-[34rem] text-[0.82rem] font-light leading-[1.55] text-white/75 md:mb-7 md:text-base md:leading-relaxed md:text-white/65">
              {t.hero.sub}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" asChild>
                <a
                  data-testid="hero-cta"
                  className="cta-button min-h-10 px-5 text-xs font-bold md:px-6 md:text-sm"
                >
                  {t.hero.ctaPrimary}
                </a>
              </Link>
              <Link
                href="/projects"
                className="inline-flex min-h-10 items-center justify-center rounded-[32px] border border-white/55 bg-transparent px-5 text-xs font-bold text-white transition-colors duration-150 hover:border-white hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] md:min-h-11 md:px-6 md:text-sm"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
