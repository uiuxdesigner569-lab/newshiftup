import { useRef, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { SocialLinks } from "@/components/SocialLinks";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo } from "react";
import { useI18n } from "@/i18n";
import type { Dictionary } from "@/i18n/en";
import { splitWord } from "@/lib/textSplit";
import { useDirSign } from "@/lib/rtl";
import { SectionHeading } from "@/components/SectionHeading";
import { submitContactForm } from "@/lib/contact";

/**
 * Built per language so validation messages are translated. The field names
 * and the values they carry are unchanged, so the /api/contact payload shape
 * is identical in both languages.
 */
const makeFormSchema = (v: Dictionary["contact"]["validation"]) =>
  z.object({
    name: z.string().min(2, v.name),
    email: z.string().email(v.email),
    company: z.string().optional(),
    service: z.string().min(1, v.service),
    details: z.string().min(10, v.details),
  });

type FormValues = z.infer<ReturnType<typeof makeFormSchema>>;

export default function Contact() {
  const { t, isRTL } = useI18n();
  const dirSign = useDirSign();
  const HERO_PHRASE = t.contact.heroPhrase;
  const containerRef = useRef<HTMLDivElement>(null);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const blob3Ref = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const [submitting, setSubmitting] = useState(false);

  const faqWords = t.contact.faq.heading.trim().split(" ");
  const faqAccent = faqWords.length > 1 ? faqWords[faqWords.length - 1] : "";
  const faqLead = faqWords.length > 1 ? faqWords.slice(0, -1).join(" ") : t.contact.faq.heading;

  const formSchema = useMemo(() => makeFormSchema(t.contact.validation), [t]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", company: "", service: "", details: "" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const res = await submitContactForm(values);
      if (res.ok) {
        toast({ title: t.contact.toast.successTitle, description: t.contact.toast.successBody });
        form.reset();
      } else {
        toast({
          title: t.contact.toast.errorTitle,
          description: t.contact.toast.errorBody,
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: t.contact.toast.errorTitle,
        description: t.contact.toast.networkBody,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  // Morphing animated blobs
  useEffect(() => {
    const blobs = [blob1Ref.current, blob2Ref.current, blob3Ref.current];
    blobs.forEach((blob, i) => {
      if (!blob) return;
      gsap.to(blob, {
        x: `random(-60, 60)`,
        y: `random(-60, 60)`,
        scale: `random(0.8, 1.3)`,
        duration: `random(6, 10)`,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: i * 1.5,
      });
    });
  }, []);

  useGSAP(
    () => {
      // Hero chars
      const chars = gsap.utils.toArray<HTMLElement>(".hero-char");
      gsap.from(chars, {
        y: 70,
        opacity: 0,
        rotateX: -50,
        transformPerspective: 800,
        duration: 0.75,
        stagger: { each: 0.025, from: "start" },
        ease: "power4.out",
        delay: 0.1,
      });

      // Sub clip-path
      gsap.fromTo(
        ".hero-sub",
        { clipPath: "inset(0 0 100% 0)", y: 20 },
        { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.9, ease: "power3.out", delay: 0.7 },
      );

      // Form: wave in
      const formItems = gsap.utils.toArray<HTMLElement>(".form-item");
      formItems.forEach((item, i) => {
        gsap.fromTo(
          item,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 88%" },
            delay: i * 0.05,
          },
        );
      });

      // Info items slide from right
      gsap.from(".info-item", {
        scrollTrigger: { trigger: ".contact-grid", start: "top 75%" },
        x: 50 * dirSign,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.2,
      });

      // FAQ clip-path reveals
      gsap.utils.toArray<HTMLElement>(".faq-item").forEach((item) => {
        gsap.fromTo(
          item,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 90%" },
          },
        );
      });
    },
    { scope: containerRef },
  );

  // Magnetic submit button — separate effect so return is always defined
  useEffect(() => {
    const btn = submitBtnRef.current;
    if (!btn) return;
    const onMove = (e: MouseEvent) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < 120) {
        const strength = (1 - dist / 120) * 0.4;
        gsap.to(btn, {
          x: (e.clientX - cx) * strength,
          y: (e.clientY - cy) * strength,
          duration: 0.3,
          ease: "power2.out",
        });
      }
    };
    const onLeave = () => gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" });
    window.addEventListener("mousemove", onMove);
    btn.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      btn.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const underline =
    "bg-transparent border-0 border-b border-white/10 rounded-none px-0 h-auto py-3 text-white placeholder:text-white/25 focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-[#713DAD] transition-colors";

  return (
    <div
      ref={containerRef}
      className="bg-[#050505] text-white min-h-screen pt-24 relative overflow-hidden"
    >
      <Navigation />

      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          ref={blob1Ref}
          className="absolute top-[10%] left-[10%] w-[500px] h-[500px] rounded-full opacity-[0.04]"
          style={{
            background: "radial-gradient(circle, #713DAD 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          ref={blob2Ref}
          className="absolute bottom-[20%] right-[5%] w-[600px] h-[600px] rounded-full opacity-[0.04]"
          style={{
            background: "radial-gradient(circle, #FF6B35 0%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />
        <div
          ref={blob3Ref}
          className="absolute top-[50%] left-[40%] w-[400px] h-[400px] rounded-full opacity-[0.03]"
          style={{
            background: "radial-gradient(circle, #FFB100 0%, transparent 70%)",
            filter: "blur(50px)",
          }}
        />
      </div>

      <div className="container mx-auto px-6 lg:px-20 relative z-10">
        {/* Hero */}
        <section className="pt-24 pb-20 md:pt-28 md:pb-24">
          <div
            className="hero-sub flex items-center gap-3 mb-5"
            style={{ clipPath: "inset(0 0 0% 0)" }}
          >
            <span className="h-px w-8 bg-gradient-to-r from-[#713DAD] to-[#FF6B35]" />
            <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-[0.42em] text-white/40">
              {t.contact.eyebrow}
            </span>
          </div>
          <h1
            className="ar-display-clamp font-black mb-8 uppercase tracking-[-0.03em] leading-[0.9] text-balance text-[clamp(40px,11vw,64px)] md:text-[clamp(56px,6.5vw,104px)] flex flex-wrap gap-x-4"
            aria-label={HERO_PHRASE}
          >
            {HERO_PHRASE.split(" ").map((word, wi, words) => (
              <span key={wi} className="ar-clip inline-flex overflow-hidden">
                {splitWord(word, isRTL).map((chunk, ci) => (
                  <span
                    key={ci}
                    className={`hero-char inline-block ${wi > words.length / 2 ? "text-gradient" : ""}`}
                    style={{ willChange: "transform, opacity" }}
                  >
                    {chunk}
                  </span>
                ))}
                {wi < words.length - 1 && (
                  <span className="inline-block opacity-0 w-2">&nbsp;</span>
                )}
              </span>
            ))}
          </h1>
          <p
            className="hero-sub text-base md:text-lg font-light leading-relaxed text-white/45 max-w-xl"
            style={{ clipPath: "inset(0 0 100% 0)" }}
          >
            {t.contact.heroSub}
          </p>
        </section>

        {/* Contact grid — form (7) + details column (4) */}
        <section className="contact-grid grid lg:grid-cols-12 gap-16 pb-32">
          <div className="lg:col-span-7">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                <div className="grid md:grid-cols-2 gap-8 form-item">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-white/40 font-medium">
                          {t.contact.form.name}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t.contact.form.namePlaceholder}
                            className={underline}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-white/40 font-medium">
                          {t.contact.form.email}
                        </FormLabel>
                        <FormControl>
                          <Input
                            dir="ltr"
                            placeholder={t.contact.form.emailPlaceholder}
                            className={underline}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-8 form-item">
                  <FormField
                    control={form.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-white/40 font-medium">
                          {t.contact.form.company}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t.contact.form.companyPlaceholder}
                            className={underline}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="service"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-white/40 font-medium">
                          {t.contact.form.service}
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            {/* !rounded-none: the global `button { border-radius: 32px !important }`
                                rule would otherwise curve this underline field's bottom border. */}
                            <SelectTrigger
                              className={`${underline} !rounded-none h-auto min-h-11 w-full bg-transparent px-0 py-3 text-white shadow-none focus:ring-0 focus:ring-offset-0 data-[placeholder]:text-white/25`}
                            >
                              <SelectValue placeholder={t.contact.form.servicePlaceholder} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-[#111] border-white/10 text-white">
                            {/* Values stay English enums — only the labels translate,
                              so the /api/contact payload is language-independent. */}
                            <SelectItem value="lms">{t.contact.form.serviceOptions.lms}</SelectItem>
                            <SelectItem value="website">
                              {t.contact.form.serviceOptions.website}
                            </SelectItem>
                            <SelectItem value="mobile">
                              {t.contact.form.serviceOptions.mobile}
                            </SelectItem>
                            <SelectItem value="uiux">
                              {t.contact.form.serviceOptions.uiux}
                            </SelectItem>
                            <SelectItem value="erp">{t.contact.form.serviceOptions.erp}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="details"
                  render={({ field }) => (
                    <FormItem className="form-item">
                      <FormLabel className="text-xs uppercase tracking-widest text-white/40 font-medium">
                        {t.contact.form.details}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t.contact.form.detailsPlaceholder}
                          className={`${underline} min-h-[130px] resize-none`}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="form-item">
                  <Button
                    ref={submitBtnRef}
                    type="submit"
                    disabled={submitting}
                    data-cursor-grow=""
                    className="inline-flex w-full md:w-auto items-center justify-center gap-2 px-8 py-4 h-auto rounded-full text-white font-bold text-lg transition-all duration-300 hover:scale-105 glow-purple hover:glow-orange magnetic-btn border-0 outline-none shadow-none disabled:opacity-60"
                    style={{
                      background: "linear-gradient(135deg, #3D136C, #713DAD, #FF6B35)",
                      border: "none",
                    }}
                  >
                    {submitting ? t.contact.form.submitting : t.contact.form.submit}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Details column */}
          <div className="lg:col-span-4 lg:col-start-9 space-y-12">
            <div className="info-item">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 font-semibold mb-5">
                {t.contact.info.heading}
              </h3>
              <a
                href="mailto:info@shiftup-solutions.com"
                dir="ltr"
                className="block text-2xl font-medium hover:text-[#FF6B35] transition-colors"
              >
                {t.contact.info.emailValue}
              </a>
            </div>

            <div className="info-item">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 font-semibold mb-5">
                {t.contact.info.locationLabel}
              </h3>
              <p className="text-2xl font-medium leading-tight">{t.contact.info.locationValue}</p>
            </div>

            <div className="info-item">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 font-semibold mb-5">
                {t.contact.info.responseLabel}
              </h3>
              <p className="text-2xl font-medium leading-tight">{t.contact.info.responseValue}</p>
            </div>

            <div className="info-item">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 font-semibold mb-5">
                {t.contact.info.socials}
              </h3>
              <SocialLinks />
            </div>

            <div className="info-item inline-flex items-center gap-3 px-5 py-3 rounded-full border border-white/10">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm text-white/70 font-medium">{t.contact.info.available}</span>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="faq-section border-t border-white/10 pt-20 pb-24 md:pt-24 md:pb-28">
          <SectionHeading
            eyebrow={t.contact.faq.eyebrow}
            lead={faqLead}
            accent={faqAccent}
            size="md"
            className="mb-14"
          />
          <div className="flex flex-col">
            {t.contact.faq.items.map(({ q, a }, i) => (
              <div
                key={i}
                className="faq-item group grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-5 md:gap-x-10 border-t border-white/[0.08] py-7 md:py-10 md:grid-cols-[auto_minmax(0,0.9fr)_minmax(0,1.1fr)]"
                style={{ clipPath: "inset(0 0 100% 0)" }}
              >
                <span className="mt-[0.4em] shrink-0 font-mono text-[10px] md:text-xs text-white/25 transition-colors group-hover:text-white/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h4 className="min-w-0 text-lg md:text-2xl font-light leading-snug text-white/80 transition-colors group-hover:text-white">
                  {q}
                </h4>
                <p className="col-start-2 mt-3 min-w-0 text-sm md:text-base leading-relaxed text-white/45 md:col-start-3 md:mt-0">
                  {a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing note */}
        <section className="border-t border-white/10 py-20 max-w-2xl">
          <p className="text-xl md:text-2xl text-white/60 font-light leading-relaxed">
            {t.contact.closing}
          </p>
        </section>
      </div>

      <Footer />
    </div>
  );
}
