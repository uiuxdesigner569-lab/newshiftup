import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ContactNew";

export const Route = createFileRoute("/new/contact")({
  head: () => ({
    meta: [
      { title: "Contact Shift Up — Start a Project" },
      { name: "description", content: "Tell us where you are, and we will help you shift up. We reply within 24 hours." },
      { property: "og:title", content: "Contact Shift Up — Start a Project" },
      { property: "og:description", content: "Tell us where you are, and we will help you shift up. We reply within 24 hours." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" },
    ],
  }),
  component: Page,
});
