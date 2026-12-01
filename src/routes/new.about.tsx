import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/AboutNew";

export const Route = createFileRoute("/new/about")({
  head: () => ({
    meta: [
      { title: "About Shift Up — Our Studio & Team" },
      { name: "description", content: "Meet the strategists, designers and engineers behind the Shift Up digital products." },
      { property: "og:title", content: "About Shift Up — Our Studio & Team" },
      { property: "og:description", content: "Meet the strategists, designers and engineers behind the Shift Up digital products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" },
    ],
  }),
  component: Page,
});
