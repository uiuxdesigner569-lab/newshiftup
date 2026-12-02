import { createFileRoute, redirect } from "@tanstack/react-router";

// The pages used to live under /new: old links land on the same page at the root.
export const Route = createFileRoute("/new/$")({
  beforeLoad: ({ params }) => {
    throw redirect({ href: `/${params._splat ?? ""}`, replace: true });
  },
});
