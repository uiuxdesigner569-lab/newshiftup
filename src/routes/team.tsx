import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/TeamNew";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Team — Shift Up" },
      { name: "description", content: "The designers, developers and project leads you work with on a Shift Up project." },
      { property: "og:title", content: "Team — Shift Up" },
      { property: "og:description", content: "The designers, developers and project leads you work with on a Shift Up project." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
