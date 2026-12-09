// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

/**
 * Security headers for the production site on Vercel. They are added only to Vercel builds so the
 * Lovable editor (which shows the site inside a frame) keeps working.
 * Inline scripts/styles stay allowed: the SSR hydration data and the theme bootstrap are inline.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = {
  "Content-Security-Policy": CSP,
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

// Declared apart from defineConfig so the Vercel-only keys pass its narrow option type.
// `continue: true` lets Vercel keep routing (static files, then the server) after adding the headers.
const vercelNitro = {
  preset: "vercel",
  vercel: {
    config: {
      routes: [
        { src: "/(.*)", headers: SECURITY_HEADERS, continue: true },
        // Files in public/ are otherwise revalidated on every visit. Fonts never change under the same name;
        // media is cached for a week (most of it is also versioned with ?v=<hash>, see scripts/sync-assets.mjs).
        {
          src: "/fonts/(.*)",
          headers: { "Cache-Control": "public, max-age=31536000, immutable" },
          continue: true,
        },
        {
          src: "/media/(.*)",
          headers: { "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400" },
          continue: true,
        },
      ],
    },
  },
};

export default defineConfig({
  vite: {
    server: { allowedHosts: true },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  ...(process.env.VERCEL ? { nitro: vercelNitro } : {}),
});
