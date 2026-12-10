import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/TeamNew";
import Looks from "@/pages/TeamLooks";

export const Route = createFileRoute("/team")({
  // REVIEW ONLY: `/team?look=1..5` opens one of the looks being chosen from. Without it the page is the live one.
  validateSearch: (search: Record<string, unknown>) => ({ look: Math.min(5, Math.max(0, Math.round(Number(search.look)) || 0)) }),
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
  component: TeamRoute,
});

function TeamRoute() {
  const { look } = Route.useSearch();
  return look ? <Looks look={look} /> : <Page />;
}
