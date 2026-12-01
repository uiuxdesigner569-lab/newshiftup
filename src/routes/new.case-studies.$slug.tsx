import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/WorkDetailNew";

export const Route = createFileRoute("/new/case-studies/$slug")({
  head: () => ({
    meta: [
      { title: "Case Study — Shift Up" },
      { name: "description", content: "How Shift Up delivered measurable impact for this client." },
      { property: "og:title", content: "Case Study — Shift Up" },
      { property: "og:description", content: "How Shift Up delivered measurable impact for this client." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" },
    ],
  }),
  component: Page,
});
