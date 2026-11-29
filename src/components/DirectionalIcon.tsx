import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowUpLeft,
  ChevronRight,
  ChevronLeft,
  type LucideProps,
} from "lucide-react";
import { forwardRef } from "react";
import { useI18n } from "@/i18n";

/**
 * Direction-aware arrow icons.
 *
 * These swap to the genuinely mirrored Lucide glyph rather than applying
 * `transform: scaleX(-1)`, so stroke caps, joins and optical weight stay
 * correct instead of being reflected. Non-directional icons (the logo, Mail,
 * Globe, Brain, …) are untouched — only navigational arrows adapt.
 *
 * "Forward" = along the reading direction (→ in LTR, ← in RTL).
 * "Back"    = against it.
 */

export const ArrowForward = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  const { isRTL } = useI18n();
  const Icon = isRTL ? ArrowLeft : ArrowRight;
  return <Icon ref={ref} {...props} />;
});
ArrowForward.displayName = "ArrowForward";

export const ArrowBack = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  const { isRTL } = useI18n();
  const Icon = isRTL ? ArrowRight : ArrowLeft;
  return <Icon ref={ref} {...props} />;
});
ArrowBack.displayName = "ArrowBack";

/** The diagonal "open / go to" arrow used on cards and outbound links. */
export const ArrowDiagonal = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  const { isRTL } = useI18n();
  const Icon = isRTL ? ArrowUpLeft : ArrowUpRight;
  return <Icon ref={ref} {...props} />;
});
ArrowDiagonal.displayName = "ArrowDiagonal";

export const ChevronForward = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  const { isRTL } = useI18n();
  const Icon = isRTL ? ChevronLeft : ChevronRight;
  return <Icon ref={ref} {...props} />;
});
ChevronForward.displayName = "ChevronForward";

export const ChevronBack = forwardRef<SVGSVGElement, LucideProps>((props, ref) => {
  const { isRTL } = useI18n();
  const Icon = isRTL ? ChevronRight : ChevronLeft;
  return <Icon ref={ref} {...props} />;
});
ChevronBack.displayName = "ChevronBack";
