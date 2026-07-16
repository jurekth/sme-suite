import { Link } from "@tanstack/react-router";
import { Globe, ChevronRight, Play, Shield, Smartphone, Star, Zap, Sparkles, Search, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { Trans, useLingui } from "@lingui/react/macro";

function HeroSection() {
  const { t } = useLingui();
  const features = [
    { icon: <Zap className="h-3.5 w-3.5" />, label: t`5 min setup` },
    { icon: <Shield className="h-3.5 w-3.5" />, label: t`Free SSL` },
    { icon: <Smartphone className="h-3.5 w-3.5" />, label: t`Mobile ready` },
    { icon: <Search className="h-3.5 w-3.5" />, label: t`AI SEO` },
    { icon: <BarChart3 className="h-3.5 w-3.5" />, label: t`Analytics` },
  ];

  return (
    <SectionWrapper className="py-20 md:py-28" fadeTopBorders>
      <div className="mx-auto max-w-4xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-layer-1 px-4 py-1.5 text-sm text-gray-600">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span><Trans>Now with AI-powered SEO</Trans></span>
          <ChevronRight className="h-3 w-3" />
        </div>

        <h1 className="mb-6 text-5xl font-display font-medium leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          <Trans>Your business deserves<br />a website that works.</Trans>
        </h1>

        <p className="mx-auto mb-10 max-w-2xl text-xl leading-relaxed text-gray-600">
          <Trans>All-in-one platform for small businesses to create, manage, and grow their online presence. Built-in analytics, branding, AI-powered SEO, and visual editing — no technical expertise required.</Trans>
        </p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild className="flex h-12 items-center justify-center gap-2 rounded-lg bg-gray-900 px-8 text-white hover:bg-gray-800">
            <Link to="/login">
              <Globe className="h-5 w-5" />
              <Trans>Start Building for Free</Trans>
            </Link>
          </Button>
          <Button variant="outline" className="flex h-12 items-center justify-center gap-2 rounded-lg border-gray-200 px-8">
            <Play className="h-4 w-4" />
            <Trans>Watch demo</Trans>
          </Button>
        </div>

        <p className="mt-4 text-sm text-gray-500"><Trans>No credit card required • Free forever for 1 site</Trans></p>

        <div className="mt-12 flex flex-col items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <span className="text-sm font-medium text-gray-700">4.9/5</span>
            <span className="text-sm text-gray-500"><Trans>from 2,000+ businesses</Trans></span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {features.map((item) => (
              <div
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-layer-1 px-3 py-1.5 text-xs font-medium text-gray-600"
              >
                {item.icon}
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { HeroSection };