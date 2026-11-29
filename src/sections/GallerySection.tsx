/**
 * GallerySection — immersive WebGL "photography tunnel".
 *
 * Full-viewport infinite 3D gallery (src/components/ui/3d-gallery-photography.tsx)
 * built on react-three-fiber, fed with the case-study artwork. The library is
 * browser-only, so the gallery is lazy-loaded behind <ClientOnly> and never
 * evaluated during SSR. Overlay copy keeps pointer-events off so hover and
 * scroll reach the canvas.
 */
import { lazy, Suspense, useMemo } from "react";
import { ClientOnly } from "@/components/ClientOnly";
import { useCaseStudies } from "@/data/caseStudies";
import { useI18n } from "@/i18n";

const InfiniteGallery = lazy(() => import("@/components/ui/3d-gallery-photography"));

export function GallerySection() {
  const { t } = useI18n();
  const projects = useCaseStudies();
  const images = useMemo(() => projects.map((p) => ({ src: p.image, alt: p.title })), [projects]);

  return (
    <section id="gallery" className="relative h-screen overflow-hidden bg-[#050505]">
      <ClientOnly fallback={<div className="absolute inset-0 bg-[#050505]" />}>
        <Suspense fallback={<div className="absolute inset-0 bg-[#050505]" />}>
          <InfiniteGallery
            images={images}
            speed={1}
            visibleCount={12}
            className="absolute inset-0 h-full w-full"
          />
        </Suspense>
      </ClientOnly>

      {/* Legibility vignette behind the copy */}
      <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,rgba(5,5,5,0.6)_0%,rgba(5,5,5,0.15)_45%,transparent_70%)]" />

      {/* Overlay copy — pointer-events-none so hover/scroll reach the canvas */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 lg:px-20 text-center">
        <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-[#713DAD]/40 bg-[#713DAD]/10 px-5 py-2 backdrop-blur-sm">
          <div className="h-2 w-2 animate-pulse rounded-full bg-[#713DAD]" />
          <span className="text-sm font-bold uppercase tracking-widest text-[#713DAD]">
            {t.gallery.eyebrow}
          </span>
        </div>
        <h2
          className="ar-display-clamp-lg font-black uppercase leading-[0.9] tracking-tighter"
          style={{ fontSize: "clamp(2.75rem, 8vw, 7rem)" }}
        >
          {t.gallery.heading} <span className="text-gradient">{t.gallery.headingAccent}</span>
        </h2>
        <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-white/60">
          {t.gallery.description}
        </p>
      </div>

      {/* Scroll hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center">
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">
          {t.gallery.hint}
        </span>
      </div>
    </section>
  );
}
