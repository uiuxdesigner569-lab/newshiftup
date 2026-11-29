import React from "react";

interface SplitTextProps {
  text: string;
  className?: string;
  charClassName?: string;
  wordClassName?: string;
  by?: "chars" | "words";
  tag?: keyof React.JSX.IntrinsicElements;
  "aria-label"?: string;
}

export function SplitText({
  text,
  className = "",
  charClassName = "char",
  wordClassName = "word",
  by = "chars",
  tag = "span",
  "aria-label": ariaLabel,
}: SplitTextProps) {
  const Tag = tag as unknown as React.FC<React.HTMLAttributes<HTMLElement>>;

  if (by === "words") {
    return (
      <Tag className={className} aria-label={ariaLabel ?? text}>
        {text.split(" ").map((word, wi) => (
          <span key={wi} className={`ar-clip ${wordClassName} inline-block overflow-hidden`}>
            <span className="inline-block">{word}</span>
            {wi < text.split(" ").length - 1 && "\u00A0"}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className={className} aria-label={ariaLabel ?? text}>
      {text.split("").map((char, ci) => (
        <span
          key={ci}
          className={`${charClassName} inline-block`}
          style={{ willChange: "transform, opacity" }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </Tag>
  );
}
