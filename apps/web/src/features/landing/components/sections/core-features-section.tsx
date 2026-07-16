import { Link } from "@tanstack/react-router";
import { ChevronRight, Sparkles, Eye, Globe, MousePointer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { Trans, useLingui } from "@lingui/react/macro";

function CoreFeaturesSection() {
  const { t } = useLingui();
  const sites = [
    { name: t`Bob's Auto Repair`, status: t`Published`, pages: 5 },
    { name: t`Main Street Bakery`, status: t`Draft`, pages: 4 },
    { name: t`Downtown Salon`, status: t`Published`, pages: 6 },
  ];
  const pages = [t`Home`, t`About`, t`Services`, t`Contact`];

  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 bg-layer-1 px-3 py-1 text-sm text-gray-600">
          <Sparkles className="h-4 w-4" />
          <Trans>Core Features</Trans>
        </div>
        <h2 className="mb-4 text-3xl font-medium sm:text-4xl"><Trans>Everything you need to succeed online</Trans></h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          <Trans>Sites, pages, analytics, branding, AI SEO, and forms — all in one place.</Trans>
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              <Trans>Start building</Trans>
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="rounded-lg border-gray-200 bg-layer-1">
            <Trans>View all features</Trans>
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold"><Trans>Sites & Projects</Trans></h3>
          <p className="mb-6 text-sm text-gray-600">
            <Trans>Manage multiple business websites from a single dashboard. Each site gets its own settings, pages, and analytics.</Trans>
          </p>
          <div className="space-y-3">
            {sites.map((site) => (
              <div key={site.name} className="flex items-center justify-between rounded-lg border-gray-200 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                    <Globe className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{site.name}</p>
                    <p className="text-xs text-gray-500">{site.pages} <Trans>pages</Trans></p>
                  </div>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs ${site.status === t`Published` ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {site.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold"><Trans>Visual Page Builder</Trans></h3>
          <p className="mb-6 text-sm text-gray-600">
            <Trans>Drag-and-drop editor that makes building pages as easy as creating a presentation. Pre-built templates for common business needs.</Trans>
          </p>
          <div className="rounded-xl border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="flex gap-1">
                {pages.map((p, i) => (
                  <span key={p} className={`rounded px-2 py-1 text-xs ${i === 0 ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>
                    {p}
                  </span>
                ))}
              </div>
              <button className="ml-auto rounded bg-gray-100 px-2 py-1 text-xs text-gray-600"><Trans>+ Add page</Trans></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-2">
                <div className="h-16 rounded bg-gradient-to-r from-blue-500 to-blue-600" />
                <div className="h-8 rounded bg-gray-100" />
                <div className="h-8 rounded bg-gray-100" />
              </div>
              <div className="space-y-2 rounded-lg border-dashed border-gray-300 p-2">
                <p className="text-xs font-medium text-gray-500"><Trans>Blocks</Trans></p>
                <div className="rounded bg-gray-100 p-2 text-center text-xs"><Trans>Header</Trans></div>
                <div className="rounded bg-gray-100 p-2 text-center text-xs"><Trans>Text</Trans></div>
                <div className="rounded bg-gray-100 p-2 text-center text-xs"><Trans>Image</Trans></div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl -gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold"><Trans>Privacy-Friendly Analytics</Trans></h3>
          <p className="mb-6 text-sm text-gray-600">
            <Trans>Understand your visitors without compromising their privacy. See what's working and get actionable insights to improve engagement.</Trans>
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-layer-1 p-3 text-center">
              <Eye className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xl font-bold">3,241</p>
              <p className="text-xs text-gray-500"><Trans>Visits</Trans></p>
            </div>
            <div className="rounded-lg bg-layer-1 p-3 text-center">
              <Users className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xl font-bold">1,892</p>
              <p className="text-xs text-gray-500"><Trans>Unique</Trans></p>
            </div>
            <div className="rounded-lg bg-layer-1 p-3 text-center">
              <MousePointer className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xl font-bold">24%</p>
              <p className="text-xs text-gray-500"><Trans>Bounce</Trans></p>
            </div>
          </div>
          <div className="mt-4 flex gap-1">
            {[30, 45, 35, 60, 50, 75, 65, 80, 70, 90, 85, 95].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-primary/70"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold"><Trans>Complete Brand Control</Trans></h3>
          <p className="mb-6 text-sm text-gray-600">
            <Trans>Keep your visual identity consistent across every page. Set your colors, fonts, and logo once—apply everywhere automatically.</Trans>
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-blue-600" />
              <div className="h-12 w-12 rounded-lg bg-blue-400" />
              <div className="h-12 w-12 rounded-lg bg-gray-800" />
              <div className="h-12 w-12 rounded-lg border-gray-200 bg-layer-1" />
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="font-semibold" style={{ fontFamily: 'serif' }}><Trans>Serif</Trans></span>
              <span className="font-semibold" style={{ fontFamily: 'sans-serif' }}><Trans>Sans-serif</Trans></span>
              <span className="font-semibold" style={{ fontFamily: 'monospace' }}><Trans>Mono</Trans></span>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-layer-1 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-blue-600 text-sm font-bold text-white">
                B
              </div>
              <div>
                <p className="font-medium">{t`Bob's Auto Repair`}</p>
                <p className="text-xs text-gray-500">{t`Quality service since 1995`}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { CoreFeaturesSection };