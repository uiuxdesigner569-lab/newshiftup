import { useRef } from "react";
import { Link } from "@/lib/router-compat";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import {
  GraduationCap,
  Rocket,
  Building2,
  Wrench,
  Globe,
  Smartphone,
  Monitor,
  Wand2,
  TestTube2,
  Lightbulb,
  Boxes,
  Glasses,
  Brain,
} from "lucide-react";
import { Marquee } from "@/components/Marquee";
import { ArrowForward } from "@/components/DirectionalIcon";
import { useI18n } from "@/i18n";
import { splitWord } from "@/lib/textSplit";
import { useDirSign } from "@/lib/rtl";

/** Visual metadata only — copy is index-matched from the dictionary. */
const AUDIENCE_STYLES = [
  { id: "01", icon: GraduationCap, color: "#713DAD" },
  { id: "02", icon: Rocket, color: "#FF6B35" },
  { id: "03", icon: Building2, color: "#FFB100" },
  { id: "04", icon: Wrench, color: "#713DAD" },
];

const CORE_SERVICE_ICONS = [
  Globe,
  Smartphone,
  Monitor,
  Wand2,
  TestTube2,
  Lightbulb,
  Wrench,
  Glasses,
  Boxes,
  Brain,
];

export default function Services() {
  const { t, isRTL } = useI18n();
  const dirSign = useDirSign();
  const services = AUDIENCE_STYLES.map((style, i) => ({
    ...style,
    ...t.servicesPage.audiences[i],
  }));
  const CORE_SERVICES = CORE_SERVICE_ICONS.map((icon, i) => ({
    icon,
    ...t.servicesPage.core.items[i],
  }));
  const HERO_WORDS = t.servicesPage.heroWords;
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Char-split hero entrance
      const chars = gsap.utils.toArray<HTMLElement>(".hero-char");
      gsap.from(chars, {
        y: 80,
        opacity: 0,
        rotateX: -70,
        transformPerspective: 900,
        duration: 0.85,
        stagger: { each: 0.035, from: "start" },
        ease: "power4.out",
        delay: 0.1,
      });

      gsap.fromTo(
        ".hero-sub",
        { clipPath: "inset(0 0 100% 0)", y: 20 },
        { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.9, ease: "power3.out", delay: 0.6 },
      );

      // Service cards: 3D tilt on hover
      const cards = gsap.utils.toArray<HTMLElement>(".service-full-card");
      cards.forEach((card, i) => {
        // Entrance animation
        gsap.fromTo(
          card,
          { y: 80, opacity: 0, rotateY: i % 2 === 0 ? -20 : 20 },
          {
            y: 0,
            opacity: 1,
            rotateY: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 85%" },
          },
        );

        // Mousemove 3D tilt
        const onMove = (e: MouseEvent) => {
          const rect = card.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          gsap.to(card, {
            rotateY: x * 12,
            rotateX: -y * 8,
            transformPerspective: 1000,
            duration: 0.4,
            ease: "power2.out",
          });
          // Move the glow with cursor
          const glow = card.querySelector(".card-glow") as HTMLElement | null;
          if (glow) {
            gsap.to(glow, {
              x: (x + 0.5) * 100 + "%",
              y: (y + 0.5) * 100 + "%",
              duration: 0.4,
            });
          }
        };
        const onLeave = () => {
          gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
        };
        card.addEventListener("mousemove", onMove);
        card.addEventListener("mouseleave", onLeave);
      });

      // Deliverable items stagger
      gsap.utils.toArray<HTMLElement>(".deliverable-item").forEach((item) => {
        gsap.fromTo(
          item,
          { x: -20 * dirSign, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 90%" },
          },
        );
      });

      // Offer cards: staggered entrance
      gsap.utils.toArray<HTMLElement>(".offer-card").forEach((card) => {
        gsap.fromTo(
          card,
          { y: 48, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 92%" },
          },
        );
      });

      // Sticky headline: scroll-scrubbed progress bar
      gsap.fromTo(
        ".offer-progress-bar",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          transformOrigin: isRTL ? "right center" : "left center",
          scrollTrigger: {
            trigger: ".offer-section",
            start: "top center",
            end: "bottom bottom",
            scrub: 0.4,
          },
        },
      );

      // CTA section fade-up (no inline clipPath — element is visible by default)
      gsap.fromTo(
        ".cta-section",
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".cta-section", start: "top 90%" },
        },
      );
    },
    { scope: containerRef, dependencies: [isRTL] },
  );

  return (
    <div ref={containerRef} className="bg-[#050505] text-white min-h-screen pt-24">
      <Navigation />

      {/* Hero */}
      <section className="relative w-full overflow-x-clip overflow-y-hidden pt-32 pb-24">
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-[#713DAD] opacity-10 blur-[140px] animate-pulse"
            style={{ animationDuration: "4s" }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-[#FF6B35] opacity-10 blur-[140px] animate-pulse"
            style={{ animationDuration: "6s" }}
          />
        </div>
        <div className="container relative z-10 mx-auto box-border w-full max-w-5xl px-4 text-center sm:px-6 lg:px-20">
          <h1
            className="ar-display-clamp-lg mb-8 w-full max-w-full break-words font-black uppercase tracking-tighter leading-[0.85]"
            style={{ fontSize: "clamp(3.5rem, 10vw, 10rem)" }}
            aria-label={t.servicesPage.heroLabel}
          >
            {HERO_WORDS.map((word, wi) => (
              <span
                key={wi}
                className="ar-clip inline-block max-w-full overflow-hidden align-top me-[0.15em] last:me-0"
              >
                {splitWord(word, isRTL).map((chunk, ci) => (
                  <span
                    key={ci}
                    className={`hero-char inline-block ${wi === HERO_WORDS.length - 1 ? "text-gradient" : ""}`}
                    style={{ willChange: "transform, opacity" }}
                  >
                    {chunk}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p
            className="hero-sub text-xl md:text-2xl text-white/70 font-light"
            style={{ clipPath: "inset(0 0 100% 0)" }}
          >
            {t.servicesPage.heroSub}
          </p>
        </div>
      </section>

      {/* Marquee divider */}
      <div className="py-5 border-y border-white/5">
        <Marquee
          items={t.servicesPage.marquee}
          speed={50}
          direction="right"
          className="text-white/15 text-sm font-bold tracking-[0.2em] uppercase"
        />
      </div>

      {/* Services Grid */}
      <section className="py-20 container mx-auto px-6 lg:px-20">
        <div className="grid md:grid-cols-2 gap-8 md:gap-10">
          {services.map((s, i) => (
            <div
              key={i}
              className="service-full-card glass-card rounded-3xl p-10 relative overflow-hidden group"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Moving cursor glow */}
              <div
                className="card-glow absolute w-48 h-48 rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle, ${s.color}20 0%, transparent 70%)`,
                  transform: "translate(-50%, -50%)",
                  top: "50%",
                  left: "50%",
                }}
              />

              <div className="absolute -end-8 -top-8 text-[120px] font-black opacity-[0.03] select-none pointer-events-none leading-none">
                {s.id}
              </div>
              <div
                className="absolute top-0 start-0 w-0 h-[2px] transition-all duration-700 group-hover:w-full"
                style={{
                  background: `linear-gradient(${isRTL ? "270deg" : "90deg"}, ${s.color}, transparent)`,
                }}
              />
              <div
                className="absolute bottom-0 end-0 w-0 h-[2px] transition-all duration-700 group-hover:w-full"
                style={{
                  background: `linear-gradient(${isRTL ? "90deg" : "270deg"}, ${s.color}, transparent)`,
                }}
              />

              <div className="mb-8 inline-flex p-4 rounded-2xl bg-white/5 group-hover:bg-white/10 transition-all duration-300 group-hover:scale-110">
                <s.icon
                  className="w-10 h-10 transition-colors duration-300"
                  style={{ color: s.color }}
                />
              </div>

              <h2 className="text-3xl font-bold mb-4">{s.name}</h2>
              <p className="text-white/60 text-lg mb-8 leading-relaxed">{s.desc}</p>

              <div className="mb-10">
                <h4 className="text-sm font-bold uppercase tracking-wider text-white/40 mb-4">
                  {t.servicesPage.deliverablesLabel}
                </h4>
                <ul className="space-y-3">
                  {s.deliverables.map((d, di) => (
                    <li key={di} className="deliverable-item flex items-center gap-3 text-white/80">
                      <div
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 font-semibold transition-colors group/link mt-auto"
                style={{ color: s.color }}
              >
                {s.ctaText}
                <ArrowForward className="w-5 h-5 group-hover/link:translate-x-2 rtl:group-hover/link:-translate-x-2 transition-transform duration-300" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Our Core Services — asymmetric editorial index */}
      <section className="offer-section relative [overflow:clip] border-y border-border bg-card/20 py-24 md:py-32">
        <div className="container mx-auto px-6 lg:px-20">
          <div className="grid items-start gap-16 lg:grid-cols-[minmax(16rem,0.7fr)_minmax(0,1.8fr)] lg:gap-20">
            <header className="lg:sticky lg:top-32 lg:self-start lg:max-h-[calc(100vh-8rem)]">
              <div className="mb-7 flex items-center gap-3 text-accent">
                <span className="h-px w-10 bg-current" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.4em]">
                  {t.servicesPage.core.eyebrow}
                </span>
              </div>

              <h2 className="mb-7 text-5xl font-black leading-[0.92] tracking-tighter md:text-7xl">
                <span className="block">{t.servicesPage.core.headingTop}</span>
                <span className="text-gradient block">{t.servicesPage.core.headingBottom}</span>
              </h2>

              <p className="max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">
                {t.servicesPage.core.lede}
              </p>

              <div className="offer-count mt-12 grid max-w-sm grid-cols-[auto_1fr] items-end gap-5 border-t border-border pt-6">
                <span className="text-7xl font-black leading-none text-foreground/10" dir="ltr">
                  10
                </span>
                <div className="pb-2">
                  <span className="mb-3 block h-px w-full bg-border" aria-hidden="true">
                    <span className="offer-progress-bar block h-full origin-start bg-primary" />
                  </span>
                  <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    {t.servicesPage.core.countLabel}
                  </span>
                </div>
              </div>
            </header>

            <ol className="border-t border-border">
              {CORE_SERVICES.map((c, i) => {
                const accentClasses = [
                  "text-primary border-primary/30 bg-primary/10",
                  "text-accent border-accent/30 bg-accent/10",
                  "text-foreground border-foreground/20 bg-foreground/5",
                ][i % 3];

                return (
                  <li
                    key={i}
                    className={`offer-card group relative border-b border-border py-8 transition-[padding,background-color] duration-500 hover:bg-card/70 md:py-10 ${i % 2 === 1 ? "lg:ms-16" : ""}`}
                  >
                    <span
                      className="absolute inset-y-0 start-0 w-px origin-top scale-y-0 bg-accent transition-transform duration-500 group-hover:scale-y-100"
                      aria-hidden="true"
                    />

                    <div className="grid grid-cols-[3.5rem_1fr] gap-4 px-3 md:grid-cols-[5rem_minmax(12rem,0.75fr)_minmax(14rem,1fr)] md:items-center md:gap-8 md:px-6 lg:px-20">
                      <span
                        className="self-start font-mono text-xs tracking-widest text-muted-foreground transition-colors duration-300 group-hover:text-foreground md:self-center"
                        dir="ltr"
                      >
                        / {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="flex items-center gap-4">
                        <span
                          className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110 ${accentClasses}`}
                        >
                          <c.icon className="size-4" aria-hidden="true" />
                        </span>
                        <h3 className="text-xl font-bold tracking-tight transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 md:text-2xl">
                          {c.name}
                        </h3>
                      </div>

                      <p className="col-start-2 mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:col-start-3 md:mt-0 md:text-base">
                        {c.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section py-32 text-center container mx-auto px-6 lg:px-20">
        <h2 className="text-4xl md:text-5xl font-bold mb-10 tracking-tighter">
          {t.servicesPage.finalCta.heading}
        </h2>
        <Link href="/contact" data-cursor-grow="" className="cta-button px-8 text-lg font-bold">
          {t.servicesPage.finalCta.button} <ArrowForward className="w-5 h-5" />
        </Link>
      </section>

      <Footer />
    </div>
  );
}
