import { Download } from "lucide-react";
import { useI18n } from "@/i18n";

export function CaseStudiesHero() {
  const { t } = useI18n();
  const c = t.caseStudiesPage;

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#050505] py-24 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[12%] top-[18%] h-[40rem] w-[40rem] rounded-full blur-[125px] opacity-[0.42]"
        style={{
          background:
            "radial-gradient(circle, rgba(113, 61, 173, 0.82) 0%, rgba(113, 61, 173, 0.28) 42%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-[24%] h-[36rem] w-[36rem] rounded-full blur-[120px] opacity-[0.34]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 107, 53, 0.75) 0%, rgba(255, 107, 53, 0.24) 44%, transparent 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "linear-gradient(to bottom, black, transparent 78%)",
          WebkitMaskImage: "linear-gradient(to bottom, black, transparent 78%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-px w-48 -translate-x-1/2 bg-[#2b184c]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[14%] top-1/3 h-2 w-2 rounded-full bg-[#ff6b35]"
      />

      <div className="container relative z-10 mx-auto max-w-5xl px-6 text-center lg:px-20">
        <div className="mb-8 inline-flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b35]" />
          <span className="text-[0.7rem] font-bold uppercase tracking-[0.42em] text-white/55">
            {c.heroEyebrow}
          </span>
        </div>

        <h1 className="font-black uppercase leading-[0.88] tracking-[-0.055em] text-white">
          <span className="block text-[clamp(3.5rem,13vw,10rem)]">{c.heroTitleA}</span>
          <span className="block text-[clamp(3.5rem,13vw,10rem)] text-[#ff6b35]">
            {c.heroTitleB}
          </span>
        </h1>

        <div className="mx-auto mt-8 max-w-3xl space-y-4 text-balance">
          <p className="text-lg font-light leading-relaxed text-white/80 md:text-xl">{c.heroP1}</p>
          <p className="text-sm font-light leading-relaxed text-white/50 md:text-base">
            {c.heroP2}
          </p>
        </div>

        <a
          href="/portfolio/shift-up-full-portfolio.pdf"
          download
          aria-label={c.heroCtaAria}
          className="cta-button mt-9 px-6 text-sm font-bold"
        >
          {c.heroCta}
          <Download className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
