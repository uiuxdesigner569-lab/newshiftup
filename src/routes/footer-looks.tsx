import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/FooterLooks";

/** A preview page, not linked from the site: five footer ideas side by side while one is chosen. */
export const Route = createFileRoute("/footer-looks")({
  head: () => ({
    meta: [{ title: "Footer ideas — Shift Up" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: Page,
});
