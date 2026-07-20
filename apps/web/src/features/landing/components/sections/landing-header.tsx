import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import Loader from "@/components/loader";
import { NavItem } from "../nav-item";
import { FeaturesDropdown } from "../features-dropdown";
import { Trans, useLingui } from "@lingui/react/macro";

function LandingHeader() {
  const { t } = useLingui();
  const { data: session, isPending } = authClient.useSession();

  return (
    <header className="sticky bg-white  top-0 z-50 w-full max-w-[1200px] mx-auto rounded-b-2xl border-b border-r border-l border-neutral-200 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.05),0px_4px_16px_0px_rgba(0,0,0,0.1),inset_0_1px_0_0_white]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-90">
            <img src="/assets/fonts/logo.svg" alt="logo" className="w-8 h-8" />
            <span className="text-xl font-bold tracking-tight">klero</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <FeaturesDropdown />
            <NavItem label={t`Templates`} />
            <NavItem label={t`Pricing`} />
            <NavItem label={t`Resources`} hasDropdown />
            <NavItem label={t`Enterprise`} />
          </nav>
        </div>
        <nav className="flex items-center gap-3">
          {isPending ? (
            <div className="flex w-24 items-center justify-center">
              <Loader />
            </div>
          ) : (
            <>
              {session ? (
                <Button asChild>
                  <Link to="/projects"><Trans>Dashboard</Trans></Link>
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" asChild className="hidden font-medium text-gray-600 hover:text-gray-900 sm:inline-flex">
                    <Link to="/login"><Trans>Sign in</Trans></Link>
                  </Button>
                  <Button asChild className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800">
                    <Link to="/login">
                      <Trans>Get started free</Trans>
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export { LandingHeader };