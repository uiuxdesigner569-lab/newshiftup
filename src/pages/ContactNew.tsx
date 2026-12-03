import { useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n";
import { SOCIALS } from "@/components/SocialLinks";
import { BriefForm } from "@/sections/contact/Forms";
import { Faq } from "@/sections/home-new/sections";
import { CountUp, Crumbs, Shell } from "@/sections/home-new/Shell";
import { ORANGE, SectionTag, Split, WHATSAPP, gsap, pad2, prefersReduced, to, useCopy, useEntrance, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Start a project. The brief is a plain form with a work order printing itself beside it
 * (sections/contact/Forms), under a reply-time badge; then the direct lines (email, WhatsApp, location,
 * socials) and the questions people ask before they write.
 */

const WORDS = {
  en: { tag: "Start a project", directTag: "Direct lines", directTitle: "Or skip the form and talk to us.", whatsappLabel: "WhatsApp", chat: "Chat", write: "Write" },
  ar: { tag: "ابدأ مشروعك", directTag: "خطوط مباشرة", directTitle: "أو تجاوز النموذج وتحدّث إلينا.", whatsappLabel: "واتساب", chat: "ابدأ المحادثة", write: "راسلنا" },
};

const PHONE = "+20 100 011 5851";

/** One direct line: a wide row that a dark sheet sweeps up behind when the mouse comes over it. */
function Line({ n, label, children, end }: { n: number; label: string; children: ReactNode; end?: ReactNode }) {
  const sheet = useRef<HTMLSpanElement>(null);
  const [hot, setHot] = useState(false);
  const sweep = (on: boolean) => {
    setHot(on);
    gsap.to(sheet.current, { scaleY: on ? 1 : 0, duration: prefersReduced() ? 0 : on ? 0.5 : 0.35, ease: on ? "ncOut" : "power2.in", overwrite: true });
  };
  return (
    <li data-reveal="side" onPointerEnter={(e) => { if (e.pointerType === "mouse") sweep(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") sweep(false); }}
      className={`relative border-t transition-colors duration-200 ${hot ? "text-white" : ""}`} style={{ borderColor: "var(--nc-hair)" }}>
      <span ref={sheet} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ transform: "scaleY(0)", transformOrigin: "50% 100%" }} />
      <div className="relative grid grid-cols-[2.2rem_1fr] items-center gap-x-3 gap-y-2 px-1 py-6 md:grid-cols-[3.2rem_10rem_1fr_auto] md:gap-x-6 md:px-5 md:py-8">
        <span dir="ltr" className="nc-mono text-[11px] opacity-45 md:text-xs">{pad2(n)}</span>
        <span className="nc-mono text-[10px] font-medium uppercase opacity-55 md:text-[11px]">{label}</span>
        <div className="nc-tight col-span-2 min-w-0 text-[clamp(1.35rem,3.3vw,3.1rem)] font-medium leading-[1.12] md:col-span-1">{children}</div>
        {end && <div className="col-span-2 flex flex-wrap items-center gap-2 md:col-span-1 md:justify-end">{end}</div>}
      </div>
    </li>
  );
}

function Body() {
  const { t, isRTL, lang } = useI18n();
  const c = useCopy();
  const k = t.contact;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  useReveal(root);

  // The reply-time badge bobs, and the ring around it keeps turning.
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.to("[data-ring]", { rotation: 360, duration: 26, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
    gsap.to("[data-bob]", { y: -8, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }, { scope: root });
  // Arrival: the trail, the tag and the badge; the form brings its own entrance.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-tag]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.15)
      .fromTo("[data-badge]", { autoAlpha: 0, scale: 0, rotation: -60 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.6)" }, 0.5);
  });

  const copy = () => { void navigator.clipboard?.writeText(k.info.emailValue).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => {}); };
  const chip = "nc-mono flex h-10 cursor-pointer items-center gap-2 !rounded-full border border-current px-4 text-[11px] font-medium uppercase transition-[background-color,color,border-color] duration-200 hover:border-transparent hover:bg-[#FF6B35] hover:text-[#0a0a0a]";

  return (
    <div ref={root}>
      <section id="brief" className="relative z-10 overflow-x-clip px-5 pb-16 pt-28 md:px-12 md:pb-24 md:pt-36">
        <div className="relative mx-auto max-w-[1400px]">
          {/* Reply time, as a badge pinned to the corner */}
          <div data-in="" data-badge="" className="absolute end-1.5 top-0 z-10 w-[clamp(88px,10.5vw,150px)] md:-top-4 md:end-0">
            <div data-bob="" className="nc-keep relative flex aspect-square items-center justify-center rounded-full text-black" style={{ background: ORANGE, rotate: isRTL ? "-9deg" : "9deg" }}>
              <svg data-ring="" viewBox="0 0 100 100" aria-hidden="true" className="absolute -inset-[9%] h-[118%] w-[118%]"><circle cx="50" cy="50" r="48.5" fill="none" strokeWidth="0.9" strokeDasharray="1.4 3.2" style={{ stroke: "var(--nc-ink)" }} /></svg>
              <p className="text-center leading-none">
                <span className="nc-mono block text-[7px] font-medium uppercase md:text-[9px]">{k.info.responseLabel}</span>
                <CountUp value={24} className="nc-tight my-0.5 block text-[clamp(2.1rem,4.3vw,4rem)] font-semibold leading-[0.9]" style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.06em", fontVariantNumeric: "tabular-nums" }} />
                <span className="nc-mono block text-[8px] font-medium uppercase md:text-[10px]">{c.hours}</span>
              </p>
            </div>
          </div>

          <div className="pe-[clamp(100px,12vw,170px)]">
            <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: t.nav.contact }]} />
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <span data-in="" data-tag="" className="nc-keep nc-mono inline-flex items-center rounded-full px-3.5 py-2 text-[11px] font-medium uppercase text-white md:text-xs" style={{ background: ORANGE }}>{w.tag}</span>
            </div>
          </div>

          <BriefForm />
        </div>
      </section>

      {/* Direct lines */}
      <section className="relative z-10 px-5 pb-12 pt-6 md:px-12 md:pb-20 md:pt-10">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div>
              <div data-reveal="pop" className="inline-block"><SectionTag n={1}>{w.directTag}</SectionTag></div>
              <Split className="nc-tight mt-5 max-w-[14em] text-[clamp(2rem,4.8vw,4.6rem)] font-medium leading-[1.04]">{w.directTitle}</Split>
            </div>
            <p data-reveal="" className="nc-mono flex items-center gap-2.5 pb-2 text-[10px] font-medium uppercase text-black/60 md:text-[11px]">
              <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#25D366]" /></span>
              {k.info.available}
            </p>
          </div>
          <ul className="mt-8 border-b md:mt-12" style={{ borderColor: "var(--nc-hair)" }}>
            <Line n={1} label={k.info.emailLabel} end={<><button type="button" onClick={copy} aria-live="polite" className={chip}>{copied ? c.copied : c.copy}</button><a href={`mailto:${k.info.emailValue}`} className={chip}>{w.write}</a></>}>
              <a dir="ltr" href={`mailto:${k.info.emailValue}`} className="block cursor-pointer break-all text-start">{k.info.emailValue}</a>
            </Line>
            <Line n={2} label={w.whatsappLabel} end={<a href={WHATSAPP} target="_blank" rel="noreferrer" className={chip}><span className="h-2 w-2 rounded-full bg-[#25D366]" />{w.chat}</a>}>
              <a dir="ltr" href={WHATSAPP} target="_blank" rel="noreferrer" className="nc-latin block cursor-pointer text-start" style={{ fontVariantNumeric: "tabular-nums" }}>{PHONE}</a>
            </Line>
            <Line n={3} label={k.info.locationLabel}>{k.info.locationValue}</Line>
            <Line n={4} label={k.info.socials}>
              <span dir="ltr" className="nc-latin flex flex-wrap gap-x-[0.7em] gap-y-1 text-[max(0.62em,1.05rem)] leading-[1.3]">
                {SOCIALS.map(({ href, label }) => <a key={label} href={href} target="_blank" rel="noreferrer" className="cursor-pointer underline decoration-transparent decoration-2 underline-offset-[0.18em] transition-[text-decoration-color] duration-200 hover:decoration-[#FF6B35]">{label}</a>)}
              </span>
            </Line>
          </ul>
        </div>
      </section>

      <Faq n={2} askHref="#brief" />
    </div>
  );
}

export default function ContactNew() {
  return <Shell reach={3} scene="contact"><Body /></Shell>;
}
