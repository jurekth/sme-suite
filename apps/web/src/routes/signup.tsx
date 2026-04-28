import { createFileRoute, useNavigate } from "@tanstack/react-router";
import SignUpForm from "@f/auth/components/sign-up-form";

export const Route = createFileRoute("/signup")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  return (
    <div className="flex w-full h-full items-center justify-center">
      <SignUpForm onSwitchToSignIn={() => navigate({ to: "/login" })} />
    </div>
  );
}