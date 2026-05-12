import { Link } from "@tanstack/react-router";
import { ChevronRight, Sparkles, Eye, Globe, MousePointer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";

function CoreFeaturesSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 bg-layer-1 px-3 py-1 text-sm text-gray-600">
          <Sparkles className="h-4 w-4" />
          Core Features
        </div>
        <h2 className="mb-4 text-3xl font-medium sm:text-4xl">Everything you need to succeed online</h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          Sites, pages, analytics, branding, AI SEO, and forms — all in one place.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              Start building
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="rounded-lg border-gray-200 bg-layer-1">
            View all features
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold">Sites & Projects</h3>
          <p className="mb-6 text-sm text-gray-600">
            Manage multiple business websites from a single dashboard. Each site gets its own settings, pages, and analytics.
          </p>
          <div className="space-y-3">
            {[
              { name: "Bob's Auto Repair", status: "Published", pages: 5 },
              { name: "Main Street Bakery", status: "Draft", pages: 4 },
              { name: "Downtown Salon", status: "Published", pages: 6 },
            ].map((site) => (
              <div key={site.name} className="flex items-center justify-between rounded-lg border-gray-200 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                    <Globe className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{site.name}</p>
                    <p className="text-xs text-gray-500">{site.pages} pages</p>
                  </div>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs ${site.status === "Published" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {site.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold">Visual Page Builder</h3>
          <p className="mb-6 text-sm text-gray-600">
            Drag-and-drop editor that makes building pages as easy as creating a presentation. Pre-built templates for common business needs.
          </p>
          <div className="rounded-xl border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-3">
              <div className="flex gap-1">
                {["Home", "About", "Services", "Contact"].map((p, i) => (
                  <span key={p} className={`rounded px-2 py-1 text-xs ${i === 0 ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>
                    {p}
                  </span>
                ))}
              </div>
              <button className="ml-auto rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">+ Add page</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-2">
                <div className="h-16 rounded bg-gradient-to-r from-blue-500 to-blue-600" />
                <div className="h-8 rounded bg-gray-100" />
                <div className="h-8 rounded bg-gray-100" />
              </div>
              <div className="space-y-2 rounded-lg border-dashed border-gray-300 p-2">
                <p className="text-xs font-medium text-gray-500">Blocks</p>
                <div className="rounded bg-gray-100 p-2 text-center text-xs">Header</div>
                <div className="rounded bg-gray-100 p-2 text-center text-xs">Text</div>
                <div className="rounded bg-gray-100 p-2 text-center text-xs">Image</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl -gray-200 bg-layer-1 p-6">
          <h3 className="mb-2 font-semibold">Privacy-Friendly Analytics</h3>
          <p className="mb-6 text-sm text-gray-600">
            Understand your visitors without compromising their privacy. See what's working and get actionable insights to improve engagement.
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-layer-1 p-3 text-center">
              <Eye className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xl font-bold">3,241</p>
              <p className="text-xs text-gray-500">Visits</p>
            </div>
            <div className="rounded-lg bg-layer-1 p-3 text-center">
              <Users className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xl font-bold">1,892</p>
              <p className="text-xs text-gray-500">Unique</p>
            </div>
            <div className="rounded-lg bg-layer-1 p-3 text-center">
              <MousePointer className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xl font-bold">24%</p>
              <p className="text-xs text-gray-500">Bounce</p>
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
          <h3 className="mb-2 font-semibold">Complete Brand Control</h3>
          <p className="mb-6 text-sm text-gray-600">
            Keep your visual identity consistent across every page. Set your colors, fonts, and logo once—apply everywhere automatically.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-blue-600" />
              <div className="h-12 w-12 rounded-lg bg-blue-400" />
              <div className="h-12 w-12 rounded-lg bg-gray-800" />
              <div className="h-12 w-12 rounded-lg border-gray-200 bg-layer-1" />
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="font-semibold" style={{ fontFamily: 'serif' }}>Serif</span>
              <span className="font-semibold" style={{ fontFamily: 'sans-serif' }}>Sans-serif</span>
              <span className="font-semibold" style={{ fontFamily: 'monospace' }}>Mono</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-layer-1 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-blue-600 text-sm font-bold text-white">
                B
              </div>
              <div>
                <p className="font-medium">Bob's Auto Repair</p>
                <p className="text-xs text-gray-500">Quality service since 1995</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { CoreFeaturesSection };