import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ServicesNew";

export const Route = createFileRoute("/new/services")({
  head: () => ({
    meta: [
      { title: "Services — Shift Up" },
      { name: "description", content: "LMS platforms, websites, mobile apps and ERP systems, built around how you work." },
      { property: "og:title", content: "Services — Shift Up" },
      { property: "og:description", content: "LMS platforms, websites, mobile apps and ERP systems, built around how you work." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" },
    ],
  }),
  component: Page,
});
