import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { SiFacebook, SiInstagram, SiWhatsapp } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import { useI18n } from "@/i18n";
import { Link } from "@/lib/router-compat";
import { WHATSAPP, prefersReduced, to } from "@/sections/home-new/shared";

/**
 * What every footer idea needs: the site's links, contact details and socials in the current language,
 * plus two small helpers (in view once, copy the email). The five ideas differ only in how they show it.
 */

export const MAPS = "https://www.google.com/maps/search/?api=1&query=El+Shorouk+City+Cairo+Egypt";
export const PHONE = "+20 100 011 5851";
export const HANDLE = "@shiftup_solutions";

const SOCIAL_LIST = [
  { label: "Facebook", href: "https://www.facebook.com/shiftupsolutions/", Icon: SiFacebook },
  { label: "Instagram", href: "https://www.instagram.com/shiftup_solutions", Icon: SiInstagram },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/shift-up-solutions/",
    Icon: FaLinkedinIn,
  },
  { label: "WhatsApp", href: WHATSAPP, Icon: SiWhatsapp },
];

const WORDS = {
  en: {
    top: "Back to top",
    copy: "Copy",
    copied: "Copied",
    start: "Start a project",
    work: "Our work",
    whatsapp: "WhatsApp",
    place: "El Shorouk, Cairo",
    idea: "Your idea",
    cairo: "Cairo",
    // 1 keyboard
    pressShift: "Press Shift",
    pressHint: "or tap the big key",
    // 2 punch card
    punchTitle: "One card. Your whole brief.",
    punchSub:
      "Before screens, programs were punched into paper, one card per line. We still start the same way: your idea, written down, then built.",
    punchCta: "Punch in your idea",
    // 3 receipt
    printAgain: "Print again",
    receiptThanks: "Thank you for scrolling",
    item: "Item",
    qty: "Qty",
    total: "Total",
    shipped: "Shifted up",
    working: "Working software",
    // 4 git
    gitTitle: ["Got an idea?", "Open a branch."],
    gitSub: "Every product we ship started as a branch off someone's idea. Yours merges next.",
    merge: "Merge your idea",
    commits: "commits",
    // 5 board
    backlog: "Backlog",
    boardIdea: "Tell us what you want built in a few lines. We reply within 24 hours.",
    doing: "In progress",
    shipped2: "Shipped",
    dragHint: "Notes can be moved around",
  },
  ar: {
    top: "للأعلى",
    copy: "نسخ",
    copied: "تم النسخ",
    start: "ابدأ مشروعك",
    work: "أعمالنا",
    whatsapp: "واتساب",
    place: "الشروق، القاهرة",
    idea: "فكرتك",
    cairo: "القاهرة",
    pressShift: "اضغط Shift",
    pressHint: "أو المس الزر الكبير",
    punchTitle: "كارت واحد. فكرتك كلها.",
    punchSub:
      "قبل الشاشات كانت البرامج تُخرَّم على ورق، كارت لكل سطر. ولسه بنبدأ بنفس الطريقة: فكرتك مكتوبة، وبعدين بنبنيها.",
    punchCta: "خرّم فكرتك",
    printAgain: "اطبع تاني",
    receiptThanks: "شكرًا إنك وصلت لهنا",
    item: "البند",
    qty: "الكمية",
    total: "الإجمالي",
    shipped: "اتنفّذ",
    working: "برنامج شغّال",
    gitTitle: ["عندك فكرة؟", "افتح branch."],
    gitSub: "كل منتج سلّمناه بدأ كـ branch من فكرة حد. فكرتك هي اللي عليها الدور.",
    merge: "اعمل merge لفكرتك",
    commits: "commits",
    backlog: "قائمة الانتظار",
    boardIdea: "اكتب لنا ما تريد بناءه في سطور قليلة. نردّ خلال 24 ساعة.",
    doing: "قيد التنفيذ",
    shipped2: "اتسلّم",
    dragHint: "تقدر تحرّك الورق",
  },
} as const;

export function useFooterData() {
  const { t, lang, isRTL } = useI18n();
  const w = WORDS[lang === "ar" ? "ar" : "en"];
  return {
    lang,
    isRTL,
    w,
    email: t.footer.email,
    address: t.footer.address,
    tagline: t.hero.tagline,
    badge: t.hero.badge,
    rights: t.footer.rights,
    quickTitle: t.footer.quickLinks,
    servicesTitle: t.footer.servicesTitle,
    services: t.footer.serviceLinks,
    cta: t.nav.cta,
    links: [
      { key: "about", label: t.nav.about, href: to("/about") },
      { key: "services", label: t.nav.services, href: to("/services") },
      { key: "work", label: t.nav.caseStudies, href: to("/case-studies") },
      { key: "contact", label: t.nav.contact, href: to("/contact") },
    ],
    contact: to("/contact"),
    year: new Date().getFullYear(),
    socials: SOCIAL_LIST,
  };
}

export type FooterData = ReturnType<typeof useFooterData>;

/** A link that goes through the router inside the site and opens a new tab outside it. */
type GoProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children: ReactNode;
  label?: string;
};
export function Go({ href, children, label, ...rest }: GoProps) {
  if (/^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} aria-label={label} {...rest}>
      {children}
    </Link>
  );
}

/** True once the element has come into view (and straight away when motion is reduced). */
export function useInView(ref: RefObject<Element | null>, threshold = 0.25) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced() || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return seen;
}

/** Copies the email; `copied` is true for a moment afterwards. */
export function useCopyEmail(email: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    void navigator.clipboard
      ?.writeText(email)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {});
  };
  return { copied, copy };
}

/** Live Cairo time, HH:MM, empty until mounted so the server render never mismatches. */
export function useCairoTime() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Africa/Cairo",
    });
    const tick = () => setTime(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** A short, stable hex "hash" for a string, so commit ids and barcodes don't change between renders. */
export function hashHex(s: string, len = 7) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  let out = "";
  for (let i = 0; i < len; i++) {
    h = Math.imul(h ^ (h >>> 13), 2246822507);
    out += ((h >>> 0) % 16).toString(16);
  }
  return out;
}

export const scrollTop = () =>
  window.scrollTo({ top: 0, behavior: prefersReduced() ? "auto" : "smooth" });
