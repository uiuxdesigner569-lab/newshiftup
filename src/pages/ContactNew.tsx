import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { z } from "zod";
import { useI18n } from "@/i18n";
import type { Dictionary } from "@/i18n/en";
import { SOCIALS } from "@/components/SocialLinks";
import { submitContactForm } from "@/lib/contact";
import { Faq } from "@/sections/home-new/sections";
import { CountUp, Crumbs, Shell } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, SectionTag, Split, WHATSAPP, gsap, pad2, prefersReduced, to, useCopy, useEntrance, useGSAP, useReveal } from "@/sections/home-new/shared";

/**
 * Start a project by finishing one sentence. The brief is the sentence itself: every blank in it is a
 * field, and a desk bar underneath asks for one blank at a time. Only the name, the service and the
 * email are needed; the company and the details can be skipped.
 * The fields and the /api/contact payload are the old form's (t.contact).
 */

// Built per language so validation messages are translated; the payload shape never changes.
const makeSchema = (v: Dictionary["contact"]["validation"]) =>
  z.object({
    name: z.string().min(2, v.name),
    email: z.string().email(v.email),
    company: z.string().optional(),
    service: z.string().min(1, v.service),
    details: z.string().optional(),
  });
type Values = { name: string; email: string; company: string; service: string; details: string };
const EMPTY: Values = { name: "", email: "", company: "", service: "", details: "" };
/** The order the desk asks in, which is the order the blanks appear in the sentence. */
const ORDER = ["name", "company", "service", "email", "details"] as const;
type Key = (typeof ORDER)[number];
const OPTIONAL: readonly Key[] = ["company", "details"];
const SERVICE_KEYS = ["lms", "website", "mobile", "uiux", "erp"] as const;
type Service = (typeof SERVICE_KEYS)[number];
const READY = ORDER.length; // every blank has been asked for

type Part = { say: string } | { blank: Exclude<Key, "details"> } | { mark: string };

const WORDS = {
  en: {
    tag: "Start a project", lead: "Finish the sentence. That is the whole brief.",
    parts: [{ say: "Hi, I'm" }, { blank: "name" }, { say: "from" }, { blank: "company" }, { mark: "." }, { say: "I need" }, { blank: "service" }, { mark: "," }, { say: "and you can reach me at" }, { blank: "email" }, { mark: "." }] as Part[],
    blanks: { name: "your name", company: "your company", service: "pick one", email: "your email" },
    needs: { lms: "an LMS platform", website: "a website", mobile: "a mobile app", uiux: "a UI/UX design", erp: "an ERP system" } as Record<Service, string>,
    steps: ["Name", "Company", "Service", "Email", "Details"],
    asks: ["Hi! This is the Shift Up desk. What should we call you?", "Nice to meet you, {name}. Is this for a company or a school? Type its name, or skip.", "What would you like us to build?", "Which email should we reply to?", "Anything you want us to know first? This one is optional.", "That's everything, {name}. Read your sentence, then send it."],
    optional: "Optional", skip: "Skip", next: "Next", send: "Send the brief", again: "Write another brief",
    note: "P.S.", addNote: "Add details", noteHint: "The goal, the timeline, a link. Or leave it empty.",
    other: "Or send the same sentence yourself", viaWhatsapp: "Send on WhatsApp", viaEmail: "Send by email", subject: "New project brief",
    directTag: "Direct lines", directTitle: "Or skip the form and talk to us.", whatsappLabel: "WhatsApp", chat: "Chat", write: "Write",
  },
  ar: {
    tag: "ابدأ مشروعك", lead: "أكمل الجملة. هذا هو ملخّص مشروعك كله.",
    parts: [{ say: "أهلًا، أنا" }, { blank: "name" }, { say: "من" }, { blank: "company" }, { mark: "." }, { say: "أحتاج" }, { blank: "service" }, { mark: "،" }, { say: "وراسلوني على" }, { blank: "email" }, { mark: "." }] as Part[],
    blanks: { name: "اسمك", company: "جهة عملك", service: "اختر", email: "بريدك" },
    needs: { lms: "منصّة تعليمية", website: "موقعًا إلكترونيًا", mobile: "تطبيق جوال", uiux: "تصميم واجهات", erp: "نظام ERP" } as Record<Service, string>,
    steps: ["الاسم", "جهة العمل", "الخدمة", "البريد", "التفاصيل"],
    asks: ["أهلًا! معك فريق Shift Up. بماذا نناديك؟", "تشرّفنا يا {name}. هل المشروع لشركة أو مدرسة؟ اكتب اسمها أو تخطَّ.", "ما الذي تريد أن نبنيه لك؟", "على أي بريد نردّ عليك؟", "هل تريد أن نعرف شيئًا قبل أن نبدأ؟ هذا السؤال اختياري.", "هذا كل شيء يا {name}. اقرأ جملتك ثم أرسلها."],
    optional: "اختياري", skip: "تخطّي", next: "التالي", send: "أرسل الملخّص", again: "اكتب ملخّصًا آخر",
    note: "ملحوظة", addNote: "أضف تفاصيل", noteHint: "الهدف، الموعد، رابط. أو اتركها فارغة.",
    other: "أو أرسل الجملة نفسها بنفسك", viaWhatsapp: "أرسلها على واتساب", viaEmail: "أرسلها بالبريد", subject: "ملخّص مشروع جديد",
    directTag: "خطوط مباشرة", directTitle: "أو تجاوز النموذج وتحدّث إلينا.", whatsappLabel: "واتساب", chat: "ابدأ المحادثة", write: "راسلنا",
  },
};

const PHONE = "+20 100 011 5851";
type Look = "now" | "done" | "todo" | "bad";
/** A blank's three looks: being asked for (orange), filled (purple), still empty (dashed). */
const look = (state: Look) =>
  state === "now" ? { background: ORANGE, color: "#0a0a0a", borderColor: "transparent" }
    : state === "done" ? { background: PURPLE, color: "#fff", borderColor: "transparent" }
      : { background: "transparent", color: "inherit", borderColor: state === "bad" ? "#e5484d" : "var(--nc-ring)" };
const BLANK = "nc-blank relative mx-[0.06em] inline-block max-w-full rounded-full border-2 border-dashed align-baseline leading-[1.16] transition-[background-color,color,border-color] duration-300";

/** A blank you type into. It is exactly as wide as what it holds: a hidden copy of the text sets the width. */
function Blank({ name, value, hint, state, onFocus, onChange, onEnter, type = "text", ltr = false, auto, label, disabled, hold }: {
  name: Key; value: string; hint: string; state: Look; onFocus: () => void; onChange: (v: string) => void; onEnter: () => void;
  type?: string; ltr?: boolean; auto?: string; label: string; disabled?: boolean; hold: (el: HTMLInputElement | null) => void;
}) {
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); onEnter(); } };
  return (
    <span data-in="" data-blank={name} className={BLANK} style={look(state)}>
      <span aria-hidden="true" dir={ltr && value ? "ltr" : undefined} className="invisible inline-block max-w-full overflow-hidden whitespace-pre px-[0.34em] pb-[0.08em] pt-[0.02em] align-bottom">{value || hint}</span>
      <input ref={hold} type={type} inputMode={type === "email" ? "email" : undefined} autoComplete={auto} dir={ltr ? "ltr" : undefined} value={value} disabled={disabled} placeholder={hint} aria-label={label} aria-invalid={state === "bad"}
        onFocus={onFocus} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey}
        style={{ font: "inherit", letterSpacing: "inherit", color: "inherit", outline: "none" }}
        className={`absolute inset-0 h-full w-full min-w-0 !rounded-full border-0 bg-transparent px-[0.34em] pb-[0.08em] pt-[0.02em] placeholder:opacity-40 ${ltr && !value ? "placeholder:text-start" : ""}`} />
    </span>
  );
}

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
  const fields = useRef<Partial<Record<Key, HTMLElement | null>>>({});
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [note, setNote] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "network">("idle");
  const [copied, setCopied] = useState(false);
  const touched = useRef(false);
  const schema = useMemo(() => makeSchema(k.validation), [k.validation]);
  useReveal(root);

  const sent = status === "sent";
  const key: Key | null = step < READY ? ORDER[step] : null;
  const first = values.name.trim().split(" ")[0] || "";
  // Without a name yet, the desk drops the "…, Sara" it would have addressed the visitor with.
  const ask = first ? w.asks[step].replace("{name}", first) : w.asks[step].replace(/(,| يا) \{name\}/, "");
  // A company that was skipped leaves the sentence once it is sent, together with the word that led to it.
  const parts = useMemo(() => {
    const at = w.parts.findIndex((part) => "blank" in part && part.blank === "company");
    return status === "sent" && !values.company.trim() ? w.parts.filter((_, i) => i !== at && i !== at - 1) : w.parts;
  }, [w, status, values.company]);
  const bad = (name: Key) => !schema.shape[name].safeParse(values[name].trim()).success;
  const state = (name: Key): Look => (sent ? "done" : key === name ? (error ? "bad" : "now") : values[name].trim() ? (bad(name) ? "bad" : "done") : "todo");
  const hold = (name: Key) => (el: HTMLElement | null) => { fields.current[name] = el; };
  const set = (name: Key, value: string) => { setValues((prev) => ({ ...prev, [name]: value })); if (error) setError(""); };

  const goTo = (next: number, focus = true) => {
    touched.current = focus;
    setError("");
    if (next < READY && ORDER[next] === "details") setNote(true);
    setStep(next);
  };
  const shake = (name: Key) => gsap.fromTo(`[data-blank="${name}"]`, { x: -10 }, { x: 0, duration: 0.55, ease: "elastic.out(1.2,0.3)" });
  /** Checks the blank being asked for, then moves the desk to the next one. */
  const next = () => {
    if (!key) return;
    const check = schema.shape[key].safeParse(values[key].trim());
    if (!check.success) { setError(check.error.issues[0]?.message ?? ""); shake(key); fields.current[key]?.focus({ preventScroll: true }); return; }
    if (key === "details" && !values.details.trim()) setNote(false);
    goTo(step + 1);
  };
  const pick = (service: Service) => { set("service", service); goTo(step + 1); };
  const send = async () => {
    const clean = { name: values.name.trim(), email: values.email.trim(), company: values.company.trim(), service: values.service, details: values.details.trim() };
    const check = schema.safeParse(clean);
    if (!check.success) {
      const at = ORDER.findIndex((name) => check.error.issues.some((issue) => issue.path[0] === name));
      goTo(Math.max(0, at));
      setError(check.error.issues[0]?.message ?? "");
      return;
    }
    setStatus("sending");
    try {
      const res = await submitContactForm(check.data);
      setStatus(res.ok ? "sent" : "error");
    } catch { setStatus("network"); }
  };
  const restart = () => { setValues(EMPTY); setNote(false); setStatus("idle"); goTo(0); };

  // The sentence as plain text, for sending it by hand if the desk cannot be reached.
  const plain = useMemo(() => {
    const at = w.parts.findIndex((part) => "blank" in part && part.blank === "company");
    const body = w.parts.filter((_, i) => values.company.trim() || (i !== at && i !== at - 1)).map((part, i) => {
      if ("mark" in part) return part.mark;
      const text = "say" in part ? part.say : part.blank === "service" ? (values.service ? w.needs[values.service as Service] : "…") : values[part.blank].trim() || "…";
      return (i ? " " : "") + text;
    }).join("");
    return values.details.trim() ? `${body}\n\n${w.note}: ${values.details.trim()}` : body;
  }, [values, w]);
  const failed = status === "error" || status === "network";

  // The desk moves on: its question rises in, the blank it asks for springs, and the cursor lands in it.
  useGSAP(() => {
    if (!touched.current) return;
    const quiet = prefersReduced();
    if (!quiet) gsap.fromTo("[data-q]", { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "ncOut" });
    if (key) {
      if (!quiet) gsap.fromTo(`[data-blank="${key}"]`, { scale: 1.14 }, { scale: 1, duration: 0.8, ease: "elastic.out(1,0.45)" });
      const el = fields.current[key];
      if (el && document.activeElement !== el) el.focus({ preventScroll: true });
    }
    // The desk stays in view when the sentence above it grows or the list of services opens.
    const desk = root.current?.querySelector<HTMLElement>("[data-desk]");
    if (desk) requestAnimationFrame(() => { const box = desk.getBoundingClientRect(); if (box.bottom > window.innerHeight - 12) window.scrollBy({ top: box.bottom - window.innerHeight + 24, behavior: quiet ? "auto" : "smooth" }); });
  }, { scope: root, dependencies: [step, sent, lang] });
  // The details box opens and folds away.
  useGSAP(() => {
    if (!note || prefersReduced() || !touched.current) return;
    gsap.fromTo("[data-note]", { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.6, ease: "ncOut" });
  }, { scope: root, dependencies: [note] });
  // The reply-time badge bobs, and the ring around it keeps turning.
  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.to("[data-ring]", { rotation: 360, duration: 26, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
    gsap.to("[data-bob]", { y: -8, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }, { scope: root });

  // Arrival: the sentence lands word by word, its blanks spring open one after another, then the desk slides up.
  useEntrance(root, (tl) => {
    tl.fromTo("[data-crumb]", { autoAlpha: 0, x: isRTL ? 16 : -16 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "ncOut" }, 0)
      .fromTo("[data-tag]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.15)
      .fromTo("[data-lead]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut" }, 0.25)
      .fromTo("[data-w]", { autoAlpha: 0, y: 46, rotation: isRTL ? -5 : 5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9, ease: "ncOut", stagger: 0.035 }, 0.35)
      .fromTo("[data-blank]", { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.75, ease: "back.out(1.9)", stagger: 0.12 }, 0.6)
      .fromTo("[data-badge]", { autoAlpha: 0, scale: 0, rotation: -60 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.6)" }, 0.9)
      .fromTo("[data-desk]", { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "ncOut" }, 1.05)
      .fromTo("[data-tick]", { autoAlpha: 0, scaleX: 0, transformOrigin: isRTL ? "100% 50%" : "0% 50%" }, { autoAlpha: 1, scaleX: 1, duration: 0.6, ease: "ncOut", stagger: 0.07 }, 1.25);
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
              <h1 data-in="" data-lead="" className="text-[15px] font-medium text-black/60 md:text-lg">{w.lead}</h1>
            </div>
          </div>

          {/* The brief: one sentence, blanks and all */}
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (key) next(); else void send(); }} className="mt-9 md:mt-12">
            <p className="nc-tight max-w-[21em] text-[clamp(1.75rem,5vw,4.9rem)] font-medium leading-[1.5]">
              {parts.map((part, i) => {
                if ("mark" in part) return <span key={i} data-in="" data-w="" className="-ms-[0.05em] inline-block">{part.mark}</span>;
                const gap = i ? " " : "";
                if ("say" in part) return <span key={i}>{gap}{part.say.split(" ").map((word, j) => <span key={j}>{j ? " " : ""}<span data-in="" data-w="" className="inline-block">{word}</span></span>)}</span>;
                const name = part.blank;
                if (name === "service") {
                  return (
                    <span key={i}>{gap}
                      <button ref={hold("service")} type="button" data-in="" data-blank="service" disabled={sent} onClick={() => goTo(ORDER.indexOf("service"))} onFocus={() => { if (key !== "service" && !sent) goTo(ORDER.indexOf("service"), false); }} aria-label={`${w.steps[2]}: ${values.service ? w.needs[values.service as Service] : w.blanks.service}`}
                        className={`${BLANK} cursor-pointer !rounded-full px-[0.34em] pb-[0.08em] pt-[0.02em]`} style={{ ...look(state("service")), font: "inherit", lineHeight: 1.16, letterSpacing: "inherit", outline: "none" }}>
                        <span className={values.service ? "" : "opacity-40"}>{values.service ? w.needs[values.service as Service] : w.blanks.service}</span>
                      </button>
                    </span>
                  );
                }
                return (
                  <span key={i}>{gap}
                    <Blank name={name} value={values[name]} hint={w.blanks[name]} state={state(name)} disabled={sent} label={w.steps[ORDER.indexOf(name)]}
                      type={name === "email" ? "email" : "text"} ltr={name === "email"} auto={name === "name" ? "name" : name === "email" ? "email" : "organization"}
                      hold={hold(name)} onFocus={() => { if (key !== name && !sent) goTo(ORDER.indexOf(name), false); }} onChange={(v) => set(name, v)} onEnter={next} />
                  </span>
                );
              })}
              {!note && !sent && (
                <>{" "}<button type="button" onClick={() => goTo(ORDER.indexOf("details"))} className="nc-mono inline-flex h-9 cursor-pointer items-center gap-2 !rounded-full border border-dashed px-3.5 align-middle text-[11px] font-medium uppercase text-black/60 transition-colors duration-200 hover:border-solid hover:text-black md:h-10 md:text-xs" style={{ borderColor: "var(--nc-ring)", letterSpacing: "0.04em" }}><span aria-hidden="true">+</span>{w.addNote}</button></>
              )}
            </p>

            {/* Details, only if the visitor wants to add them */}
            {note && (
              <div data-note="" className="overflow-hidden">
                <label data-blank="details" className="mt-6 flex max-w-[58rem] flex-col gap-2 rounded-[28px] border-2 border-dashed px-5 py-4 transition-[background-color,border-color] duration-300 md:px-7 md:py-5" style={{ borderColor: key === "details" && !sent ? ORANGE : values.details.trim() ? PURPLE : "var(--nc-ring)", borderStyle: values.details.trim() || key === "details" ? "solid" : "dashed" }}>
                  <span className="nc-mono flex items-center gap-3 text-[10px] font-medium uppercase text-black/55 md:text-[11px]">{w.note}<span className="rounded-full bg-black/[0.07] px-2 py-1 text-[9px] md:text-[10px]">{w.optional}</span></span>
                  <textarea ref={hold("details")} rows={3} value={values.details} disabled={sent} onFocus={() => { if (key !== "details" && !sent) goTo(ORDER.indexOf("details"), false); }} onChange={(e) => set("details", e.target.value)} placeholder={w.noteHint} aria-label={k.form.details} style={{ outline: "none" }}
                    className="min-h-[5.5rem] w-full resize-none !rounded-none border-0 bg-transparent text-[17px] leading-snug placeholder:text-black/35 md:text-xl" />
                </label>
              </div>
            )}

            {/* The desk: asks for one blank at a time */}
            <div data-in="" data-desk="" className={`nc-keep mt-8 max-w-[58rem] border border-white/10 p-2.5 text-white md:mt-10 md:p-3 ${key === "service" ? "rounded-[30px]" : "rounded-[30px] md:rounded-full"}`} style={{ background: sent ? PURPLE : "#000" }}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
                <span dir="ltr" aria-hidden="true" className="nc-mono flex h-11 shrink-0 items-center justify-center rounded-full bg-white/10 px-3.5 text-[11px] font-medium md:h-12">{pad2(Math.min(step + 1, READY))} / {pad2(READY)}</span>
                <div className="min-w-0 flex-1 basis-[14rem] overflow-hidden px-1" aria-live="polite">
                  <p key={`${step}${sent}`} data-q="" className="text-[15px] font-medium leading-snug md:text-[17px]">{sent ? `${k.toast.successTitle} ${k.toast.successBody}` : ask}</p>
                  {(error || failed) && <p role="alert" className="mt-1 text-[13px] font-medium" style={{ color: "#ff8f8f" }}>{error || (status === "error" ? k.toast.errorBody : k.toast.networkBody)}</p>}
                </div>
                <div className="ms-auto flex shrink-0 items-center gap-1.5">
                  {sent ? (
                    <button key="again" type="button" onClick={restart} className="h-11 cursor-pointer !rounded-full bg-white px-5 text-[14px] font-medium text-black md:h-12">{w.again}</button>
                  ) : key ? (
                    <>
                      {OPTIONAL.includes(key) && !values[key].trim() && <button key="skip" type="button" onClick={next} className="nc-mono h-11 cursor-pointer !rounded-full px-4 text-[11px] font-medium uppercase text-white/70 transition-colors duration-200 hover:text-white md:h-12">{w.skip}</button>}
                      {key !== "service" || values.service ? <button key="next" type="submit" aria-label={w.next} data-cursor={c.pick} className="flex h-11 cursor-pointer items-center gap-2.5 !rounded-full ps-5 pe-1.5 text-[14px] font-medium text-black transition-transform duration-200 hover:scale-[1.04] md:h-12" style={{ background: "#fff" }}>{w.next}<span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full text-white rtl:-scale-x-100 md:h-9 md:w-9" style={{ background: ORANGE }}>→</span></button> : null}
                    </>
                  ) : (
                    <button key="send" type="submit" disabled={status === "sending"} data-cursor={c.send} className="group flex h-12 cursor-pointer items-center gap-3 !rounded-full ps-6 pe-1.5 text-[15px] font-medium text-black transition-transform duration-200 hover:scale-[1.04] disabled:opacity-60 md:h-14 md:text-base" style={{ background: "#fff" }}>
                      {status === "sending" ? k.form.submitting : w.send}
                      <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100 md:h-11 md:w-11" style={{ background: ORANGE }}>→</span>
                    </button>
                  )}
                </div>
              </div>
              {key === "service" && !sent && (
                <div role="radiogroup" aria-label={k.form.service} className="mt-3 flex flex-wrap gap-2 border-t border-white/10 px-1 pb-1 pt-3">
                  {SERVICE_KEYS.map((name) => (
                    <button key={name} type="button" role="radio" aria-checked={values.service === name} onClick={() => pick(name)} data-cursor={c.pick}
                      className={`flex min-h-11 cursor-pointer items-center !rounded-full border px-4 text-start text-[14px] font-medium transition-[background-color,color,border-color,transform] duration-200 hover:-translate-y-0.5 md:text-[15px] ${values.service === name ? "border-transparent bg-white text-black" : "border-white/25 hover:border-white"}`}>{k.form.serviceOptions[name]}</button>
                  ))}
                </div>
              )}
              {failed && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 px-1 pb-1 pt-3">
                  <span className="nc-mono me-2 text-[10px] font-medium uppercase text-white/55 md:text-[11px]">{w.other}</span>
                  <a href={`https://wa.me/201000115851?text=${encodeURIComponent(plain)}`} target="_blank" rel="noreferrer" className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-black"><span className="h-2 w-2 rounded-full bg-[#25D366]" />{w.viaWhatsapp}</a>
                  <a href={`mailto:${k.info.emailValue}?subject=${encodeURIComponent(w.subject)}&body=${encodeURIComponent(plain)}`} className="flex h-10 cursor-pointer items-center rounded-full border border-white/30 px-4 text-[13px] font-medium text-white transition-colors duration-200 hover:border-white">{w.viaEmail}</a>
                </div>
              )}
            </div>

            {/* Where the desk is: one mark per blank, and a way to jump back to any of them */}
            <ol className="mt-5 grid max-w-[58rem] grid-cols-5 gap-1.5 md:gap-2.5">
              {ORDER.map((name, i) => {
                const now = i === step && !sent, done = sent || (!!values[name].trim() && !bad(name));
                return (
                  <li key={name}>
                    <button type="button" disabled={sent} onClick={() => goTo(i)} aria-current={now ? "step" : undefined} className="group flex w-full cursor-pointer flex-col gap-2 !rounded-none py-1 text-start disabled:cursor-default">
                      <span data-in="" data-tick="" className="block h-1.5 w-full rounded-full transition-colors duration-300" style={{ background: now ? ORANGE : done ? PURPLE : "var(--nc-ring)" }} />
                      <span className={`nc-mono flex flex-wrap items-center gap-x-1.5 text-[9px] font-medium uppercase transition-colors duration-200 md:text-[11px] ${now ? "text-black" : "text-black/45 group-hover:text-black"}`}>
                        <span dir="ltr" className="opacity-60">{pad2(i + 1)}</span>{w.steps[i]}
                        {OPTIONAL.includes(name) && <span className="hidden text-black/35 md:inline">· {w.optional}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </form>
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
