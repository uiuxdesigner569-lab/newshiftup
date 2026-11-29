import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Projects";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects — Selected Work | Shift Up" },
      { name: "description", content: "Explore the digital products, platforms and brands Shift Up has designed and shipped." },
      { property: "og:title", content: "Projects — Selected Work | Shift Up" },
      { property: "og:description", content: "Explore the digital products, platforms and brands Shift Up has designed and shipped." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
