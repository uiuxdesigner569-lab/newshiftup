import { useState, useEffect, forwardRef } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { Menu, X } from "lucide-react";
import logoPath from "@assets/unnamed_(9)_1782815340070.png";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

/** Routes are not localised — only the labels come from the dictionary. */
const NAV_HREFS = ["/", "/about", "/services", "/case-studies", "/contact"] as const;

export const Navigation = forwardRef<HTMLElement>((_props, ref) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { t } = useI18n();

  const navLinks = [
    { label: t.nav.home, href: NAV_HREFS[0] },
    { label: t.nav.about, href: NAV_HREFS[1] },
    { label: t.nav.services, href: NAV_HREFS[2] },
    { label: t.nav.caseStudies, href: NAV_HREFS[3] },
    { label: t.nav.contact, href: NAV_HREFS[4] },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      ref={ref}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        mobileMenuOpen ? "bg-background py-4" : scrolled ? "glass py-4" : "py-6 bg-transparent"
      }`}
      data-testid="nav-main"
    >
      <div className="container mx-auto px-6 lg:px-20 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center cursor-pointer">
          <img src={logoPath} alt={t.nav.logoAlt} className="h-10 w-auto" />
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
          {navLinks.map((item) => {
            const isActive =
              location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors relative py-2 ${isActive ? "text-white font-bold" : "hover:text-white"}`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-brand rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            href="/contact"
            className="cta-button h-10 px-6 text-sm font-medium focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] lg:px-8"
          >
            {t.nav.cta}
          </Link>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <LanguageSwitcher />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white p-2"
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden absolute top-full left-0 right-0 bg-background border-t border-white/10 shadow-2xl backdrop-blur-xl transition-all duration-300 overflow-hidden ${
          mobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="p-6 flex flex-col gap-4">
          {navLinks.map((item) => {
            const isActive =
              location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-colors p-2 text-lg ${isActive ? "text-white font-bold" : "text-white/70"}`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="cta-button mt-4 w-full px-6 py-3 text-center font-medium lg:px-8"
          >
            {t.nav.cta}
          </Link>
        </div>
      </div>
    </nav>
  );
});
Navigation.displayName = "Navigation";
