import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/AboutNew";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Shift Up — Our Studio & Team" },
      { name: "description", content: "Meet the strategists, designers and engineers behind the Shift Up digital products." },
      { property: "og:title", content: "About Shift Up — Our Studio & Team" },
      { property: "og:description", content: "Meet the strategists, designers and engineers behind the Shift Up digital products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
