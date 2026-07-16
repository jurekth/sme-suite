import { createFileRoute } from "@tanstack/react-router";

import LoginForm from "@f/auth/components/login-form";

export const Route = createFileRoute("/login")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div className="flex w-full h-full items-center justify-center">
    <LoginForm className="max-w-[420px]"/></div>;
}
