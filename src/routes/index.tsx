import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/HomeNew";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shift Up — From an idea to a digital product" },
      { name: "description", content: "We build the LMS platforms, websites, apps and ERP systems that turn an idea into a working digital product." },
      { property: "og:title", content: "Shift Up — From an idea to a digital product" },
      { property: "og:description", content: "We build the LMS platforms, websites, apps and ERP systems that turn an idea into a working digital product." },
    ],
  }),
  component: Page,
});
