import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/CaseStudies";

export const Route = createFileRoute("/case-studies/")({
  head: () => ({
    meta: [
      { title: "Case Studies — Results & Impact | Shift Up" },
      { name: "description", content: "In-depth case studies on how Shift Up turns product ideas into measurable growth." },
      { property: "og:title", content: "Case Studies — Results & Impact | Shift Up" },
      { property: "og:description", content: "In-depth case studies on how Shift Up turns product ideas into measurable growth." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
