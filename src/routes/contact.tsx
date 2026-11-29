import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Shift Up — Start Your Project" },
      { name: "description", content: "Tell us about your product and we will get back within one business day." },
      { property: "og:title", content: "Contact Shift Up — Start Your Project" },
      { property: "og:description", content: "Tell us about your product and we will get back within one business day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
