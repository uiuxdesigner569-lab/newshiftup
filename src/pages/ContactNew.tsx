import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { z } from "zod";
import { useI18n } from "@/i18n";
import type { Dictionary } from "@/i18n/en";
import { SOCIALS } from "@/components/SocialLinks";
import { submitContactForm } from "@/lib/contact";
import { Faq } from "@/sections/home-new/sections";
import { CountUp, Crumbs, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, Rise, WHATSAPP, gsap, pad2, prefersReduced, to, useCopy, useEntrance, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Start a project, as a short conversation instead of a form. One question at a time on the right;
 * on the left the brief writes itself as the answers come in, with a dial that shows how far along it is.
 * The fields, the validation rules and the /api/contact payload are the old form's (t.contact).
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
const FIELDS = ["name", "email", "company", "service", "details"] as const;
const SERVICE_KEYS = ["lms", "website", "mobile", "uiux", "erp"] as const;
const LAST = FIELDS.length; // the review step

const WORDS = {
  en: {
    tag: "Start a project", title: [["We'll", 0], ["Build", 0], ["Your", 0], ["Brief.", 1]] as [string, number][],
    sheet: "Your brief", drafting: "Being drafted now", ready: "Ready to send", draft: "Draft", sent: "Sent",
    steps: ["Your name", "Your email", "Your company", "What you need", "The details"],
    hints: ["Tell us what to call you.", "Where should we reply?", "Who is it for? You can skip this.", "Pick what you need built.", "Tell us about the goal.", "Check it, then send it."],
    asks: ["Hi! This is the Shift Up desk. What should we call you?", "Nice to meet you, {name}. Which email should we reply to?", "Got it. Is this for a company or a school? Type its name, or skip.", "What would you like us to build?", "Last one. Tell us about the goal, the timeline and anything we should know.", "That's everything, {name}. Check your brief on the card, then send it."],
    skip: "Skip", next: "Next", send: "Send the brief", edit: "Edit", or: "Or reach us directly", again: "Write another brief", none: "Not given", you: "You", desk: "Shift Up",
  },
  ar: {
    tag: "ابدأ مشروعك", title: [["نجهّز", 0], ["ملخّص", 1], ["مشروعك.", 0]] as [string, number][],
    sheet: "ملخّص مشروعك", drafting: "يُكتب الآن", ready: "جاهز للإرسال", draft: "مسودة", sent: "أُرسل",
    steps: ["اسمك", "بريدك", "جهة عملك", "ما تحتاجه", "التفاصيل"],
    hints: ["أخبرنا بماذا نناديك.", "على أي بريد نردّ؟", "لمن هذا المشروع؟ يمكنك التخطّي.", "اختر ما تريد أن نبنيه.", "حدّثنا عن الهدف.", "راجعه ثم أرسله."],
    asks: ["أهلًا! معك فريق Shift Up. بماذا نناديك؟", "تشرّفنا يا {name}. على أي بريد نردّ عليك؟", "تمام. هل المشروع لشركة أو مدرسة؟ اكتب اسمها أو تخطَّ.", "ما الذي تريد أن نبنيه لك؟", "آخر سؤال. حدّثنا عن الهدف والموعد وأي شيء يجب أن نعرفه.", "هذا كل شيء يا {name}. راجع الملخّص على البطاقة ثم أرسله."],
    skip: "تخطّي", next: "التالي", send: "أرسل الملخّص", edit: "تعديل", or: "أو تواصل معنا مباشرة", again: "اكتب ملخّصًا آخر", none: "لم يُذكر", you: "أنت", desk: "Shift Up",
  },
};

/** The dial on the brief: five stops on an arc, a needle that swings to the one being asked. */
function Dial({ step, rtl }: { step: number; rtl: boolean }) {
  const needle = useRef<SVGGElement>(null);
  const angle = (i: number) => -150 + i * 30; // degrees, -150 … -30 across the top
  useGSAP(() => {
    const target = angle(Math.min(step, LAST - 1) * (rtl ? -1 : 1) + (rtl ? LAST - 1 : 0));
    gsap.to(needle.current, { rotation: target + 90, svgOrigin: "160 170", duration: prefersReduced() ? 0 : 0.9, ease: "ncSnap" });
  }, { dependencies: [step, rtl] });
  return (
    <svg viewBox="0 0 320 190" className="w-full" aria-hidden="true">
      <path d="M30 170A130 130 0 0 1 290 170" fill="none" style={{ stroke: "var(--nc-ring)" }} strokeWidth="3" />
      <path d="M62 170A98 98 0 0 1 258 170" fill="none" style={{ stroke: "var(--nc-faint)" }} strokeWidth="1" />
      {Array.from({ length: 31 }, (_, i) => {
        const a = ((-180 + i * 6) * Math.PI) / 180, major = i % 5 === 0;
        return <line key={i} x1={160 + Math.cos(a) * (major ? 118 : 123)} y1={170 + Math.sin(a) * (major ? 118 : 123)} x2={160 + Math.cos(a) * 130} y2={170 + Math.sin(a) * 130} style={{ stroke: major ? "var(--nc-tick)" : "var(--nc-tick2)" }} strokeWidth={major ? 1.6 : 1} />;
      })}
      {FIELDS.map((_, i) => {
        const at = rtl ? LAST - 1 - i : i;
        const a = (angle(at) * Math.PI) / 180, x = 160 + Math.cos(a) * 130, y = 170 + Math.sin(a) * 130;
        const state = i < step ? "done" : i === step ? "now" : "todo";
        return (
          <g key={i} style={{ transition: "transform .5s cubic-bezier(.3,1.5,.5,1)", transformBox: "fill-box", transformOrigin: "center", transform: state === "now" ? "scale(1.25)" : "none" }}>
            <circle cx={x} cy={y} r="13" fill={state === "now" ? ORANGE : state === "done" ? PURPLE : "var(--nc-paper)"} style={{ stroke: state === "todo" ? "var(--nc-ring)" : "none", transition: "fill .3s" }} strokeWidth="2" />
            <text x={x} y={y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={state === "todo" ? "var(--nc-tick)" : "#fff"} style={{ fontFamily: "var(--nc-mono)" }}>{pad2(i + 1)}</text>
          </g>
        );
      })}
      <g ref={needle}>
        <line x1="160" y1="170" x2="160" y2="66" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="160" cy="170" r="9" style={{ fill: "var(--nc-ink)" }} />
        <circle cx="160" cy="170" r="3" style={{ fill: "var(--nc-paper)" }} />
      </g>
    </svg>
  );
}

function Body() {
  const { t, isRTL, lang } = useI18n();
  const c = useCopy();
  const k = t.contact;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const root = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({ name: "", email: "", company: "", service: "", details: "" });
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "network">("idle");
  const [copied, setCopied] = useState(false);
  const touched = useRef(false);
  const schema = useMemo(() => makeSchema(k.validation), [k.validation]);
  useReveal(root);

  const key = FIELDS[Math.min(step, LAST - 1)];
  const sent = status === "sent";
  const show = (name: (typeof FIELDS)[number]) => (name === "service" && values.service ? k.form.serviceOptions[values.service as (typeof SERVICE_KEYS)[number]] ?? values.service : values[name] ?? "");

  const goTo = (next: number) => { touched.current = true; setError(""); setStep(next); setDraft(next < LAST ? (values[FIELDS[next]] ?? "") : ""); };
  const answer = (raw: string) => {
    const value = raw.trim();
    const check = schema.shape[key].safeParse(value);
    if (!check.success) { setError(check.error.issues[0]?.message ?? ""); gsap.fromTo("[data-ask-box]", { x: -9 }, { x: 0, duration: 0.5, ease: "elastic.out(1.2,0.3)" }); return; }
    setValues((prev) => ({ ...prev, [key]: value }));
    touched.current = true;
    setError(""); setStep(step + 1); setDraft(step + 1 < LAST ? (values[FIELDS[step + 1]] ?? "") : "");
  };
  const submit = (e?: FormEvent) => { e?.preventDefault(); if (step < LAST) answer(draft); };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } };
  const send = async () => {
    const check = schema.safeParse(values);
    if (!check.success) { const bad = FIELDS.findIndex((name) => check.error.issues.some((issue) => issue.path[0] === name)); goTo(Math.max(0, bad)); return; }
    setStatus("sending");
    try {
      const res = await submitContactForm(check.data);
      setStatus(res.ok ? "sent" : "error");
    } catch { setStatus("network"); }
  };
  const restart = () => { setValues({ name: "", email: "", company: "", service: "", details: "" }); setStatus("idle"); goTo(0); };

  // Each new question pops into the thread; the field takes focus once the visitor has started answering.
  useGSAP(() => {
    const el = thread.current;
    if (!el) return;
    if (!prefersReduced() && touched.current) gsap.fromTo(el.querySelectorAll("[data-bubble]"), { autoAlpha: 0, y: 26, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.7)", stagger: 0.12 });
    if (touched.current) field.current?.focus({ preventScroll: true });
  }, { dependencies: [step, sent, lang] });
  // The value just written lands on the brief.
  const lastStep = useRef(0);
  useEffect(() => {
    if (step > lastStep.current && !prefersReduced()) gsap.fromTo(`[data-row="${step - 1}"] [data-value]`, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "ncOut" });
    lastStep.current = step;
  }, [step]);

  // Arrival: the brief card grows in from the side, the heading rises, then the first question pops.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-sheet]", { autoAlpha: 0, scale: 0.4, rotation: isRTL ? 10 : -10, y: 120, transformOrigin: "50% 100%" }, { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 1.25, ease: "ncOut" }, 0.1)
      .fromTo("[data-tag]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.3)
      .fromTo("h1 .nc-rise > span", { yPercent: 112, y: 0 }, { yPercent: 0, duration: 1, ease: "ncOut", stagger: 0.03 }, 0.4)
      .fromTo("[data-word-pill]", { scale: 0 }, { scale: 1, duration: 0.7, ease: "back.out(1.9)" }, 0.45)
      .fromTo("[data-bubble]", { autoAlpha: 0, y: 26, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.7)", stagger: 0.12 }, 0.95)
      .fromTo("[data-ask]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut" }, 1.15)
      .fromTo("[data-direct]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.4);
  });

  const copy = () => { void navigator.clipboard?.writeText(k.info.emailValue).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => {}); };
  const ask = (i: number) => w.asks[i].replace("{name}", values.name.split(" ")[0] || "");
  const bubble = "max-w-[30rem] rounded-[24px] px-5 py-3.5 text-[15px] leading-snug md:text-[17px]";
  const progress = sent ? 1 : step / LAST;

  return (
    <div ref={root}>
      <section id="brief" className="relative z-10 px-5 pb-16 pt-28 md:px-12 md:pb-24 md:pt-36">
        <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[0.82fr_1fr] lg:gap-16">
          {/* The brief, writing itself */}
          <div className="order-2 lg:order-1 lg:pt-10">
            <div data-in="" data-sheet="" className="rounded-[30px] border border-black/10 bg-white p-5 shadow-[0_40px_80px_-50px_rgba(0,0,0,.45)] md:p-7 lg:sticky lg:top-28" style={{ rotate: isRTL ? "1.2deg" : "-1.2deg" }}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="nc-tight text-xl font-medium md:text-2xl">{w.sheet}</p>
                  <p className="nc-mono mt-1 flex items-center gap-2 text-[10px] uppercase text-black/50 md:text-[11px]">
                    {!sent && <span className="relative flex h-1.5 w-1.5"><span className="absolute inset-0 animate-ping rounded-full opacity-60" style={{ background: ORANGE }} /><span className="relative h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} /></span>}
                    {sent ? k.toast.successBody : step === LAST ? w.ready : w.drafting}
                  </p>
                </div>
                <span className="nc-keep nc-mono rounded-full px-3 py-1.5 text-[10px] font-medium uppercase text-white" style={{ background: sent ? "#1f9d55" : "#0a0a0a" }}>{sent ? w.sent : w.draft}</span>
              </div>
              <div className="mx-auto mt-3 max-w-[340px]"><Dial step={sent ? LAST - 1 : step} rtl={isRTL} /></div>
              <ul className="mt-2 flex flex-col">
                {FIELDS.map((name, i) => {
                  const value = show(name), done = i < step || sent;
                  return (
                    <li key={name} data-row={i} className="border-t" style={{ borderColor: "var(--nc-hair)" }}>
                      <button type="button" disabled={sent || (!done && i !== step)} onClick={() => goTo(i)} aria-label={`${w.edit}: ${w.steps[i]}`} className="group flex w-full cursor-pointer items-baseline gap-3 !rounded-none py-2.5 text-start disabled:cursor-default">
                        <span dir="ltr" className="nc-mono text-[10px]" style={{ color: i === step && !sent ? ORANGE : undefined, opacity: i === step && !sent ? 1 : 0.4 }}>{pad2(i + 1)}</span>
                        <span className="nc-mono w-[6.5rem] shrink-0 text-[10px] uppercase text-black/50 md:text-[11px]">{w.steps[i]}</span>
                        <span className="min-w-0 flex-1 overflow-hidden"><span data-value="" dir="auto" className={`block truncate text-[14px] font-medium md:text-[15px] ${done ? "" : "text-black/25"}`}>{done ? value || w.none : i === step ? "…" : "—"}</span></span>
                        {done && !sent && <span className="nc-mono text-[9px] uppercase text-black/35 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">{w.edit}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex items-center gap-3 border-t pt-4" style={{ borderColor: "var(--nc-hair)" }}>
                <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0 -rotate-90" aria-hidden="true">
                  <circle cx="20" cy="20" r="16" fill="none" style={{ stroke: "var(--nc-faint)" }} strokeWidth="4" />
                  <circle cx="20" cy="20" r="16" fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1 - progress, transition: "stroke-dashoffset .7s cubic-bezier(.16,1,.3,1)" }} />
                </svg>
                <p className="text-[13px] leading-snug md:text-sm">
                  <span dir="ltr" className="nc-mono me-2 text-[11px] text-black/45">{pad2(Math.min(step + 1, LAST))} / {pad2(LAST)}</span>
                  <span className="font-medium">{sent ? k.toast.successTitle : w.hints[step]}</span>
                </p>
              </div>
            </div>
          </div>

          {/* The conversation */}
          <div className="order-1 lg:order-2">
            <Crumbs trail={[{ label: t.nav.home, href: to("/") }, { label: t.nav.contact }]} />
            <p className="mt-6"><span data-in="" data-tag="" className="nc-keep nc-mono inline-flex items-center rounded-full px-3.5 py-2 text-[11px] font-medium uppercase text-white md:text-xs" style={{ background: ORANGE }}>{w.tag}</span></p>
            <h1 className="nc-tight mt-5 text-[clamp(2.7rem,6.4vw,6.2rem)] font-medium leading-[1.02]">
              {w.title.map(([word, hot], i) => (
                <span key={word}>{hot ? <span data-word-pill="" className="nc-keep inline-block rounded-full px-[0.3em] pb-[0.04em] text-white" style={{ background: PURPLE }}><Rise text={word} /></span> : <Rise text={word} />}{i < w.title.length - 1 ? " " : ""}</span>
              ))}
            </h1>

            <div ref={thread} className="mt-8 flex min-h-[9.5rem] flex-col justify-end gap-2.5 md:mt-10" aria-live="polite">
              {sent ? (
                <div data-in="" data-bubble="" className={`${bubble} nc-keep self-start text-white`} style={{ background: PURPLE }}>
                  <p className="nc-tight text-2xl font-medium md:text-3xl">{k.toast.successTitle}</p>
                  <p className="mt-1 opacity-85">{k.toast.successBody}</p>
                </div>
              ) : (
                <>
                  {step > 0 && <p key={`a${step}`} data-bubble="" dir="auto" className={`${bubble} nc-keep self-end bg-black text-white`}><span className="nc-mono me-2 text-[10px] uppercase opacity-50">{w.you}</span>{show(FIELDS[step - 1]) || w.none}</p>}
                  <div key={`q${step}`} data-in="" data-bubble="" className={`${bubble} self-start border border-black/10 bg-white`}>
                    <span className="nc-mono mb-1 flex items-center gap-2 text-[10px] font-medium uppercase text-black/45"><span className="h-1.5 w-1.5 rounded-full" style={{ background: PURPLE }} />{w.desk}</span>
                    {ask(step)}
                  </div>
                </>
              )}
            </div>

            <div data-in="" data-ask="" className="mt-4">
              {sent ? (
                <button type="button" onClick={restart} className="inline-flex h-14 cursor-pointer items-center !rounded-full border border-black/25 px-7 text-[15px] font-medium transition-colors duration-200 hover:border-black">{w.again}</button>
              ) : step === LAST ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={send} disabled={status === "sending"} data-cursor={c.send} className="group inline-flex h-16 cursor-pointer items-center gap-4 !rounded-full bg-black pe-2 ps-7 text-base font-medium text-white transition-transform duration-200 hover:scale-[1.03] disabled:opacity-60 md:text-lg">
                    {status === "sending" ? k.form.submitting : w.send}
                    <span className="flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</span>
                  </button>
                  <button type="button" onClick={() => goTo(LAST - 1)} className="nc-mono h-12 cursor-pointer !rounded-full px-4 text-[11px] font-medium uppercase text-black/55 transition-colors duration-200 hover:text-black">{w.edit}</button>
                </div>
              ) : key === "service" ? (
                <div data-ask-box="" role="radiogroup" aria-label={k.form.service} className="flex flex-wrap gap-2">
                  {SERVICE_KEYS.map((name) => (
                    <button key={name} type="button" role="radio" aria-checked={values.service === name} onClick={() => answer(name)} data-cursor={c.pick} className={`flex min-h-12 cursor-pointer items-center !rounded-full border px-5 text-start text-[14px] font-medium transition-[background-color,color,border-color,transform] duration-200 hover:-translate-y-0.5 md:text-[15px] ${values.service === name ? "border-transparent bg-black text-white" : "border-black/20 hover:border-black"}`}>{k.form.serviceOptions[name]}</button>
                  ))}
                </div>
              ) : (
                <form onSubmit={submit} noValidate data-ask-box="" className={`nc-keep flex items-end gap-2 bg-black p-2 text-white transition-shadow duration-200 focus-within:shadow-[0_0_0_3px_rgba(113,61,173,.6)] ${key === "details" ? "rounded-[30px]" : "rounded-full"}`}>
                  <span dir="ltr" aria-hidden="true" className="nc-mono mb-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-medium">{pad2(step + 1)}</span>
                  {key === "details"
                    ? <textarea ref={field} rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} placeholder={k.form.detailsPlaceholder} aria-label={k.form.details} aria-invalid={!!error} style={{ outline: "none" }} className="min-h-[5.5rem] w-full min-w-0 resize-none !rounded-none border-0 bg-transparent px-2 py-3 text-[15px] leading-snug text-white outline-none placeholder:text-white/35 md:text-[17px]" />
                    : <input ref={field} type={key === "email" ? "email" : "text"} inputMode={key === "email" ? "email" : undefined} autoComplete={key === "name" ? "name" : key === "email" ? "email" : "organization"} dir={key === "email" ? "ltr" : undefined} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} placeholder={k.form[`${key as "name" | "email" | "company"}Placeholder`]} aria-label={w.steps[step]} aria-invalid={!!error} style={{ outline: "none" }} className="h-14 w-full min-w-0 !rounded-none border-0 bg-transparent px-2 text-[17px] font-medium text-white outline-none placeholder:font-normal placeholder:text-white/35 md:text-xl" />}
                  {key === "company" && !draft.trim() && <button type="submit" className="nc-mono mb-1.5 h-11 shrink-0 cursor-pointer !rounded-full px-4 text-[11px] font-medium uppercase text-white/70 transition-colors duration-200 hover:text-white">{w.skip}</button>}
                  <button type="submit" aria-label={w.next} className="mb-1 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center !rounded-full text-lg text-white transition-transform duration-300 hover:-rotate-45 rtl:-scale-x-100" style={{ background: ORANGE }}>→</button>
                </form>
              )}
              <p role="alert" className="mt-2.5 min-h-[1.3em] text-[13px] font-medium" style={{ color: "#e5484d" }}>
                {error || (status === "error" ? k.toast.errorBody : status === "network" ? k.toast.networkBody : "")}
              </p>
            </div>

            <div data-in="" data-direct="" className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-black/55 md:text-sm">
              <span className="nc-mono text-[10px] uppercase md:text-[11px]">{w.or}</span>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="flex cursor-pointer items-center gap-2 font-medium text-black underline decoration-black/25 underline-offset-4 transition-colors duration-200 hover:decoration-black"><span className="h-2 w-2 rounded-full bg-[#25D366]" />{c.whatsapp}</a>
              <a dir="ltr" href={`mailto:${k.info.emailValue}`} className="cursor-pointer font-medium text-black underline decoration-black/25 underline-offset-4 transition-colors duration-200 hover:decoration-black">{k.info.emailValue}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Direct contact */}
      <section className="relative z-10 px-5 pb-10 md:px-12 md:pb-16">
        <div className="mx-auto grid max-w-[1400px] gap-3 md:grid-cols-[1.3fr_0.8fr_1fr]">
          <div data-reveal="deal" className="nc-keep rounded-[28px] bg-black p-6 text-white md:p-8">
            <p className="nc-mono text-[10px] font-medium uppercase text-white/50 md:text-[11px]">{k.info.emailLabel}</p>
            <a dir="ltr" href={`mailto:${k.info.emailValue}`} className="nc-tight mt-4 block cursor-pointer break-all text-[1.5rem] font-medium leading-tight md:text-[2rem]">{k.info.emailValue}</a>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={copy} aria-live="polite" className="nc-mono h-11 cursor-pointer !rounded-full bg-white/10 px-4 text-[11px] font-medium uppercase text-white transition-colors duration-200 hover:bg-white/20">{copied ? c.copied : c.copy}</button>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-black"><span className="h-2 w-2 rounded-full bg-[#25D366]" />{c.whatsapp}</a>
            </div>
          </div>
          <div data-reveal="deal" className="nc-keep flex flex-col justify-between rounded-[28px] p-6 text-white md:p-8" style={{ background: ORANGE }}>
            <p className="nc-mono text-[10px] font-medium uppercase md:text-[11px]">{k.info.responseLabel}</p>
            <p className="mt-6"><CountUp value={24} className="nc-tight block text-[5rem] font-semibold leading-[0.8] md:text-[6.4rem]" style={{ fontFamily: '"Inter Tight",sans-serif', letterSpacing: "-0.06em", fontVariantNumeric: "tabular-nums" }} /><span className="mt-2 block text-lg font-medium">{c.hours}</span></p>
          </div>
          <div data-reveal="deal" className="flex flex-col justify-between rounded-[28px] border border-black/10 bg-white p-6 md:p-8">
            <div>
              <p className="nc-mono text-[10px] font-medium uppercase text-black/50 md:text-[11px]">{k.info.locationLabel}</p>
              <p className="nc-tight mt-4 text-xl font-medium leading-tight md:text-2xl">{k.info.locationValue}</p>
            </div>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {SOCIALS.map(({ href, label }) => <li key={label}><a href={href} target="_blank" rel="noreferrer" className="nc-mono flex h-9 cursor-pointer items-center rounded-full bg-black/[0.06] px-3 text-[10px] font-medium uppercase text-black transition-colors duration-200 hover:bg-black hover:text-white">{label}</a></li>)}
            </ul>
          </div>
        </div>
      </section>

      <Faq n={1} askHref="#brief" />
    </div>
  );
}

export default function ContactNew() {
  return <Shell reach={2} scene="contact"><Body /></Shell>;
}
