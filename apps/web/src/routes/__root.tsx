import type { QueryClient } from "@tanstack/react-query";

import { createORPCClient } from "@orpc/client";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { msg } from "@lingui/core/macro";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { HeadContent, Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useState } from "react";

import { NotFound } from "@/components/not-found";
import { Toaster } from "@/components/ui/toast";
import { i18n } from "@/lib/i18n";
import { link, orpc } from "@/utils/orpc";

import "../index.css";
import "leaflet/dist/leaflet.css";
import type { AppRouterClient } from "@sme-suite/server/orpc";

export interface RouterAppContext {
  orpc: typeof orpc;
  queryClient: QueryClient;
}

const appDescription = msg`sme-suite is a web application`;

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  notFoundComponent: NotFound,
  head: () => ({
    meta: [
      {
        title: "Seya",
      },
      {
        name: "description",
        content: i18n._(appDescription),
      },
    ],
    links: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/assets/fonts/logo.svg",
      },
    ],
  }),
});

function RootComponent() {
  const [client] = useState<AppRouterClient>(() => createORPCClient(link));
  const [_orpcUtils] = useState(() => createTanstackQueryUtils(client));


  return (
    <>
      <HeadContent />
      <div className="overflow-x-hidden bg-background flex flex-col h-screen">
        <Outlet />
      </div>
      <Toaster />
      <TanStackRouterDevtools position="bottom-right" />
      <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
    </>
  );
}
