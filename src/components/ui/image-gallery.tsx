import { useState } from "react";
import { cn } from "@/lib/utils";

export interface ImageGalleryProps {
  images: string[];
  title?: string;
  description?: string;
  /** Called with the image index when a tile is clicked. */
  onSelect?: (index: number) => void;
  className?: string;
}

/**
 * Editorial image gallery: a centered heading with a row of tiles that expand
 * on hover (stacked grid on small screens).
 */
export default function ImageGallery({
  images,
  title,
  description,
  onSelect,
  className,
}: ImageGalleryProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  if (!images.length) return null;

  return (
    <div className={cn("w-full", className)}>
      {(title || description) && (
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          {title && (
            <h3 className="font-display text-3xl font-black uppercase leading-[0.95] tracking-tighter md:text-5xl">
              {title}
            </h3>
          )}
          {description && (
            <p className="mt-5 text-base font-light leading-relaxed text-white/50">
              {description}
            </p>
          )}
        </div>
      )}

      <div
        className="grid grid-cols-2 gap-3 md:flex md:gap-4"
        onMouseLeave={() => setHovered(null)}
      >
        {images.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onMouseEnter={() => setHovered(idx)}
            onFocus={() => setHovered(idx)}
            onClick={() => onSelect?.(idx)}
            aria-label={`View image ${idx + 1}`}
            className={cn(
              "gallery-tile group relative overflow-hidden rounded-2xl border border-white/[0.08] cursor-zoom-in",
              "aspect-square md:aspect-auto md:h-[420px]",
              "transition-[flex-grow,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
              hovered === idx ? "md:grow-[3]" : "md:grow",
              hovered !== null && hovered !== idx ? "md:opacity-60" : "opacity-100",
            )}
            style={{ flexBasis: 0 }}
          >
            <img
              src={src}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
              style={{ filter: "brightness(0.85)" }}
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="pointer-events-none absolute bottom-4 start-4 text-[10px] font-bold uppercase tracking-[0.3em] text-white/70 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              {String(idx + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
