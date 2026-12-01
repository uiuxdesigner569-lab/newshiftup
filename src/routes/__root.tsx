import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { DirectionProvider } from "@radix-ui/react-direction";
import { useEffect, useRef, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider, useI18n } from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Cursor } from "@/components/Cursor";

import { gsap, ScrollTrigger } from "@/lib/gsap";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Shift Up — Digital Product Studio" },
      {
        name: "description",
        content:
          "Shift Up — We design, build and scale digital products that move businesses forward.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700;800;900&family=DM+Sans:wght@400;500;700&family=Inter:wght@400;500&display=swap",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Curtain wipe between route changes (ported from the original app shell). */
function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const curtainRef = useRef<HTMLDivElement>(null);
  const curtainInnerRef = useRef<HTMLDivElement>(null);
  const prevPath = useRef(pathname);
  const isAnimating = useRef(false);

  useEffect(() => {
    if (pathname === prevPath.current || isAnimating.current) return;
    isAnimating.current = true;
    prevPath.current = pathname;

    const curtain = curtainRef.current;
    const inner = curtainInnerRef.current;
    if (!curtain || !inner) {
      isAnimating.current = false;
      return;
    }

    window.scrollTo(0, 0);
    const letters = inner.querySelectorAll(".pt-char");
    const line = inner.querySelector(".pt-line");
    gsap.set(curtain, { display: "flex", yPercent: 100 });
    gsap.set(letters, { yPercent: 110 });
    gsap.set(line, { scaleX: 0 });

    const finish = () => {
      isAnimating.current = false;
      gsap.set(curtain, { display: "none", clearProps: "transform,opacity" });
      ScrollTrigger.refresh();
    };

    const tl = gsap.timeline({ onComplete: finish, onInterrupt: finish });
    // Wordmark rises letter by letter, a gradient underline draws in, then both leave upward.
    tl.to(curtain, { yPercent: 0, duration: 0.55, ease: "expo.inOut" })
      .to(letters, { yPercent: 0, duration: 0.5, stagger: 0.035, ease: "power4.out" }, "-=0.15")
      .to(line, { scaleX: 1, duration: 0.45, ease: "power3.inOut" }, "-=0.3")
      .to(letters, { yPercent: -110, duration: 0.3, stagger: 0.02, ease: "power3.in" }, "+=0.2")
      .to(line, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, ease: "power3.in" }, "<")
      .to(curtain, { yPercent: -100, duration: 0.55, ease: "expo.inOut" }, "-=0.15")
      .set(curtain, { display: "none" })
      .set(line, { transformOrigin: "0% 50%" });

    const guard = window.setTimeout(finish, 3000);
    return () => {
      window.clearTimeout(guard);
      tl.kill();
      gsap.set(curtain, { display: "none" });
      isAnimating.current = false;
    };
  }, [pathname]);

  return (
    <>
      {children}
      <div
        ref={curtainRef}
        className="fixed inset-0 z-[980] hidden items-center justify-center pointer-events-none"
        style={{
          background: "linear-gradient(160deg, #050505 0%, #1a0633 40%, #3D136C 70%, #050505 100%)",
        }}
      >
        <div
          ref={curtainInnerRef}
          className="flex select-none flex-col items-center gap-4"
          dir="ltr"
          aria-hidden="true"
        >
          <div className="flex overflow-hidden text-5xl font-black leading-none tracking-tight text-white md:text-7xl">
            {"SHIFT UP".split("").map((c, i) => (
              <span key={i} className="pt-char inline-block">
                {c === " " ? "\u00a0" : c}
              </span>
            ))}
          </div>
          <span
            className="pt-line block h-[3px] w-full origin-left rounded-full"
            style={{ background: "linear-gradient(90deg, #FF6B35, #713DAD)" }}
          />
        </div>
      </div>
    </>
  );
}

function AppShell() {
  const { dir, lang } = useI18n();

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [lang]);

  // Web fonts (the Arabic set above all) can finish loading after the pinned
  // sections were measured, which moves everything below them. Measure again
  // whenever a batch of fonts lands so pins start exactly where they should.
  useEffect(() => {
    const fonts = document.fonts;
    if (!fonts?.addEventListener) return;
    let timer = 0;
    const onFontsLoaded = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    fonts.addEventListener("loadingdone", onFontsLoaded);
    return () => {
      window.clearTimeout(timer);
      fonts.removeEventListener("loadingdone", onFontsLoaded);
    };
  }, []);

  return (
    <DirectionProvider dir={dir}>
      <TooltipProvider>
        <Cursor />
        <PageTransition>
          {/* Required: nested routes render here. */}
          <div key={lang} className="contents">
            <Outlet />
          </div>
        </PageTransition>
        <Toaster />
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            zIndex: 9990,
            opacity: 0.022,
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
            backgroundSize: "200px 200px",
          }}
        />
      </TooltipProvider>
    </DirectionProvider>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
