import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/LabHome";

// A home page experiment. Not linked from anywhere and kept out of search.
export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { title: "Home experiment — Shift Up" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Page,
});
