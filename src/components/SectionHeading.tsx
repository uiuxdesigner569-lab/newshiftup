interface SectionHeadingProps {
  /** Small label above the heading, such as "What we build". */
  eyebrow: string;
  /** Part of the heading that stays neutral. */
  lead: string;
  /** Emphasized part rendered in the single brand accent. */
  accent: string;
  /** Optional supporting line under the heading. */
  supporting?: string;
  align?: "start" | "center";
  className?: string;
  /** Heading scale. "lg" is the largest editorial size. */
  size?: "lg" | "md" | "sm";
}

const SIZE_CLASSES: Record<"lg" | "md" | "sm", string> = {
  lg: "text-[clamp(32px,7vw,48px)] md:text-[clamp(40px,4.5vw,56px)]",
  md: "text-[clamp(30px,6vw,40px)] md:text-[clamp(36px,3.6vw,48px)]",
  sm: "text-[clamp(28px,5vw,32px)] md:text-[clamp(30px,2.6vw,40px)]",
};

/** A restrained heading system with one accent colour and no decorative animation. */
export function SectionHeading({
  eyebrow,
  lead,
  accent,
  supporting,
  align = "start",
  className = "",
  size = "lg",
}: SectionHeadingProps) {
  return (
    <div
      className={`${align === "center" ? "flex flex-col items-center text-center" : ""} ${className}`}
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="h-px w-8 bg-[#FF6B35]" aria-hidden="true" />
        <span className="text-[10px] font-bold tracking-[0.28em] text-white/45 md:text-[11px]">
          {eyebrow}
        </span>
      </div>

      <h2
        className={`font-black tracking-[-0.03em] leading-[0.95] text-white ${SIZE_CLASSES[size]}`}
      >
        {lead} <span className="text-[#FF6B35]">{accent}</span>
      </h2>

      {supporting && (
        <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-white/55 md:text-lg">
          {supporting}
        </p>
      )}
    </div>
  );
}
