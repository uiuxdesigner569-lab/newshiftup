import { useMemo, useRef, useState, type ReactNode } from "react";
import { z } from "zod";
import { useI18n } from "@/i18n";
import { submitContactForm } from "@/lib/contact";
import { ORANGE, PURPLE, gsap, pad2, prefersReduced, useGSAP } from "@/sections/home-new/shared";

/**
 * Three ways to start a project, all sending the same brief (name, email, service, optional details) to
 * /api/contact, with WhatsApp and email as a way out if that fails:
 *  b · receipt: a plain form with numbered, labelled fields; beside it a work order prints itself as you
 *      type, and is stamped when it is sent.
 *  c · cards: one question per card. Answer and the card is thrown off the stack; the last card reads the
 *      whole brief back before it goes.
 *  d · tiles: start from what you need. Pick one of five large tiles and only two fields open under it.
 */

export type FormLook = "a" | "b" | "c" | "d";
export const FORM_LOOKS: FormLook[] = ["a", "b", "c", "d"];

const SERVICE_KEYS = ["lms", "website", "mobile", "uiux", "erp"] as const;
type Service = (typeof SERVICE_KEYS)[number];
type Values = { name: string; email: string; service: string; details: string };
type Key = keyof Values;
const EMPTY: Values = { name: "", email: "", service: "", details: "" };

const WORDS = {
  en: {
    labels: { name: "Your name", email: "Your email", service: "What do you need?", details: "Anything else?" },
    holders: { name: "e.g. Sara Ahmed", email: "you@company.com", details: "The goal, a deadline, a link. Or leave it empty." },
    required: "Required", optional: "Optional",
    services: { lms: "LMS platform", website: "Website", mobile: "Mobile app", uiux: "UI/UX design", erp: "ERP system" } as Record<Service, string>,
    hints: { lms: "Courses, students and payments in one place", website: "A site that sells, explains or books", mobile: "iOS and Android, one codebase", uiux: "Screens people understand at first sight", erp: "Your daily operations in one system" } as Record<Service, string>,
    send: "Send", sending: "Sending…", sent: "Received. We will reply within 24 hours.", again: "Start a new one",
    fail: "We could not send it from here. Send the same brief yourself:", whatsapp: "On WhatsApp", mail: "By email", subject: "New project brief",
    // b · receipt
    bTitle: ["Tell us about", "your project."], bNote: "Four questions, one of them optional. The work order is exactly what we receive.",
    order: "Work order", client: "Client", reply: "Reply to", need: "Needs", notes: "Notes", replyIn: "Reply within", hours: "24 hours", blank: "…", stamp: "Received", sendOrder: "Send the order",
    // c · cards
    cTitle: "One question at a time.", q: "Question", of: "of", next: "Next", back: "Back", skip: "Skip", review: "Check it, then send", edit: "Edit",
    asks: { name: "First, what should we call you?", service: "What would you like us to build?", email: "Where should we send our reply?", details: "Anything we should know first?" },
    // d · tiles
    dTitle: ["What should we", "build for you?"], dNote: "Pick one. Then two short fields and you are done.", dGot: "Great, {s}. Two things and we start:", dMore: "+ Add details", change: "Change",
  },
  ar: {
    labels: { name: "اسمك", email: "بريدك الإلكتروني", service: "ماذا تحتاج؟", details: "أي شيء آخر؟" },
    holders: { name: "مثال: سارة أحمد", email: "you@company.com", details: "الهدف، موعد التسليم، رابط. أو اتركها فارغة." },
    required: "مطلوب", optional: "اختياري",
    services: { lms: "منصّة تعليمية LMS", website: "موقع إلكتروني", mobile: "تطبيق جوال", uiux: "تصميم واجهات UI/UX", erp: "نظام ERP" } as Record<Service, string>,
    hints: { lms: "الدورات والطلاب والمدفوعات في مكان واحد", website: "موقع يبيع أو يشرح أو يستقبل الحجوزات", mobile: "iOS وAndroid بكود واحد", uiux: "شاشات يفهمها المستخدم من أول نظرة", erp: "عمليات شركتك اليومية في نظام واحد" } as Record<Service, string>,
    send: "أرسل", sending: "جارٍ الإرسال…", sent: "وصلنا طلبك. سنرد عليك خلال 24 ساعة.", again: "ابدأ طلبًا جديدًا",
    fail: "تعذّر الإرسال من هنا. أرسل الطلب نفسه بنفسك:", whatsapp: "على واتساب", mail: "بالبريد", subject: "طلب مشروع جديد",
    bTitle: ["احكِ لنا", "عن مشروعك."], bNote: "أربعة أسئلة، واحد منها اختياري. بطاقة الطلب هي ما سيصلنا بالضبط.",
    order: "طلب عمل", client: "العميل", reply: "الرد على", need: "المطلوب", notes: "ملاحظات", replyIn: "الرد خلال", hours: "24 ساعة", blank: "…", stamp: "تم الاستلام", sendOrder: "أرسل الطلب",
    cTitle: "سؤال واحد في كل مرة.", q: "سؤال", of: "من", next: "التالي", back: "رجوع", skip: "تخطّي", review: "راجع طلبك ثم أرسله", edit: "تعديل",
    asks: { name: "أولًا، بماذا نناديك؟", service: "ما الذي تريد أن نبنيه لك؟", email: "على أي بريد نرسل ردّنا؟", details: "هل هناك ما يجب أن نعرفه قبل أن نبدأ؟" },
    dTitle: ["ماذا تريد", "أن نبني لك؟"], dNote: "اختر واحدًا، ثم خانتان قصيرتان وانتهينا.", dGot: "ممتاز، {s}. شيئان فقط ونبدأ:", dMore: "+ أضف تفاصيل", change: "تغيير",
  },
};

/* ───────────────────────── shared state ───────────────────────── */

function useBrief() {
  const { t, lang, isRTL } = useI18n();
  const k = t.contact;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const schema = useMemo(() => z.object({
    name: z.string().min(2, k.validation.name),
    email: z.string().email(k.validation.email),
    service: z.string().min(1, k.validation.service),
    details: z.string().optional(),
  }), [k.validation]);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "network">("idle");

  const set = (name: Key, value: string) => { setValues((v) => ({ ...v, [name]: value })); if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined })); };
  /** Checks one field; returns true when it is fine. */
  const check = (name: Key) => {
    if (name === "details") return true;
    const r = schema.shape[name].safeParse(values[name].trim());
    setErrors((e) => ({ ...e, [name]: r.success ? undefined : r.error.issues[0]?.message }));
    return r.success;
  };
  const send = async () => {
    const clean = { name: values.name.trim(), email: values.email.trim(), service: values.service, details: values.details.trim() };
    const r = schema.safeParse(clean);
    if (!r.success) {
      const next: Partial<Record<Key, string>> = {};
      r.error.issues.forEach((i) => { const key = i.path[0] as Key; if (!next[key]) next[key] = i.message; });
      setErrors(next);
      return false;
    }
    setStatus("sending");
    try {
      const res = await submitContactForm({ ...clean, company: "" });
      setStatus(res.ok ? "sent" : "error");
      return res.ok;
    } catch { setStatus("network"); return false; }
  };
  const reset = () => { setValues(EMPTY); setErrors({}); setStatus("idle"); };
  const service = values.service ? w.services[values.service as Service] : "";
  const plain = [`${w.client}: ${values.name.trim() || "…"}`, `${w.reply}: ${values.email.trim() || "…"}`, `${w.need}: ${service || "…"}`, values.details.trim() ? `${w.notes}: ${values.details.trim()}` : ""].filter(Boolean).join("\n");
  return { k, w, lang, isRTL, values, set, errors, check, send, status, reset, service, plain, failed: status === "error" || status === "network" };
}
type Brief = ReturnType<typeof useBrief>;

function Fallback({ b, dark = false }: { b: Brief; dark?: boolean }) {
  if (!b.failed) return null;
  return (
    <div role="alert" className="mt-4 flex flex-wrap items-center gap-2">
      <span className={`me-1 w-full text-[13px] font-medium ${dark ? "text-white/75" : "text-black/65"}`}>{b.w.fail}</span>
      <a href={`https://wa.me/201000115851?text=${encodeURIComponent(b.plain)}`} target="_blank" rel="noreferrer" className={`flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-medium ${dark ? "bg-white text-black" : "bg-black text-white"}`}><span className="h-2 w-2 rounded-full bg-[#25D366]" />{b.w.whatsapp}</a>
      <a href={`mailto:${b.k.info.emailValue}?subject=${encodeURIComponent(b.w.subject)}&body=${encodeURIComponent(b.plain)}`} className={`flex h-10 cursor-pointer items-center rounded-full border px-4 text-[13px] font-medium ${dark ? "border-white/35 text-white" : "border-black/25"}`}>{b.w.mail}</a>
    </div>
  );
}

function Tag({ need, b }: { need: boolean; b: Brief }) {
  return <span className={`nc-mono rounded-full px-2 py-1 text-[9px] font-medium uppercase md:text-[10px] ${need ? "bg-black text-white nc-keep" : "bg-black/[0.07] text-black/60"}`}>{need ? b.w.required : b.w.optional}</span>;
}

const INPUT = "w-full !rounded-none border-0 border-b-2 bg-transparent pb-2 pt-1 text-[clamp(1.3rem,2.2vw,1.9rem)] font-medium outline-none transition-colors duration-200 placeholder:text-black/25";
const Arrow = ({ bg = ORANGE }: { bg?: string }) => <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:-rotate-45 rtl:-scale-x-100 md:h-10 md:w-10" style={{ background: bg }}>→</span>;

function SendButton({ b, label, onClick, dark = false }: { b: Brief; label: string; onClick?: () => void; dark?: boolean }) {
  return (
    <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={b.status === "sending"} className={`group flex h-12 cursor-pointer items-center gap-3 !rounded-full pe-1.5 ps-6 text-[15px] font-medium transition-transform duration-200 hover:scale-[1.03] disabled:opacity-60 md:h-14 ${dark ? "bg-white text-black" : "nc-keep bg-black text-white"}`}>
      {b.status === "sending" ? b.w.sending : label}<Arrow />
    </button>
  );
}

/* ───────────────────────── b · receipt ───────────────────────── */

function ReceiptForm() {
  const b = useBrief();
  const { w, values, errors, set, check } = b;
  const root = useRef<HTMLDivElement>(null);
  const sent = b.status === "sent";
  const [no] = useState(() => String(Date.now()).slice(-5));

  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.fromTo("[data-field]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "ncOut", stagger: 0.08, delay: 0.3 });
    gsap.fromTo("[data-ticket]", { autoAlpha: 0, y: 80, rotation: b.isRTL ? -4 : 4 }, { autoAlpha: 1, y: 0, rotation: b.isRTL ? -1.5 : 1.5, duration: 1.1, ease: "back.out(1.4)", delay: 0.5 });
  }, { scope: root, dependencies: [b.lang] });
  // A line of the order prints again when its value changes.
  const line = useRef<Record<string, string>>({});
  useGSAP(() => {
    if (prefersReduced()) return;
    (["name", "email", "service", "details"] as Key[]).forEach((key) => {
      if (line.current[key] === values[key]) return;
      const fresh = !line.current[key] && values[key];
      line.current[key] = values[key];
      if (fresh) gsap.fromTo(`[data-line="${key}"]`, { autoAlpha: 0, x: b.isRTL ? 12 : -12 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: "power2.out" });
    });
  }, { scope: root, dependencies: [values] });
  useGSAP(() => {
    if (!sent || prefersReduced()) return;
    gsap.fromTo("[data-stamp]", { autoAlpha: 0, scale: 2.4, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -12, duration: 0.55, ease: "back.out(2.2)" });
    gsap.fromTo("[data-ticket]", { y: 0 }, { y: 10, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out", delay: 0.4 });
  }, { scope: root, dependencies: [sent] });

  const field = (key: "name" | "email", n: number, type: string) => (
    <label data-field="" className="block">
      <span className="flex items-center gap-3"><span dir="ltr" className="nc-mono text-[11px] text-black/40">{pad2(n)}</span><span className="text-[15px] font-medium md:text-base">{w.labels[key]}</span><Tag need b={b} /></span>
      <input type={type} dir={key === "email" ? "ltr" : undefined} autoComplete={key} value={values[key]} disabled={sent} onChange={(e) => set(key, e.target.value)} onBlur={() => values[key] && check(key)} placeholder={w.holders[key]}
        className={`${INPUT} mt-2 ${key === "email" && b.isRTL ? "text-right" : ""}`} style={{ borderColor: errors[key] ? "#e5484d" : values[key] ? PURPLE : "var(--nc-ring)" }} />
      {errors[key] && <span className="mt-1.5 block text-[13px] font-medium text-[#e5484d]">{errors[key]}</span>}
    </label>
  );
  const row = (key: Key, label: string, value: string, ltr = false) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-black/20 py-2.5">
      <span className="nc-mono shrink-0 text-[10px] uppercase text-black/50">{label}</span>
      <span data-line={key} dir={ltr ? "ltr" : undefined} className={`min-w-0 break-words text-end text-[15px] font-medium ${value ? "" : "text-black/25"}`}>{value || w.blank}</span>
    </div>
  );

  return (
    <div ref={root} className="mt-10 grid items-start gap-10 md:mt-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-[5vw]">
      <form noValidate onSubmit={(e) => { e.preventDefault(); void b.send(); }}>
        <h2 className="nc-tight text-[clamp(2.2rem,5vw,4.6rem)] font-medium leading-[1]"><span className="block">{w.bTitle[0]}</span><span className="block" style={{ color: ORANGE }}>{w.bTitle[1]}</span></h2>
        <p className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-black/60">{w.bNote}</p>
        <div className="mt-10 grid gap-9">
          {field("name", 1, "text")}
          {field("email", 2, "email")}
          <div data-field="" role="radiogroup" aria-label={w.labels.service}>
            <span className="flex items-center gap-3"><span dir="ltr" className="nc-mono text-[11px] text-black/40">03</span><span className="text-[15px] font-medium md:text-base">{w.labels.service}</span><Tag need b={b} /></span>
            <div className="mt-3 flex flex-wrap gap-2">
              {SERVICE_KEYS.map((s) => {
                const on = values.service === s;
                return <button key={s} type="button" role="radio" aria-checked={on} disabled={sent} onClick={() => set("service", s)} className={`h-11 cursor-pointer !rounded-full border px-4 text-[14px] font-medium transition-[background-color,color,border-color,transform] duration-200 hover:-translate-y-0.5 ${on ? "nc-keep border-transparent text-white" : "border-black/20 hover:border-black"}`} style={on ? { background: PURPLE } : undefined}>{w.services[s]}</button>;
              })}
            </div>
            {errors.service && <span className="mt-1.5 block text-[13px] font-medium text-[#e5484d]">{errors.service}</span>}
          </div>
          <label data-field="" className="block">
            <span className="flex items-center gap-3"><span dir="ltr" className="nc-mono text-[11px] text-black/40">04</span><span className="text-[15px] font-medium md:text-base">{w.labels.details}</span><Tag need={false} b={b} /></span>
            <textarea rows={3} value={values.details} disabled={sent} onChange={(e) => set("details", e.target.value)} placeholder={w.holders.details} className={`${INPUT} mt-2 resize-none !text-[clamp(1.05rem,1.6vw,1.3rem)]`} style={{ borderColor: values.details ? PURPLE : "var(--nc-ring)" }} />
          </label>
        </div>
      </form>

      {/* The order, as it will reach us */}
      <div className="lg:sticky lg:top-28">
        <div data-ticket="" className="nc-keep relative bg-white px-6 pb-10 pt-7 text-black shadow-[0_40px_70px_-40px_rgba(0,0,0,.45)] md:px-8" style={{ WebkitMaskImage: "linear-gradient(#000,#000), radial-gradient(circle at 10px 0, transparent 9px, #000 9.5px)", WebkitMaskSize: "100% calc(100% - 10px), 20px 10px", WebkitMaskPosition: "top, bottom", WebkitMaskRepeat: "no-repeat, repeat-x", maskImage: "linear-gradient(#000,#000), radial-gradient(circle at 10px 0, transparent 9px, #000 9.5px)", maskSize: "100% calc(100% - 10px), 20px 10px", maskPosition: "top, bottom", maskRepeat: "no-repeat, repeat-x" }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="nc-mono text-[10px] uppercase text-black/50">{w.order}</p>
              <p className="nc-tight mt-1 text-2xl font-medium">SHIFT UP</p>
            </div>
            <p dir="ltr" className="nc-mono text-[11px] text-black/50">N° {no}</p>
          </div>
          <div className="mt-6 border-t-2 border-black">
            {row("name", w.client, values.name.trim())}
            {row("email", w.reply, values.email.trim(), true)}
            {row("service", w.need, b.service)}
            {values.details.trim() && row("details", w.notes, values.details.trim())}
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="nc-mono text-[10px] uppercase text-black/50">{w.replyIn}</span>
            <span className="text-[15px] font-semibold" style={{ color: ORANGE }}>{w.hours}</span>
          </div>
          <div className="mt-7">
            {sent ? (
              <div>
                <p className="text-[15px] font-medium">{w.sent}</p>
                <button type="button" onClick={b.reset} className="mt-4 h-11 cursor-pointer !rounded-full border border-black/25 px-5 text-[14px] font-medium hover:border-black">{w.again}</button>
              </div>
            ) : <SendButton b={b} label={w.sendOrder} onClick={() => void b.send()} />}
            <Fallback b={b} />
          </div>
          {sent && <span data-stamp="" className="pointer-events-none absolute bottom-8 end-6 flex h-28 w-28 items-center justify-center rounded-full border-[3px] text-center text-[15px] font-bold uppercase leading-tight" style={{ color: PURPLE, borderColor: PURPLE, rotate: "-12deg" }}>{w.stamp}</span>}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── c · cards ───────────────────────── */

const STEPS: Key[] = ["name", "service", "email", "details"];

function CardsForm() {
  const b = useBrief();
  const { w, values, errors, set, check } = b;
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [step, setStep] = useState(0);
  const way = useRef(1);
  const sent = b.status === "sent";
  const total = STEPS.length + 1; // the last card reads everything back
  const key = STEPS[step] as Key | undefined;

  useGSAP(() => {
    if (prefersReduced()) { input.current?.focus({ preventScroll: true }); return; }
    const d = way.current * (b.isRTL ? -1 : 1);
    gsap.fromTo("[data-card]", { autoAlpha: 0, x: d * 60, y: 30, rotation: d * 4, scale: 0.94 }, { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: "back.out(1.5)" });
    gsap.fromTo("[data-ghost]", { y: 10 }, { y: 0, duration: 0.6, ease: "ncOut", stagger: 0.05 });
    if (step > 0) input.current?.focus({ preventScroll: true });
  }, { scope: root, dependencies: [step, sent] });

  /** The card leaves the stack, thrown to the side the reader is moving to, then the next one comes up. */
  const move = (to: number) => {
    way.current = to > step ? 1 : -1;
    if (prefersReduced()) { setStep(to); return; }
    const d = way.current * (b.isRTL ? 1 : -1);
    gsap.to("[data-card]", { x: d * 420, y: -40, rotation: d * 16, autoAlpha: 0, duration: 0.45, ease: "power2.in", onComplete: () => setStep(to) });
  };
  const next = () => {
    if (key && !check(key)) { gsap.fromTo("[data-card]", { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1.2,0.3)" }); return; }
    move(step + 1);
  };
  const submit = async () => { const ok = await b.send(); if (!ok) { const bad = STEPS.findIndex((s) => s !== "details" && !b.values[s].trim()); if (bad >= 0) move(bad); } };

  return (
    <div ref={root} className="mt-10 md:mt-14">
      <div className="mx-auto max-w-[760px]">
        <div className="flex items-end justify-between gap-6">
          <h2 className="nc-tight text-[clamp(2rem,4.4vw,3.8rem)] font-medium leading-[1.02]">{w.cTitle}</h2>
          <span dir="ltr" className="nc-mono shrink-0 pb-1 text-[11px] text-black/50">{pad2(Math.min(step + 1, total))} / {pad2(total)}</span>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-1.5" aria-hidden="true">
          {Array.from({ length: total }).map((_, i) => <span key={i} className="h-1.5 rounded-full transition-colors duration-300" style={{ background: i < step || sent ? PURPLE : i === step ? ORANGE : "var(--nc-ring)" }} />)}
        </div>

        <div className="relative mt-8">
          {/* The cards still waiting, peeking out from under the one on top */}
          {[2, 1].map((n) => step + n < total + 1 && !sent && <div key={n} data-ghost="" aria-hidden="true" className="absolute inset-x-0 top-0 h-full rounded-[30px] border border-black/10 bg-white/70" style={{ transform: `translateY(${n * 14}px) scale(${1 - n * 0.04})`, zIndex: -n }} />)}
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (key) next(); else void submit(); }} data-card="" className="nc-keep relative min-h-[360px] rounded-[30px] p-7 text-black shadow-[0_40px_70px_-45px_rgba(0,0,0,.5)] md:min-h-[400px] md:p-10" style={{ background: sent ? PURPLE : "#ffffff", color: sent ? "#fff" : undefined }}>
            {sent ? (
              <div className="flex min-h-[300px] flex-col justify-between">
                <p className="nc-tight text-[clamp(1.8rem,3.6vw,3rem)] font-medium leading-[1.08]">{w.sent}</p>
                <button type="button" onClick={() => { b.reset(); setStep(0); }} className="self-start h-11 cursor-pointer !rounded-full bg-white px-5 text-[14px] font-medium text-black">{w.again}</button>
              </div>
            ) : key ? (
              <div className="flex min-h-[300px] flex-col">
                <p className="nc-mono flex items-center gap-3 text-[11px] uppercase text-black/50">{w.q} <span dir="ltr">{pad2(step + 1)}</span> {w.of} <span dir="ltr">{pad2(total)}</span><Tag need={key !== "details"} b={b} /></p>
                <label htmlFor={`brief-${key}`} className="nc-tight mt-4 block text-[clamp(1.7rem,3.4vw,2.8rem)] font-medium leading-[1.08]">{w.asks[key]}</label>
                <div className="mt-7">
                  {key === "service" ? (
                    <div role="radiogroup" aria-label={w.labels.service} className="grid gap-2 sm:grid-cols-2">
                      {SERVICE_KEYS.map((s) => {
                        const on = values.service === s;
                        return <button key={s} type="button" role="radio" aria-checked={on} onClick={() => { set("service", s); way.current = 1; window.setTimeout(() => move(step + 1), 260); }} className={`flex min-h-[54px] cursor-pointer items-center justify-between gap-3 !rounded-2xl border px-4 text-start text-[15px] font-medium transition-[background-color,color,border-color] duration-200 ${on ? "border-transparent bg-black text-white" : "border-black/15 hover:border-black"}`}>{w.services[s]}<span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: on ? ORANGE : "rgba(0,0,0,.12)" }} /></button>;
                      })}
                    </div>
                  ) : key === "details" ? (
                    <textarea id="brief-details" ref={(el) => { input.current = el; }} rows={3} value={values.details} onChange={(e) => set("details", e.target.value)} placeholder={w.holders.details} className={`${INPUT} resize-none !text-[clamp(1.1rem,1.8vw,1.4rem)]`} style={{ borderColor: values.details ? PURPLE : "rgba(0,0,0,.18)" }} />
                  ) : (
                    <input id={`brief-${key}`} ref={(el) => { input.current = el; }} type={key === "email" ? "email" : "text"} dir={key === "email" ? "ltr" : undefined} autoComplete={key} value={values[key]} onChange={(e) => set(key, e.target.value)} placeholder={w.holders[key]} className={`${INPUT} ${key === "email" && b.isRTL ? "text-right" : ""}`} style={{ borderColor: errors[key] ? "#e5484d" : values[key] ? PURPLE : "rgba(0,0,0,.18)" }} />
                  )}
                  {errors[key] && <span className="mt-2 block text-[13px] font-medium text-[#e5484d]">{errors[key]}</span>}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                  {step > 0 ? <button type="button" onClick={() => move(step - 1)} className="nc-mono h-11 cursor-pointer !rounded-full px-1 text-[11px] font-medium uppercase text-black/55 hover:text-black">{w.back}</button> : <span />}
                  <div className="flex items-center gap-2">
                    {key === "details" && !values.details.trim() && <button key="skip" type="button" onClick={() => move(step + 1)} className="nc-mono h-11 cursor-pointer !rounded-full px-4 text-[11px] font-medium uppercase text-black/55 hover:text-black">{w.skip}</button>}
                    {key !== "service" && <button key="next" type="submit" className="group flex h-12 cursor-pointer items-center gap-3 !rounded-full bg-black pe-1.5 ps-5 text-[15px] font-medium text-white">{w.next}<Arrow /></button>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[300px] flex-col">
                <p className="nc-mono text-[11px] uppercase text-black/50">{w.review}</p>
                <dl className="mt-5 grid gap-0">
                  {STEPS.map((s, i) => (s !== "details" || values.details.trim()) && (
                    <div key={s} className="flex items-baseline justify-between gap-4 border-b border-black/10 py-3">
                      <dt className="shrink-0 text-[13px] text-black/55">{w.labels[s]}</dt>
                      <dd dir={s === "email" ? "ltr" : undefined} className="min-w-0 flex-1 break-words text-end text-[16px] font-medium">{s === "service" ? b.service : values[s]}</dd>
                      <button type="button" onClick={() => move(i)} className="nc-mono shrink-0 cursor-pointer text-[10px] uppercase underline underline-offset-4 text-black/50 hover:text-black">{w.edit}</button>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                  <button type="button" onClick={() => move(step - 1)} className="nc-mono h-11 cursor-pointer !rounded-full px-1 text-[11px] font-medium uppercase text-black/55 hover:text-black">{w.back}</button>
                  <SendButton b={b} label={w.send} />
                </div>
                <Fallback b={b} />
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── d · tiles ───────────────────────── */

function TilesForm() {
  const b = useBrief();
  const { w, values, errors, set, check } = b;
  const root = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const sent = b.status === "sent";
  const picked = values.service as Service | "";

  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.fromTo("[data-tile]", { autoAlpha: 0, y: 50, rotation: (i) => (i % 2 ? 3 : -3) }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.85, ease: "back.out(1.4)", stagger: 0.07, delay: 0.3 });
  }, { scope: root, dependencies: [b.lang] });
  useGSAP(() => {
    if (!picked || prefersReduced()) return;
    gsap.fromTo("[data-open]", { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.7, ease: "ncOut" });
    gsap.fromTo(`[data-tile="${picked}"]`, { scale: 0.94 }, { scale: 1, duration: 0.7, ease: "elastic.out(1,0.5)" });
    const panel = root.current?.querySelector<HTMLElement>("[data-open]");
    window.setTimeout(() => { const box = panel?.getBoundingClientRect(); if (box && box.bottom > window.innerHeight) window.scrollBy({ top: Math.min(box.top - 120, box.bottom - window.innerHeight + 40), behavior: "smooth" }); panel?.querySelector("input")?.focus({ preventScroll: true }); }, 450);
  }, { scope: root, dependencies: [!!picked] });
  useGSAP(() => {
    if (!more || prefersReduced()) return;
    gsap.fromTo("[data-more]", { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.5, ease: "ncOut" });
  }, { scope: root, dependencies: [more] });

  const field = (key: "name" | "email") => (
    <label className="block">
      <span className="flex items-center gap-3 text-[14px] font-medium text-white/80">{w.labels[key]}</span>
      <input type={key === "email" ? "email" : "text"} dir={key === "email" ? "ltr" : undefined} autoComplete={key} value={values[key]} disabled={sent} onChange={(e) => set(key, e.target.value)} onBlur={() => values[key] && check(key)} placeholder={w.holders[key]}
        className={`mt-2 h-14 w-full !rounded-2xl border bg-white/[0.06] px-4 text-[17px] font-medium text-white outline-none transition-colors duration-200 placeholder:text-white/30 focus:bg-white/[0.1] ${key === "email" && b.isRTL ? "text-right" : ""}`} style={{ borderColor: errors[key] ? "#ff8f8f" : values[key] ? ORANGE : "rgba(255,255,255,.15)" }} />
      {errors[key] && <span className="mt-1.5 block text-[13px] font-medium text-[#ff8f8f]">{errors[key]}</span>}
    </label>
  );

  return (
    <div ref={root} className="mt-10 md:mt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="nc-tight text-[clamp(2.2rem,5vw,4.6rem)] font-medium leading-[1]"><span className="block">{w.dTitle[0]}</span><span className="block" style={{ color: ORANGE }}>{w.dTitle[1]}</span></h2>
        <p className="max-w-[22rem] pb-2 text-[15px] leading-relaxed text-black/60">{w.dNote}</p>
      </div>
      <div role="radiogroup" aria-label={w.labels.service} className="mt-9 grid grid-cols-2 gap-2.5 md:grid-cols-5 md:gap-3">
        {SERVICE_KEYS.map((s, i) => {
          const on = picked === s;
          const dim = picked && !on;
          return (
            <button key={s} data-tile={s} type="button" role="radio" aria-checked={on} disabled={sent} onClick={() => set("service", s)}
              className={`group relative flex min-h-[170px] cursor-pointer flex-col justify-between !rounded-[26px] border p-5 text-start transition-[background-color,color,border-color,opacity] duration-300 md:min-h-[240px] md:p-6 ${i === 4 ? "col-span-2 md:col-span-1" : ""} ${on ? "nc-keep border-transparent text-black" : "border-black/10 bg-white hover:border-black"} ${dim ? "opacity-45 hover:opacity-100" : ""}`}
              style={on ? { background: ORANGE } : undefined}>
              <span dir="ltr" className="nc-tight text-[clamp(2.4rem,3.6vw,3.6rem)] font-medium leading-none opacity-20">{pad2(i + 1)}</span>
              <span>
                <span className="nc-tight block text-[clamp(1.2rem,1.6vw,1.6rem)] font-medium leading-tight">{w.services[s]}</span>
                <span className={`mt-1.5 block text-[13px] leading-snug ${on ? "text-black/70" : "text-black/55"}`}>{w.hints[s]}</span>
              </span>
            </button>
          );
        })}
      </div>
      {errors.service && <p className="mt-2 text-[13px] font-medium text-[#e5484d]">{errors.service}</p>}

      {picked && (
        <div data-open="" className="overflow-hidden">
          <form noValidate onSubmit={(e) => { e.preventDefault(); void b.send(); }} className="nc-keep mt-3 rounded-[30px] bg-black p-6 text-white md:p-9">
            {sent ? (
              <div className="flex flex-wrap items-center justify-between gap-5">
                <p className="nc-tight text-[clamp(1.5rem,2.6vw,2.3rem)] font-medium">{w.sent}</p>
                <button type="button" onClick={() => { b.reset(); setMore(false); }} className="h-11 cursor-pointer !rounded-full bg-white px-5 text-[14px] font-medium text-black">{w.again}</button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="nc-tight text-[clamp(1.4rem,2.4vw,2.1rem)] font-medium">{w.dGot.replace("{s}", b.service)}</p>
                  <button type="button" onClick={() => set("service", "")} className="nc-mono h-9 cursor-pointer !rounded-full border border-white/25 px-3.5 text-[10px] uppercase text-white/70 hover:border-white hover:text-white">{w.change}</button>
                </div>
                <div className="mt-6 grid gap-5 md:grid-cols-2">{field("name")}{field("email")}</div>
                {more ? (
                  <div data-more="" className="overflow-hidden">
                    <label className="mt-5 block">
                      <span className="flex items-center gap-3 text-[14px] font-medium text-white/80">{w.labels.details}<span className="nc-mono rounded-full bg-white/10 px-2 py-1 text-[9px] uppercase">{w.optional}</span></span>
                      <textarea rows={3} value={values.details} onChange={(e) => set("details", e.target.value)} placeholder={w.holders.details} className="mt-2 w-full resize-none !rounded-2xl border border-white/15 bg-white/[0.06] p-4 text-[16px] text-white outline-none placeholder:text-white/30" />
                    </label>
                  </div>
                ) : null}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  {!more ? <button type="button" onClick={() => setMore(true)} className="nc-mono h-10 cursor-pointer !rounded-full border border-dashed border-white/30 px-4 text-[11px] uppercase text-white/70 hover:border-white hover:text-white">{w.dMore}</button> : <span />}
                  <SendButton b={b} label={w.send} dark />
                </div>
                <Fallback b={b} dark />
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}

export function BriefForm({ look }: { look: Exclude<FormLook, "a"> }): ReactNode {
  if (look === "b") return <ReceiptForm />;
  if (look === "c") return <CardsForm />;
  return <TilesForm />;
}
