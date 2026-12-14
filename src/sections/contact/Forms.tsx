import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { useI18n } from "@/i18n";
import { submitContactForm } from "@/lib/contact";
import { BRIEF_EMAIL_KEY, ORANGE, PURPLE, gsap, pad2, prefersReduced, useGSAP } from "@/sections/home-new/shared";
import { Cta } from "@/sections/home-new/Cta";

/**
 * Start a project with a plain form: four numbered, labelled fields (name, email, service, optional details).
 * Beside it a work order prints itself as you type, which is exactly what reaches us, and it is stamped
 * "Received" once it is sent. The brief goes to /api/contact; if that fails, WhatsApp and email carry the
 * same text.
 */

const SERVICE_KEYS = ["lms", "website", "mobile", "uiux", "erp"] as const;
type Service = (typeof SERVICE_KEYS)[number];
type Values = { name: string; email: string; service: string; details: string };
type Key = keyof Values;
const EMPTY: Values = { name: "", email: "", service: "", details: "" };
/** Same caps as the server (src/routes/api/contact.ts). */
const MAX = { name: 100, email: 254, details: 4000 } as const;

const WORDS = {
  en: {
    labels: { name: "Your name", email: "Your email", service: "What do you need?", details: "Anything else?" },
    holders: { name: "e.g. Sara Ahmed", email: "you@company.com", details: "The goal, a deadline, a link. Or leave it empty." },
    required: "Required", optional: "Optional",
    services: { lms: "LMS platform", website: "Website", mobile: "Mobile app", uiux: "UI/UX design", erp: "ERP system" } as Record<Service, string>,
    send: "Send", sending: "Sending…", sent: "Received. We will reply within 24 hours.", again: "Start a new one",
    fail: "We could not send it from here. Send the same brief yourself:", limited: "Too many sends from your connection. Try again later, or send the same brief directly:", whatsapp: "On WhatsApp", mail: "By email", subject: "New project brief",
    bTitle: ["Tell us about", "your project."], bNote: "Four questions, one of them optional. The work order is exactly what we receive.",
    order: "Work order", client: "Client", reply: "Reply to", need: "Needs", notes: "Notes", replyIn: "Reply within", hours: "24 hours", blank: "…", stamp: "Received", sendOrder: "Send the order",
  },
  ar: {
    labels: { name: "اسمك", email: "بريدك الإلكتروني", service: "ماذا تحتاج؟", details: "أي شيء آخر؟" },
    holders: { name: "مثال: سارة أحمد", email: "you@company.com", details: "الهدف، موعد التسليم، رابط. أو اتركها فارغة." },
    required: "مطلوب", optional: "اختياري",
    services: { lms: "منصّة تعليمية LMS", website: "موقع إلكتروني", mobile: "تطبيق جوال", uiux: "تصميم واجهات UI/UX", erp: "نظام ERP" } as Record<Service, string>,
    send: "أرسل", sending: "جارٍ الإرسال…", sent: "وصلنا طلبك. سنرد عليك خلال 24 ساعة.", again: "ابدأ طلبًا جديدًا",
    fail: "تعذّر الإرسال من هنا. أرسل الطلب نفسه بنفسك:", limited: "أرسلت طلبات كثيرة في وقت قصير. حاول لاحقًا، أو أرسل الطلب نفسه مباشرة:", whatsapp: "على واتساب", mail: "بالبريد", subject: "طلب مشروع جديد",
    bTitle: ["احكِ لنا", "عن مشروعك."], bNote: "أربعة أسئلة، واحد منها اختياري. بطاقة الطلب هي ما سيصلنا بالضبط.",
    order: "طلب عمل", client: "العميل", reply: "الرد على", need: "المطلوب", notes: "ملاحظات", replyIn: "الرد خلال", hours: "24 ساعة", blank: "…", stamp: "تم الاستلام", sendOrder: "أرسل الطلب",
  },
};

/* ───────────────────────── shared state ───────────────────────── */

function useBrief() {
  const { t, lang, isRTL } = useI18n();
  const k = t.contact;
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  const schema = useMemo(() => z.object({
    name: z.string().min(2, k.validation.name).max(MAX.name, k.validation.name),
    email: z.string().email(k.validation.email).max(MAX.email, k.validation.email),
    service: z.string().min(1, k.validation.service),
    details: z.string().max(MAX.details).optional(),
  }), [k.validation]);
  const [values, setValues] = useState<Values>(EMPTY);
  // An email typed into the footer's field arrives here, once.
  useEffect(() => {
    try {
      const email = sessionStorage.getItem(BRIEF_EMAIL_KEY);
      if (!email) return;
      sessionStorage.removeItem(BRIEF_EMAIL_KEY);
      setValues((v) => (v.email ? v : { ...v, email: email.slice(0, MAX.email) }));
    } catch {
      /* storage blocked: nothing to hand over */
    }
  }, []);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "network" | "limited">("idle");
  /** Honeypot: a hidden field only bots fill in. */
  const trap = useRef<HTMLInputElement>(null);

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
      const res = await submitContactForm({ ...clean, company: trap.current?.value ?? "" });
      setStatus(res.ok ? "sent" : res.status === 429 ? "limited" : "error");
      return res.ok;
    } catch { setStatus("network"); return false; }
  };
  const reset = () => { setValues(EMPTY); setErrors({}); setStatus("idle"); };
  const service = values.service ? w.services[values.service as Service] : "";
  const plain = [`${w.client}: ${values.name.trim() || "…"}`, `${w.reply}: ${values.email.trim() || "…"}`, `${w.need}: ${service || "…"}`, values.details.trim() ? `${w.notes}: ${values.details.trim()}` : ""].filter(Boolean).join("\n");
  return { k, w, lang, isRTL, values, set, errors, check, send, status, reset, service, plain, failed: status === "error" || status === "network" || status === "limited", trap };
}
type Brief = ReturnType<typeof useBrief>;

function Fallback({ b, dark = false }: { b: Brief; dark?: boolean }) {
  if (!b.failed) return null;
  return (
    <div role="alert" className="mt-4 flex flex-wrap items-center gap-2">
      <span className={`me-1 w-full text-[13px] font-medium ${dark ? "text-white/75" : "text-black/65"}`}>{b.status === "limited" ? b.w.limited : b.w.fail}</span>
      <a href={`https://wa.me/201000115851?text=${encodeURIComponent(b.plain)}`} target="_blank" rel="noreferrer" className={`flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-medium ${dark ? "bg-white text-black" : "bg-black text-white"}`}><span className="h-2 w-2 rounded-full bg-[#25D366]" />{b.w.whatsapp}</a>
      <a href={`mailto:${b.k.info.emailValue}?subject=${encodeURIComponent(b.w.subject)}&body=${encodeURIComponent(b.plain)}`} className={`flex h-10 cursor-pointer items-center rounded-full border px-4 text-[13px] font-medium ${dark ? "border-white/35 text-white" : "border-black/25"}`}>{b.w.mail}</a>
    </div>
  );
}

function Tag({ need, b }: { need: boolean; b: Brief }) {
  return <span className={`nc-mono rounded-full px-2 py-1 text-[9px] font-medium uppercase md:text-[10px] ${need ? "bg-black text-white nc-keep" : "bg-black/[0.07] text-black/60"}`}>{need ? b.w.required : b.w.optional}</span>;
}

const INPUT = "w-full !rounded-none border-0 border-b-2 bg-transparent pb-2 pt-1 text-[clamp(1.3rem,2.2vw,1.9rem)] font-medium outline-none transition-colors duration-200 placeholder:text-black/25";

function SendButton({ b, label, onClick, dark = false }: { b: Brief; label: string; onClick?: () => void; dark?: boolean }) {
  return <Cta type={onClick ? "button" : "submit"} onClick={onClick} disabled={b.status === "sending"} tone={dark ? "paper" : "ink"} large>{b.status === "sending" ? b.w.sending : label}</Cta>;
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
      <input type={type} dir={key === "email" ? "ltr" : undefined} autoComplete={key} maxLength={MAX[key]} value={values[key]} disabled={sent} onChange={(e) => set(key, e.target.value)} onBlur={() => values[key] && check(key)} placeholder={w.holders[key]}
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
        <input ref={b.trap} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" defaultValue="" className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" />
        <h1 className="nc-tight text-[clamp(2.2rem,5vw,4.6rem)] font-medium leading-[1]"><span className="block">{w.bTitle[0]}</span><span className="block" style={{ color: ORANGE }}>{w.bTitle[1]}</span></h1>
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
            <textarea rows={3} maxLength={MAX.details} value={values.details} disabled={sent} onChange={(e) => set("details", e.target.value)} placeholder={w.holders.details} className={`${INPUT} mt-2 resize-none !text-[clamp(1.05rem,1.6vw,1.3rem)]`} style={{ borderColor: values.details ? PURPLE : "var(--nc-ring)" }} />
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

export { ReceiptForm as BriefForm };
