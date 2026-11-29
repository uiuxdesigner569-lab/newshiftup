import { useI18n, type Lang } from "@/i18n";

const OPTIONS: { code: Lang; key: "en" | "ar" }[] = [
  { code: "en", key: "en" },
  { code: "ar", key: "ar" },
];

/**
 * Compact segmented language control. The active language uses the shared Shift Up
 * purple treatment so the control is legible without competing with the navigation.
 */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.lang.switchTo}
      className={`inline-flex items-center gap-1 rounded-[32px] border border-white/15 bg-[#08070b]/90 p-1 backdrop-blur-sm ${className}`}
    >
      {OPTIONS.map(({ code, key }) => {
        const isActive = lang === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            onClick={() => setLang(code)}
            aria-pressed={isActive}
            data-cursor-grow=""
            className={`flex h-8 min-w-10 items-center justify-center rounded-[28px] px-3 text-[0.68rem] font-bold uppercase tracking-[0.12em] leading-none transition-all duration-200 ${
              isActive
                ? "bg-gradient-to-r from-[#2B184C] to-[#3D136C] text-white shadow-[0_6px_18px_rgba(43,24,76,0.35)]"
                : "text-white/45 hover:bg-white/[0.08] hover:text-white"
            }`}
          >
            {t.lang[key]}
          </button>
        );
      })}
    </div>
  );
}
