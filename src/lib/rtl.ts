import { useI18n } from "@/i18n";

/**
 * Sign multiplier for horizontal GSAP tweens.
 *
 * Animations written as `x: 40` mean "come in from the trailing edge" in LTR.
 * Multiplying by this keeps that intent in RTL: `x: 40 * dirSign`.
 *
 * The routed tree is keyed on `lang` in App.tsx, so components remount on a
 * language change and read the correct sign at mount — no dependency-array
 * juggling needed at the call sites.
 */
export function useDirSign(): 1 | -1 {
  return useI18n().isRTL ? -1 : 1;
}

/** `transformOrigin` for bars that grow from the reading-start edge. */
export function startOrigin(isRTL: boolean): string {
  return isRTL ? "right center" : "left center";
}

/**
 * Mirrors a horizontal percentage stop in a CSS gradient.
 * `at 60% 45%` in LTR should read `at 40% 45%` in RTL.
 */
export function mirrorX(percent: number, isRTL: boolean): number {
  return isRTL ? 100 - percent : percent;
}
