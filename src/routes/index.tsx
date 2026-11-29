import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shift Up — Digital Product Studio" },
      { name: "description", content: "We design, build and scale digital products that move businesses forward." },
      { property: "og:title", content: "Shift Up — Digital Product Studio" },
      { property: "og:description", content: "We design, build and scale digital products that move businesses forward." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
