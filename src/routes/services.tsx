import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Services";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Strategy, Design & Engineering | Shift Up" },
      { name: "description", content: "Product strategy, brand systems, UI/UX design and full-stack engineering built to scale." },
      { property: "og:title", content: "Services — Strategy, Design & Engineering | Shift Up" },
      { property: "og:description", content: "Product strategy, brand systems, UI/UX design and full-stack engineering built to scale." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
