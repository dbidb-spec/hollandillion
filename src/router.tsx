import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () =>
  createRouter({ routeTree, defaultViewTransition: true, defaultNotFoundComponent: () => <p className="p-8">Deze pagina bestaat niet.</p> });

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
