import { useState } from "react";
import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export function HomeFaqSection() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative bg-[#050505] py-24 md:py-32" data-testid="section-home-faq">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#713DAD]/40 to-transparent" />

      <div className="container mx-auto px-6 lg:px-20 grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 items-start">
        {/* Sticky heading column */}
        <div className="self-start lg:sticky lg:top-28">
          <SectionHeading eyebrow={t.headings.faq.eyebrow} lead={t.headings.faq.lead} accent={t.headings.faq.accent} size="md" />
          <p className="mt-6 max-w-sm text-base md:text-lg text-white/50 leading-relaxed">
            {t.headings.faq.supporting}
          </p>
        </div>

        {/* Editorial question list */}
        <div className="min-w-0 border-t border-white/10">
          {t.contact.faq.items.map(({ q, a }, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="group relative border-b border-white/10">
                <button
                  type="button"
                  data-cursor-grow=""
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-start gap-5 py-6 text-start md:py-7"
                >
                  <span className="mt-1.5 shrink-0 font-mono text-[11px] font-bold tracking-[0.2em] text-white/25">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-xl md:text-2xl font-bold leading-snug tracking-tight transition-colors duration-300",
                      isOpen ? "text-white" : "text-white/75 group-hover:text-white",
                    )}
                  >
                    {q}
                  </span>
                  <span
                    className={cn(
                      "mt-1 shrink-0 transition-transform duration-300",
                      isOpen ? "rotate-45 text-[#713DAD]" : "text-white/35 group-hover:text-white/70",
                    )}
                  >
                    <Plus className="h-5 w-5" />
                  </span>
                </button>

                <div
                  className={cn(
                    "grid transition-all duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="pb-7 ps-9 pe-10 text-[15px] md:text-base leading-relaxed text-white/55 max-w-2xl">
                      {a}
                    </p>
                  </div>
                </div>

                {/* Gradient underline on the open item */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -bottom-px inset-x-0 h-px origin-left transition-transform duration-500",
                    isOpen ? "scale-x-100" : "scale-x-0",
                  )}
                  style={{ background: "linear-gradient(90deg,#713DAD,#713DAD)" }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
