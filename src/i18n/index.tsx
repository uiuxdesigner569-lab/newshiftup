import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { en, type Dictionary } from "./en";
import { ar } from "./ar";

export type Lang = "en" | "ar";
export type Dir = "ltr" | "rtl";

export const STORAGE_KEY = "shiftup:lang";
export const DEFAULT_LANG: Lang = "en";

const DICTIONARIES: Record<Lang, Dictionary> = { en, ar };

export const dirFor = (lang: Lang): Dir => (lang === "ar" ? "rtl" : "ltr");

const isLang = (value: unknown): value is Lang => value === "en" || value === "ar";

/** Reads the persisted language. Mirrors the inline bootstrap script in index.html. */
export function readStoredLang(): Lang {
  if (typeof window === "undefined") return DEFAULT_LANG;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isLang(stored) ? stored : DEFAULT_LANG;
  } catch {
    // Private-mode / blocked storage — fall back rather than crash the app.
    return DEFAULT_LANG;
  }
}

interface I18nValue {
  lang: Lang;
  dir: Dir;
  isRTL: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  /** The resolved dictionary — access it directly, e.g. `t.hero.sub`. */
  t: Dictionary;
}

const I18nContext = createContext<I18nValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Always start from DEFAULT_LANG so the client's first render matches SSR;
  // the persisted language is applied right after hydration.
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const stored = readStoredLang();
    setLangState((prev) => (prev === stored ? prev : stored));
  }, []);

  const dir = dirFor(lang);

  // Keep <html lang>/<html dir> in sync with state.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;
  }, [lang, dir]);

  // Persistence happens on explicit user choice only, so the post-hydration
  // restore above can never overwrite the stored value with the default.
  const persist = (next: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Best-effort; the session still works without persistence.
    }
  };

  const setLang = useCallback((next: Lang) => {
    persist(next);
    setLangState(next);
  }, []);
  const toggleLang = useCallback(
    () =>
      setLangState((prev) => {
        const next: Lang = prev === "en" ? "ar" : "en";
        persist(next);
        return next;
      }),
    [],
  );

  const value = useMemo<I18nValue>(
    () => ({ lang, dir, isRTL: dir === "rtl", setLang, toggleLang, t: DICTIONARIES[lang] }),
    [lang, dir, setLang, toggleLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <LanguageProvider>");
  return ctx;
}

/**
 * Fills `{name}`-style placeholders in a dictionary string.
 * `interpolate(t.projects.projectCount, { count: 4 })` → "4 projects"
 */
export function interpolate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
