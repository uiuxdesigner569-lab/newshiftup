import { forwardRef } from "react";
import { Link } from "@/lib/router-compat";
import logoPath from "@assets/unnamed_(9)_1782815340070.png";
import { SocialLinks } from "@/components/SocialLinks";
import { useI18n } from "@/i18n";

export const Footer = forwardRef<HTMLElement>((_props, ref) => {
  const { t } = useI18n();

  const quickLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.about, href: "/about" },
    { label: t.nav.services, href: "/services" },
    { label: t.nav.caseStudies, href: "/case-studies" },
    { label: t.nav.contact, href: "/contact" },
  ];

  return (
    <footer
      ref={ref}
      className="bg-[#050505] pt-16 pb-8 px-6 lg:px-20 md:px-12 relative overflow-hidden"
      data-testid="footer"
    >
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-brand opacity-50" />
      <div className="container mx-auto grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 md:gap-12 mb-12">
        <div className="col-span-2">
          <Link href="/">
            <img
              src={logoPath}
              alt={t.footer.logoAlt}
              className="h-14 w-auto mb-6 cursor-pointer"
            />
          </Link>
          <p className="text-white/60 max-w-sm mb-6 leading-relaxed">{t.footer.blurb}</p>
          <div className="mb-6 space-y-3 text-sm text-white/55">
            <a
              href={`mailto:${t.footer.email}`}
              dir="ltr"
              className="block w-fit transition-colors hover:text-white"
            >
              <span className="me-2 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-white/35">
                {t.footer.emailLabel}
              </span>
              {t.footer.email}
            </a>
            <p className="max-w-xs leading-relaxed">
              <span className="me-2 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-white/35">
                {t.footer.addressLabel}
              </span>
              {t.footer.address}
            </p>
          </div>
          <SocialLinks size="sm" />
        </div>

        <div>
          <h4 className="text-white font-bold mb-4 tracking-wider uppercase text-sm">
            {t.footer.quickLinks}
          </h4>
          <div className="flex flex-col gap-0 md:gap-3 text-sm text-white/50">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors w-fit py-1.5 min-h-11 flex items-center md:min-h-0 md:py-0"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold mb-4 tracking-wider uppercase text-sm">
            {t.footer.servicesTitle}
          </h4>
          <div className="flex flex-col gap-0 md:gap-3 text-sm text-white/50">
            {t.footer.serviceLinks.map((label) => (
              <Link
                key={label}
                href="/services"
                className="hover:text-white transition-colors w-fit py-1.5 min-h-11 flex items-center md:min-h-0 md:py-0"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-white/40">
          © {new Date().getFullYear()} {t.footer.rights}
        </div>
        <div className="flex gap-6 text-sm text-white/40">
          <Link href="#" className="hover:text-white transition-colors py-2 md:py-0">
            {t.footer.privacy}
          </Link>
          <Link href="#" className="hover:text-white transition-colors py-2 md:py-0">
            {t.footer.terms}
          </Link>
        </div>
      </div>
    </footer>
  );
});
Footer.displayName = "Footer";
