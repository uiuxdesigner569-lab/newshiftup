import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/WorkNew";

export const Route = createFileRoute("/case-studies/")({
  head: () => ({
    meta: [
      { title: "Case Studies — Shift Up" },
      { name: "description", content: "Platforms, apps and systems Shift Up built to move businesses forward." },
      { property: "og:title", content: "Case Studies — Shift Up" },
      { property: "og:description", content: "Platforms, apps and systems Shift Up built to move businesses forward." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
