import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/CaseStudyDetail";

export const Route = createFileRoute("/case-studies/$slug")({
  head: () => ({
    meta: [
      { title: "Case Study — Shift Up" },
      { name: "description", content: "How Shift Up delivered measurable impact for this client." },
      { property: "og:title", content: "Case Study — Shift Up" },
      { property: "og:description", content: "How Shift Up delivered measurable impact for this client." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
