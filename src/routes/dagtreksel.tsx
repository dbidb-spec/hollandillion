import { createFileRoute, redirect } from "@tanstack/react-router";

/** Oude links naar Het Dagtreksel blijven werken. */
export const Route = createFileRoute("/dagtreksel")({
  beforeLoad: () => {
    throw redirect({ to: "/$thema/dag", params: { thema: "nederland" } });
  },
});
