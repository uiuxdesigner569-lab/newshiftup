import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { DirectionProvider } from "@radix-ui/react-direction";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider, useI18n } from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

import { ScrollTrigger } from "@/lib/gsap";

const plain = "flex min-h-screen items-center justify-center bg-black px-6 text-white";
const pill = "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-85";

function NotFoundComponent() {
  return (
    <div className={plain}>
      <div className="max-w-md text-center">
        <h1 className="text-[clamp(5rem,18vw,11rem)] font-semibold leading-none tracking-tight">404</h1>
        <p className="mt-4 text-base text-white/60">This page does not exist or has moved.</p>
        <p dir="rtl" className="mt-1 text-base text-white/60">هذه الصفحة غير موجودة أو تم نقلها.</p>
        <div className="mt-8">
          <Link to="/" className={pill} style={{ background: "#FF6B35", color: "#000" }}>
            Back home · الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className={plain}>
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-tight">This page didn't load</h1>
        <p className="mt-3 text-base text-white/60">Something went wrong on our end. Try again, or head back home.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className={pill}
            style={{ background: "#FF6B35", color: "#000" }}
          >
            Try again
          </button>
          <a href="/" className={`${pill} border border-white/25`}>
            Back home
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
      { title: "Shift Up — From an idea to a digital product" },
      {
        name: "description",
        content:
          "We build the LMS platforms, websites, apps and ERP systems that turn an idea into a working digital product.",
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
        href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Space+Grotesk:wght@700&display=swap",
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
        {/* Required: nested routes render here. */}
        <Outlet />
        <Toaster />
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
