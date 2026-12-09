import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/TeamNew";

export const Route = createFileRoute("/team")({
  // `?look=1..13` switches between the alternative layouts while one is being chosen.
  validateSearch: (search: Record<string, unknown>) => ({ look: Math.min(13, Math.max(1, Number(search.look) || 1)) }),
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
  return <Page look={look} />;
}
