import type { QueryClient } from "@tanstack/react-query";

import { createORPCClient } from "@orpc/client";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { HeadContent, Link, Outlet, createRootRouteWithContext, useNavigate } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useState } from "react";

import { AuthUIProvider } from "@daveyplate/better-auth-ui"
import { Toaster } from "@/components/ui/sonner";
import { SingletonFloatingWindow } from "@/features/page-editor/components/floating-menu/singleton-floating-window";
import { link, orpc } from "@/utils/orpc";

import "../index.css";
import "leaflet/dist/leaflet.css";
import { authClient } from "@/lib/auth-client";
import type { AppRouterClient } from "@sme-suite/server/orpc";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

import { NotFound } from "@/components/not-found";

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  notFoundComponent: NotFound,
  head: () => ({
    meta: [
      {
        title: "SME Suite",
      },
      {
        name: "description",
        content: "sme-suite is a web application",
      },
    ],
    links: [
      {
        rel: "icon",
        href: "/favicon.ico",
      },
    ],
  }),
});

function RootComponent() {
  const [client] = useState<AppRouterClient>(() => createORPCClient(link));
  const [orpcUtils] = useState(() => createTanstackQueryUtils(client));


  return (
    <>
      <HeadContent />
      <div className="overflow-x-hidden bg-white flex flex-col h-screen">
        <Outlet />
      </div>
      <SingletonFloatingWindow />
      <Toaster />
      <TanStackRouterDevtools position="bottom-right" />
      <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
    </>
  );
}
