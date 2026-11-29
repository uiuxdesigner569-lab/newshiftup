/**
 * Splitting helpers for the staggered headline animations.
 *
 * Latin text is split per character so each glyph can animate independently.
 * Arabic must NOT be: its letters are cursive and change shape depending on
 * their neighbours, so wrapping each one in its own inline-block renders the
 * isolated forms (م ر ح ب ا instead of مرحبا) and the word becomes unreadable.
 *
 * `splitUnits` therefore returns per-word groups of animatable chunks:
 *   LTR  "NOT JUST" → [["N","O","T"], ["J","U","S","T"]]
 *   RTL  "ليس مجرّد" → [["ليس"], ["مجرّد"]]
 *
 * Call sites keep their existing `.hero-char` class on each chunk, so every
 * GSAP selector and stagger continues to work untouched — only the number of
 * animated units changes.
 */
export function splitUnits(text: string, isRTL: boolean): string[][] {
  const words = text.split(" ").filter((word) => word.length > 0);
  return isRTL ? words.map((word) => [word]) : words.map((word) => [...word]);
}

/** Splits a single word into animatable chunks under the same rule. */
export function splitWord(word: string, isRTL: boolean): string[] {
  return isRTL ? [word] : [...word];
}

/** Latin glyphs for the text-scramble effect. */
export const SCRAMBLE_LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";

/**
 * Arabic glyphs for the scramble effect — isolated letterforms only, so the
 * intermediate frames read as Arabic noise rather than mojibake. Excludes
 * characters that would try to join with a neighbour mid-scramble.
 */
export const SCRAMBLE_ARABIC = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي٠١٢٣٤٥٦٧٨٩";

export const scrambleCharsFor = (isRTL: boolean): string =>
  isRTL ? SCRAMBLE_ARABIC : SCRAMBLE_LATIN;
