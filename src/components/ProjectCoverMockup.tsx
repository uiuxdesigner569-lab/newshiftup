interface ProjectCoverMockupProps {
  image: string;
  title: string;
  label?: string;
}

/**
 * ProjectCoverMockup — poster-style cover for a project: brand gradient
 * backdrop, oversized ghost title, and the screenshot inside a laptop frame.
 */
export function ProjectCoverMockup({ image, title, label }: ProjectCoverMockupProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0A0A0A]">
      {/* brand gradient wash */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 8% 30%, #FF6B35 0%, rgba(255,107,53,0.35) 35%, transparent 62%), radial-gradient(110% 90% at 95% 90%, #713DAD 0%, rgba(113,61,173,0.35) 40%, transparent 70%)",
        }}
      />
      <div aria-hidden className="absolute inset-0 backdrop-blur-[60px]" />

      {/* oversized ghost title */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-[6%] select-none px-[6%] font-display font-black uppercase leading-[0.82] tracking-tighter text-white/85"
        style={{ fontSize: "clamp(1.5rem, 9cqw, 6rem)", containerType: "inline-size" }}
      >
        {title}
      </span>

      {/* laptop mockup */}
      <div className="absolute inset-x-[8%] bottom-[7%] top-[34%]">
        <div className="relative h-full w-full rounded-[10px] border border-white/15 bg-[#111] p-[6px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]">
          <div className="relative h-full w-full overflow-hidden rounded-[6px] bg-black">
            <img
              src={image}
              alt={title}
              draggable={false}
              className="h-full w-full select-none object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>
        </div>
        {/* laptop base */}
        <div className="mx-auto mt-[3px] h-[6px] w-[68%] rounded-b-[8px] bg-white/20" />
      </div>

      {label ? (
        <span className="absolute bottom-[3%] right-[6%] text-[9px] font-bold uppercase tracking-[0.3em] text-white/60">
          {label}
        </span>
      ) : null}
    </div>
  );
}
