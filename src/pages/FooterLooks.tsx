import type { ReactNode } from "react";
import { useI18n } from "@/i18n";
import { NC_CSS, PURPLE } from "@/sections/home-new/shared";
import { FooterKeycaps } from "@/sections/footer-looks/Keycaps";
import { FooterPunchCard } from "@/sections/footer-looks/PunchCard";
import { FooterReceipt } from "@/sections/footer-looks/Receipt";
import { FooterGitGraph } from "@/sections/footer-looks/GitGraph";
import { FooterStickyBoard } from "@/sections/footer-looks/StickyBoard";

/**
 * Five footer ideas on one page, each at full width as it would sit at the bottom of the site. A bar at the
 * top jumps between them and switches the language. Not linked from the site.
 */

const LOOKS: {
  id: string;
  en: string;
  ar: string;
  note: { en: string; ar: string };
  el: () => ReactNode;
}[] = [
  {
    id: "keyboard",
    en: "Press Shift",
    ar: "اضغط Shift",
    note: {
      en: "A mechanical keyboard. Hold Shift and the brand shifts up.",
      ar: "كيبورد ميكانيكي. دوس Shift والبراند يطلع لفوق.",
    },
    el: () => <FooterKeycaps />,
  },
  {
    id: "punch-card",
    en: "Punch card",
    ar: "الكارت المخرّم",
    note: {
      en: "The brand line punched into a real IBM program card.",
      ar: "جملة البراند متخرّمة في كارت برمجة IBM حقيقي.",
    },
    el: () => <FooterPunchCard />,
  },
  {
    id: "receipt",
    en: "Receipt",
    ar: "إيصال الطابعة",
    note: {
      en: "A thermal printer prints the footer as terminal output.",
      ar: "طابعة بتطبع الفوتر كأنه ناتج أوامر في التيرمينال.",
    },
    el: () => <FooterReceipt />,
  },
  {
    id: "git",
    en: "Merge your idea",
    ar: "Merge لفكرتك",
    note: {
      en: "The site's git history. Your idea is the branch that merges next.",
      ar: "تاريخ الموقع على git، وفكرتك هي الـ branch اللي عليها الدور.",
    },
    el: () => <FooterGitGraph />,
  },
  {
    id: "board",
    en: "Sprint board",
    ar: "بورد المهام",
    note: {
      en: "A task board of taped sticky notes you can drag around.",
      ar: "بورد مهام بورق لاصق تقدر تحرّكه.",
    },
    el: () => <FooterStickyBoard />,
  },
];

export default function FooterLooks() {
  const { lang, setLang } = useI18n();
  const ar = lang === "ar";
  return (
    <main className="nc min-h-screen bg-black text-white">
      <style>{NC_CSS}</style>
      <nav className="sticky top-0 z-50 flex items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-white/10 bg-black/85 px-4 py-3 backdrop-blur md:px-8">
        <span className="nc-mono me-3 text-[11px] uppercase tracking-[.08em] text-white/60">
          {ar ? "أفكار الفوتر" : "Footer ideas"}
        </span>
        {LOOKS.map((l, i) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-sm transition-colors hover:bg-white/20"
          >
            <span className="nc-mono me-1.5 text-white/50">0{i + 1}</span>
            {ar ? l.ar : l.en}
          </a>
        ))}
        <button
          type="button"
          onClick={() => setLang(ar ? "en" : "ar")}
          className="ms-auto shrink-0 rounded-full px-3 py-1.5 text-sm font-medium"
          style={{ background: PURPLE }}
        >
          {ar ? "EN" : "AR"}
        </button>
      </nav>
      {LOOKS.map((l, i) => (
        <section key={l.id} id={l.id} className="scroll-mt-16">
          <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 pb-5 pt-16 md:px-8">
            <span className="nc-mono text-sm text-white/45">0{i + 1}</span>
            <h2 className="text-2xl font-medium tracking-tight md:text-3xl">{ar ? l.ar : l.en}</h2>
            <p className="text-sm text-white/60">{ar ? l.note.ar : l.note.en}</p>
          </header>
          {l.el()}
        </section>
      ))}
    </main>
  );
}
