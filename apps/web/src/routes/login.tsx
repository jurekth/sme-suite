import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import LoginForm from "@f/auth/components/login-form";
import SignUpForm from "@/components/sign-up-form";

export const Route = createFileRoute("/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const [showSignIn, setShowSignIn] = useState(false);

  return <div className="flex w-full h-full items-center justify-center bg-neutral-100">
    <LoginForm className="max-w-[420px]"/></div>
}
