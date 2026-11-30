import { useState, useEffect, useLayoutEffect, useRef, forwardRef } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { Menu, X } from "lucide-react";
import logoPath from "@assets/unnamed_(9)_1782815340070.png";
import { useI18n } from "@/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

/** Routes are not localised — only the labels come from the dictionary. */
const NAV_HREFS = ["/", "/about", "/services", "/case-studies", "/contact"] as const;

/**
 * Floating capsule navigation. A soft highlight slides behind the hovered
 * link and rests on the active one; the active link also carries an orange dot.
 */
export const Navigation = forwardRef<HTMLElement>((_props, ref) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const [location] = useLocation();
  const { t, lang } = useI18n();

  const navLinks = [
    { label: t.nav.home, href: NAV_HREFS[0] },
    { label: t.nav.about, href: NAV_HREFS[1] },
    { label: t.nav.services, href: NAV_HREFS[2] },
    { label: t.nav.caseStudies, href: NAV_HREFS[3] },
    { label: t.nav.contact, href: NAV_HREFS[4] },
  ];
  const activeIndex = navLinks.findIndex(
    (item) => location === item.href || (item.href !== "/" && location.startsWith(item.href)),
  );
  const target = hover ?? (activeIndex >= 0 ? activeIndex : null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Position the sliding highlight; re-measure once fonts load and on resize.
  useLayoutEffect(() => {
    const measure = () => {
      if (target === null) return setPill(null);
      const el = linksRef.current?.querySelectorAll<HTMLElement>("[data-nav-link]")[target];
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (linksRef.current) ro.observe(linksRef.current);
    return () => ro.disconnect();
  }, [target, lang]);

  return (
    <nav ref={ref} className="fixed inset-x-0 top-0 z-50 px-4 pt-4" data-testid="nav-main">
      <div
        className={`relative mx-auto flex max-w-6xl items-center justify-between rounded-[28px] border py-2.5 pe-2.5 ps-6 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled || mobileMenuOpen
            ? "border-white/[0.12] bg-[#0b0b10]/85 shadow-[0_20px_60px_-20px_rgba(0,0,0,.9)]"
            : "border-white/10 bg-[#0b0b10]/55"
        }`}
      >
        <Link href="/" className="flex shrink-0 cursor-pointer items-center">
          <img src={logoPath} alt={t.nav.logoAlt} className="h-8 w-auto" />
        </Link>

        {/* Desktop links */}
        <div
          ref={linksRef}
          className="relative hidden items-center md:flex"
          onMouseLeave={() => setHover(null)}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute top-0 h-full rounded-full bg-white/[0.08] transition-all duration-300 ease-out"
            style={{
              left: pill?.left ?? 0,
              width: pill?.width ?? 0,
              opacity: pill ? 1 : 0,
            }}
          />
          {navLinks.map((item, i) => {
            const isActive = i === activeIndex;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-nav-link=""
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className={`relative px-3.5 py-2 text-sm transition-colors lg:px-4 ${
                  isActive ? "font-bold text-white" : "text-white/65 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-1 start-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#FF6B35] rtl:translate-x-1/2" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          <Link
            href="/contact"
            className="cta-button h-10 px-6 text-sm font-medium focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
          >
            {t.nav.cta}
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-white"
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile menu */}
        <div
          className={`absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b10] shadow-2xl backdrop-blur-xl transition-all duration-300 md:hidden ${
            mobileMenuOpen ? "max-h-[28rem] opacity-100" : "pointer-events-none max-h-0 opacity-0"
          }`}
        >
          <div className="flex flex-col gap-1 p-5">
            {navLinks.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-2xl px-4 py-3 text-lg transition-colors ${
                  i === activeIndex ? "bg-white/[0.06] font-bold text-white" : "text-white/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="cta-button mt-3 w-full justify-center px-6 py-3 text-center font-medium"
            >
              {t.nav.cta}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
});
Navigation.displayName = "Navigation";
