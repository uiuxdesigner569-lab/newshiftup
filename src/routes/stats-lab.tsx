import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/sections/home-new/Shell";
import { Body } from "@/pages/AboutNew";
import { STATS_OPTIONS } from "@/sections/home-new/StatsOptions";

// Preview page for the About hero's numbers: /stats-lab?o=1 … ?o=10 shows the About page with that alternative in place.
export const Route = createFileRoute("/stats-lab")({
  validateSearch: (s: Record<string, unknown>) => ({ o: Number(s.o) || 1 }),
  head: () => ({ meta: [{ title: "Stats options" }, { name: "robots", content: "noindex" }] }),
  component: Lab,
});

function Lab() {
  const { o } = Route.useSearch();
  const pick = STATS_OPTIONS[Math.min(Math.max(o, 1), STATS_OPTIONS.length) - 1];
  return <Shell reach={8} scene="about"><Body stats={pick.node()} /></Shell>;
}
