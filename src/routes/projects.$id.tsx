import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ProjectDetail";

export const Route = createFileRoute("/projects/$id")({
  head: () => ({
    meta: [
      { title: "Project — Shift Up" },
      { name: "description", content: "A closer look at a product Shift Up designed, built and scaled." },
      { property: "og:title", content: "Project — Shift Up" },
      { property: "og:description", content: "A closer look at a product Shift Up designed, built and scaled." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
