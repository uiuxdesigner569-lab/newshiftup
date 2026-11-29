import { useMemo, useState } from "react";
import { SiFacebook, SiInstagram, SiTiktok, SiWhatsapp, SiYoutube } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { SectionHeading } from "@/components/SectionHeading";
import { useI18n } from "@/i18n";
import type { Dictionary } from "@/i18n/en";
import { submitContactForm } from "@/lib/contact";

const makeFormSchema = (v: Dictionary["contact"]["validation"]) =>
  z.object({
    name: z.string().trim().min(2, v.name).max(100),
    email: z.string().trim().email(v.email).max(255),
    phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
    service: z.string().min(1, v.service),
  });

type FormValues = z.infer<ReturnType<typeof makeFormSchema>>;

const SOCIALS: { icon: React.ComponentType<{ className?: string }>; label: string; href: string; bg: string }[] = [
  { icon: SiFacebook, label: "Facebook", href: "#", bg: "#1877F2" },
  { icon: SiInstagram, label: "Instagram", href: "#", bg: "#E1306C" },
  { icon: SiWhatsapp, label: "WhatsApp", href: "#", bg: "#25D366" },
  { icon: SiTiktok, label: "TikTok", href: "#", bg: "#010101" },
  { icon: SiYoutube, label: "YouTube", href: "#", bg: "#FF0000" },
  { icon: FaLinkedinIn, label: "LinkedIn", href: "#", bg: "#0A66C2" },
];

const FIELD_CLASS =
  "h-12 rounded-md bg-white/[0.06] border border-white/10 text-white placeholder:text-white/35 focus-visible:ring-0 focus:border-[#FFB100] transition-colors";

export function HomeContactFaqSection() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const formSchema = useMemo(() => makeFormSchema(t.contact.validation), [t]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", service: "" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const res = await submitContactForm(values);
      if (res.ok) {
        toast({ title: t.contact.toast.successTitle, description: t.contact.toast.successBody });
        form.reset();
      } else {
        toast({ title: t.contact.toast.errorTitle, description: t.contact.toast.errorBody, variant: "destructive" });
      }
    } catch {
      toast({ title: t.contact.toast.errorTitle, description: t.contact.toast.networkBody, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  const Required = () => <span className="text-[#FF4E4E] ms-0.5">*</span>;
  const labelClass = "text-[13px] font-bold text-white/90";

  return (
    <section id="contact" className="relative bg-[#050505] py-24 md:py-28" data-testid="section-home-contact-faq">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#713DAD]/40 to-transparent" />

      {/* ── 08 · FAQ (before the form, so questions are answered first) ── */}
      <div id="faq" className="container mx-auto px-6 lg:px-20 mb-28 md:mb-36">
        <SectionHeading
          eyebrow="Good to know"
          lead="Frequently Asked"
          accent="Questions"
          align="center"
          className="mb-14 md:mb-20"
        />
        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {t.contact.faq.items.map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i + 1}`} className="border-white/10">
                <AccordionTrigger className="text-lg font-medium text-start hover:text-white hover:no-underline">{q}</AccordionTrigger>
                <AccordionContent className="text-white/60 leading-relaxed text-base">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      {/* ── 09 · Contact / project form ── */}
      <div className="container mx-auto px-6 lg:px-20 grid lg:grid-cols-2 gap-14 lg:gap-20 items-start">
        {/* Copy */}
        <div>
          <SectionHeading eyebrow="Start a project" lead="Ready To" accent="Shift?" />
          <p className="mt-6 text-lg md:text-xl font-medium text-white/70 max-w-md leading-relaxed">
            Fill in the form &amp; let&apos;s start your journey today.
          </p>
        </div>

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className={labelClass}>Full Name<Required /></FormLabel>
                <FormControl><Input placeholder="Your Name" className={FIELD_CLASS} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className={labelClass}>Email Address<Required /></FormLabel>
                <FormControl><Input dir="ltr" placeholder="Your Email Address" className={FIELD_CLASS} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className={labelClass}>Phone Number<Required /></FormLabel>
                <FormControl><Input dir="ltr" inputMode="tel" placeholder="ex: 0123456789" className={FIELD_CLASS} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="service" render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className={labelClass}>{t.contact.form.service}<Required /></FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={FIELD_CLASS}>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-[#111] border-white/10 text-white">
                    <SelectItem value="lms">{t.contact.form.serviceOptions.lms}</SelectItem>
                    <SelectItem value="website">{t.contact.form.serviceOptions.website}</SelectItem>
                    <SelectItem value="mobile">{t.contact.form.serviceOptions.mobile}</SelectItem>
                    <SelectItem value="uiux">{t.contact.form.serviceOptions.uiux}</SelectItem>
                    <SelectItem value="erp">{t.contact.form.serviceOptions.erp}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <button
              type="submit"
              disabled={submitting}
              data-cursor-grow=""
              className="px-6 h-11 rounded-md bg-[#FF6B35] text-[#0B0B12] text-sm font-bold hover:bg-[#ff7f52] transition-colors disabled:opacity-60"
            >
              {submitting ? t.contact.form.submitting : "Let's Shift Up!"}
            </button>
          </form>
        </Form>
      </div>

      {/* Next step + socials */}
      <div className="container mx-auto px-6 lg:px-20 mt-24 text-center">
        <h3 className="text-3xl md:text-5xl font-black tracking-tight text-[#FFB100] mb-4">
          Let&apos;s take the next step together
        </h3>
        <p className="text-white/75 mb-10">
          Whether you&apos;re a teacher, a founder, or a company leader, <strong className="text-white font-bold">Shift Up</strong> is your growth partner.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          {SOCIALS.map(({ icon: Icon, label, href, bg }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              data-cursor-grow=""
              className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center text-white hover:scale-110 transition-transform duration-300"
              style={{ background: bg }}
            >
              <Icon className="w-5 h-5" />
            </a>
          ))}
        </div>
      </div>

    </section>
  );
}
