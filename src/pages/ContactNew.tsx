import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useI18n } from "@/i18n";
import type { Dictionary } from "@/i18n/en";
import { SOCIALS } from "@/components/SocialLinks";
import { submitContactForm } from "@/lib/contact";
import { Faq } from "@/sections/home-new/sections";
import { PageHero, Shell, WordScrub } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, SectionTag, WHATSAPP, gsap, prefersReduced, useCopy, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Contact, in the new design: the project form, the direct ways to reach us and the FAQ.
 * The form keeps the old page's fields, validation and /api/contact payload (t.contact).
 */

// Built per language so validation messages are translated; the payload shape never changes.
const makeSchema = (v: Dictionary["contact"]["validation"]) =>
  z.object({
    name: z.string().min(2, v.name),
    email: z.string().email(v.email),
    company: z.string().optional(),
    service: z.string().min(1, v.service),
    details: z.string().min(10, v.details),
  });
type Values = z.infer<ReturnType<typeof makeSchema>>;

const SERVICE_KEYS = ["lms", "website", "mobile", "uiux", "erp"] as const;
const FIELD = "mt-1 w-full !rounded-none border-0 border-b border-[var(--nc-hair)] bg-transparent py-3 text-lg font-medium text-black outline-none transition-colors duration-200 placeholder:font-normal placeholder:text-black/30 focus:border-[#713DAD] md:text-xl";
const LABEL = "nc-mono block text-[10px] font-medium uppercase text-black/55 md:text-[11px]";

function Body() {
  const { t } = useI18n();
  const c = useCopy();
  const k = t.contact;
  const root = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "network">("idle");
  const [copied, setCopied] = useState(false);
  useReveal(root);

  const schema = useMemo(() => makeSchema(k.validation), [k.validation]);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", company: "", service: "", details: "" },
  });
  const service = watch("service");

  const onSubmit = async (values: Values) => {
    setStatus("sending");
    try {
      const res = await submitContactForm(values);
      if (res.ok) { setStatus("sent"); reset(); } else setStatus("error");
    } catch {
      setStatus("network");
    }
  };

  // The thank-you panel wipes up over the form.
  useGSAP(() => {
    const el = done.current;
    if (!el || status !== "sent" || prefersReduced()) return;
    gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)", duration: 0.8, ease: "ncInOut" });
    gsap.fromTo(el.children, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "ncOut", stagger: 0.08, delay: 0.35 });
  }, { dependencies: [status] });

  const copy = () => { void navigator.clipboard?.writeText(k.info.emailValue).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => {}); };
  const words = k.heroPhrase.trim().split(/\s+/);
  const last = words.pop();
  const err = (key: keyof Values) => errors[key] && <p role="alert" className="mt-2 text-[13px] font-medium" style={{ color: "#e5484d" }}>{errors[key]?.message}</p>;

  return (
    <div ref={root}>
      <PageHero crumb={t.nav.contact} titleClass="max-w-[13ch] text-[clamp(2.8rem,8.6vw,8.6rem)] uppercase leading-[0.96]" title={<>{words.join(" ")} <span style={{ color: ORANGE }}>{last}</span></>}>
        <div className="mt-8 flex flex-col gap-5 md:mt-12 md:flex-row md:items-end md:justify-between">
          <p className="nc-late max-w-[34rem] text-[15px] leading-snug text-black/75 md:text-[19px]">{k.heroSub}</p>
          <p className="nc-mono nc-late flex items-center gap-2.5 text-[10px] font-medium uppercase text-black/65 md:text-[11px]">
            <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-[#1f9d55] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#1f9d55]" /></span>
            {k.info.available}
          </p>
        </div>
      </PageHero>

      {/* 01 The form and the direct ways in */}
      <section id="form" className="relative z-10 scroll-mt-24 px-6 pb-16 md:px-12 md:pb-24">
        <div className="mx-auto max-w-[1400px]">
          <div data-reveal=""><SectionTag n={1}>{k.eyebrow}</SectionTag></div>
          <div className="mt-7 grid gap-4 md:mt-10 md:grid-cols-[1.3fr_0.7fr] md:gap-5">
            <div data-reveal="" className="relative">
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-[30px] bg-white p-6 shadow-[0_40px_60px_-40px_rgba(0,0,0,.45)] md:p-10">
                <div className="grid gap-7 md:grid-cols-2 md:gap-8">
                  <div>
                    <label htmlFor="nc-name" className={LABEL}>01 · {k.form.name}</label>
                    <input id="nc-name" autoComplete="name" placeholder={k.form.namePlaceholder} aria-invalid={!!errors.name} className={FIELD} {...register("name")} />
                    {err("name")}
                  </div>
                  <div>
                    <label htmlFor="nc-email" className={LABEL}>02 · {k.form.email}</label>
                    <input id="nc-email" type="email" dir="ltr" autoComplete="email" placeholder={k.form.emailPlaceholder} aria-invalid={!!errors.email} className={`${FIELD} nc-latin rtl:text-end`} {...register("email")} />
                    {err("email")}
                  </div>
                </div>
                <div className="mt-7 md:mt-8">
                  <label htmlFor="nc-company" className={LABEL}>03 · {k.form.company}</label>
                  <input id="nc-company" autoComplete="organization" placeholder={k.form.companyPlaceholder} className={FIELD} {...register("company")} />
                </div>
                <fieldset className="mt-7 md:mt-8">
                  <legend className={LABEL}>04 · {k.form.service}</legend>
                  <input type="hidden" {...register("service")} />
                  <div role="radiogroup" aria-label={k.form.service} className="mt-3 flex flex-wrap gap-2">
                    {SERVICE_KEYS.map((key) => {
                      const on = service === key;
                      return (
                        <button key={key} type="button" role="radio" aria-checked={on} onClick={() => setValue("service", key, { shouldValidate: true })} className={`min-h-11 cursor-pointer !rounded-full border px-4 py-2 text-start text-sm font-medium transition-colors duration-200 ${on ? "nc-keep border-transparent text-white" : "border-black/25 hover:border-black"}`} style={on ? { background: PURPLE } : undefined}>
                          {k.form.serviceOptions[key]}
                        </button>
                      );
                    })}
                  </div>
                  {err("service")}
                </fieldset>
                <div className="mt-7 md:mt-8">
                  <label htmlFor="nc-details" className={LABEL}>05 · {k.form.details}</label>
                  <textarea id="nc-details" rows={4} placeholder={k.form.detailsPlaceholder} aria-invalid={!!errors.details} className={`${FIELD} resize-none`} {...register("details")} />
                  {err("details")}
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button type="submit" disabled={status === "sending"} className="group inline-flex h-14 cursor-pointer items-center gap-3 !rounded-full bg-black pe-2 ps-7 text-[15px] font-medium text-white transition-opacity duration-200 disabled:cursor-wait disabled:opacity-60">
                    {status === "sending" ? k.form.submitting : k.form.submit.replace(/\s*[→←]\s*$/, "")}
                    <span className="nc-keep flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
                  </button>
                  <p aria-live="polite" className="text-sm font-medium" style={{ color: "#e5484d" }}>
                    {status === "error" && `${k.toast.errorTitle}: ${k.toast.errorBody}`}
                    {status === "network" && `${k.toast.errorTitle}: ${k.toast.networkBody}`}
                  </p>
                </div>
              </form>
              {status === "sent" && (
                <div ref={done} role="status" className="nc-keep absolute inset-0 flex flex-col items-start justify-end rounded-[30px] p-8 text-white md:p-12" style={{ background: PURPLE }}>
                  <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl text-black">✓</span>
                  <p className="nc-tight mt-6 text-[clamp(2.4rem,6vw,5.4rem)] font-medium leading-[1]">{k.toast.successTitle}</p>
                  <p className="mt-4 max-w-[26rem] text-lg text-white/80">{k.toast.successBody}</p>
                  <button type="button" onClick={() => setStatus("idle")} className="mt-8 inline-flex h-12 cursor-pointer items-center !rounded-full bg-white px-6 text-sm font-medium text-black">{c.start}</button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 md:gap-5">
              <div data-reveal="" className="rounded-[30px] bg-black p-6 text-white md:p-8">
                <h2 className="nc-mono text-[10px] font-medium uppercase opacity-55 md:text-[11px]">{k.info.heading}</h2>
                <p className="nc-mono mt-6 text-[10px] font-medium uppercase opacity-55">{k.info.emailLabel}</p>
                <a dir="ltr" href={`mailto:${k.info.emailValue}`} className="nc-tight mt-1.5 block cursor-pointer break-all text-[1.35rem] font-medium leading-tight underline-offset-4 hover:underline md:text-[1.5rem]">{k.info.emailValue}</a>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="button" onClick={copy} aria-live="polite" className="inline-flex h-11 cursor-pointer items-center !rounded-full bg-white px-5 text-sm font-medium text-black">{copied ? c.copied : c.copy}</button>
                  <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/30 px-5 text-sm font-medium transition-colors duration-200 hover:border-white">
                    <span className="h-2 w-2 rounded-full bg-[#25D366]" />
                    {c.whatsapp}
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 md:gap-5">
                <div data-reveal="" className="nc-keep flex aspect-square flex-col justify-between rounded-[26px] p-5 text-white md:rounded-[30px] md:p-6" style={{ background: ORANGE }}>
                  <p className="nc-mono text-[10px] font-medium uppercase md:text-[11px]">{k.info.responseLabel}</p>
                  <p>
                    <span dir="ltr" className="nc-tight block text-[4.4rem] font-semibold leading-[0.8] md:text-[5.6rem]" style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.06em" }}>24</span>
                    <span className="mt-2 block text-base font-medium md:text-lg">{c.hours}</span>
                  </p>
                </div>
                <div data-reveal="" className="flex aspect-square flex-col justify-between rounded-[26px] bg-white p-5 md:rounded-[30px] md:p-6">
                  <p className="nc-mono text-[10px] font-medium uppercase text-black/55 md:text-[11px]">{k.info.locationLabel}</p>
                  <p className="nc-tight text-[1.25rem] font-medium leading-[1.15] md:text-[1.5rem]">{k.info.locationValue}</p>
                </div>
              </div>
              <div data-reveal="" className="rounded-[30px] border p-6 md:p-7" style={{ borderColor: "var(--nc-hair)" }}>
                <p className="nc-mono text-[10px] font-medium uppercase text-black/55 md:text-[11px]">{k.info.socials}</p>
                <div dir="ltr" className="mt-4 flex flex-wrap gap-2 rtl:justify-end">
                  {SOCIALS.map(({ href, label }) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" className="inline-flex h-11 cursor-pointer items-center rounded-full border border-black/25 px-4 text-sm font-medium transition-colors duration-200 hover:border-transparent hover:bg-black hover:text-white">{label}</a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Faq n={2} askHref="#form" />

      <section className="relative z-10 px-6 pb-28 md:px-12 md:pb-40">
        <WordScrub className="nc-tight mx-auto max-w-[1200px] text-center text-[clamp(2rem,5.4vw,5rem)] font-medium leading-[1.1]">{k.closing}</WordScrub>
      </section>
    </div>
  );
}

export default function ContactNew() {
  return <Shell><Body /></Shell>;
}
