import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Globe,
  ChevronDown,
  ChevronRight,
  Play,
  Palette,
  Shield,
  BarChart3,
  Code2,
  Layout,
  Smartphone,
  User,
  Users,
  Star,
  Heart,
  Zap,
  Sparkles,
  FileText,
  Search,
  Eye,
  MousePointer,
  Image,
  Type,
  TrendingUp,
  Target,
  Lightbulb,
  Store,
  Clock,
  Mail,
  ShoppingBag,
  Calendar,
  BookOpen,
  Workflow,
  Bell,
  CreditCard,
  AppWindow,
  Moon,
  Plus,
} from "lucide-react";
import Loader from "@/components/loader";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

const heroBorderFadeStyle = {
  backgroundImage:
    "linear-gradient(to bottom, rgba(229, 231, 235, 0) 0px, rgba(229, 231, 235, 0.85) 200px, rgba(229, 231, 235, 1) 400px)",
};

// ============================================================================
// Section Wrapper Component
// ============================================================================
function SectionWrapper({
  children,
  className = "",
  background = "white",
  fadeTopBorders = false,
}: {
  children: React.ReactNode;
  className?: string;
  background?: "white" | "gray";
  fadeTopBorders?: boolean;
}) {
  return (
    <section className={`relative ${fadeTopBorders ? "" : "border-x border-gray-200"} ${className}`}>
      {fadeTopBorders ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-px"
            style={heroBorderFadeStyle}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-px"
            style={heroBorderFadeStyle}
          />
        </>
      ) : null}
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">{children}</div>
    </section>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-2 -translate-x-4 w-[calc(100%+2rem)] py-2">
      <div className="absolute left-1/2 -translate-x-1/2 top-1/2 h-px w-screen bg-neutral-200"></div>
      <div className="">
        <div className="flex bg-neutral-50 relative z-20 h-4 w-8 items-center justify-center">
          <Plus className="text-neutral-400 text-xs size-4" />
        </div>
      </div>

      <div className="flex-1"></div>

      <div className="">
        <div className="flex bg-neutral-50 relative z-20 h-4 w-8 items-center justify-center">
          <Plus className="text-neutral-400 text-xs size-4" />
        </div>
      </div>
    </div>
  );
}

function HomeComponent() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="relative flex flex-col items-center overflow-x-clip">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center">
        {/* <img
          className="w-screen max-w-none object-cover rotate-180 opacity-70"
          src="/images/bg.png"
          alt=""
        /> */}
      </div>
      <div className="relative z-10 flex min-h-screen flex-col font-sans text-gray-900">
        {/* Navigation */}
        <header className="sticky bg-white  top-0 z-50 w-full max-w-[1200px] mx-auto rounded-b-2xl border-b border-r border-l border-neutral-200 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.05),0px_4px_16px_0px_rgba(0,0,0,0.1),inset_0_1px_0_0_white]">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-90">
                <Store className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold tracking-tight">SME Suite</span>
              </Link>
              </Link>
              <nav className="hidden items-center gap-1 md:flex">
                <FeaturesDropdown />
                <NavItem label="Templates" />
                <NavItem label="Pricing" />
                <NavItem label="Resources" hasDropdown />
                <NavItem label="Enterprise" href="mailto:support@smesuite.com?subject=SME%20Suite%20enterprise" />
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
                      <Link to="/projects">Dashboard</Link>
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        asChild
                        className="hidden font-medium text-gray-600 hover:text-gray-900 sm:inline-flex"
                      >
                        <Link to="/login">Sign in</Link>
                      </Button>
                      <Button
                        asChild
                        className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800"
                      >
                        <Link to="/login">
                          Get started free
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

        <main className="flex-1">
          {/* Hero Section */}
          <SectionWrapper className="py-20 md:py-28" fadeTopBorders>
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-layer-1 px-4 py-1.5 text-sm text-gray-600">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Now with AI-powered SEO</span>
                <ChevronRight className="h-3 w-3" />
              </div>

              <h1 className="mb-6 text-5xl font-display leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
                Your business deserves
                <br />a website that works.
              </h1>

              <p className="mx-auto mb-10 max-w-2xl text-xl leading-relaxed text-gray-600">
                All-in-one platform for small businesses to create, manage, and
                grow their online presence. Built-in analytics, branding,
                AI-powered SEO, and visual editing — no technical expertise
                required.
              </p>

              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-gray-900 px-8 text-white hover:bg-gray-800"
                >
                  <Link to="/login">
                    <Globe className="h-5 w-5" />
                    Start Building for Free
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="flex h-12 items-center justify-center gap-2 rounded-lg border-gray-200 px-8"
                >
                  <Play className="h-4 w-4" />
                  Watch demo
                </Button>
              </div>

              <p className="mt-4 text-sm text-gray-500">
                No credit card required • Free forever for 1 site
              </p>

              {/* Social Proof */}
              <div className="mt-12 flex flex-col items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    4.9/5
                  </span>
                  <span className="text-sm text-gray-500">
                    from 2,000+ businesses
                  </span>
                </div>

                {/* Feature Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[
                    {
                      icon: <Zap className="h-3.5 w-3.5" />,
                      label: "5 min setup",
                    },
                    {
                      icon: <Shield className="h-3.5 w-3.5" />,
                      label: "Free SSL",
                    },
                    {
                      icon: <Smartphone className="h-3.5 w-3.5" />,
                      label: "Mobile ready",
                    },
                    {
                      icon: <Search className="h-3.5 w-3.5" />,
                      label: "AI SEO",
                    },
                    {
                      icon: <BarChart3 className="h-3.5 w-3.5" />,
                      label: "Analytics",
                    },
                  ].map((item) => (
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

          <Divider />

          {/* Trusted By Section */}
          <SectionWrapper>
            <section className="py-8">
              <div className="mx-auto max-w-7xl px-4 md:px-8">
                <div className="flex flex-wrap items-center justify-center gap-8 md:justify-between">
                  <p className="text-sm text-gray-500">
                    Trusted by thousands of
                    <br />
                    small businesses worldwide
                  </p>
                  <div className="flex flex-wrap items-center gap-8">
                    <span className="text-lg font-semibold text-gray-400">
                      Bob's Auto
                    </span>
                    <span className="text-lg font-semibold text-gray-400">
                      Main St. Bakery
                    </span>
                    <span className="text-lg font-semibold text-gray-400">
                      Urban Yoga
                    </span>
                    <span className="text-lg font-semibold text-gray-400">
                      Pet Paradise
                    </span>
                    <span className="text-lg font-semibold text-gray-400">
                      Local Dental
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </SectionWrapper>

          <Divider />

          {/* How It Works Section */}
          <SectionWrapper className="py-20">
            <div className="mb-12 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
                <Zap className="h-4 w-4" />
                How it works
              </div>
              <h2 className="mb-4 font-display text-3xl sm:text-4xl">
                Build your website in 3 simple steps
              </h2>
              <p className="mx-auto max-w-2xl text-gray-600">
                Intuitive visual editor. No coding. No design skills needed.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button
                  asChild
                  className="rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                >
                  <Link to="/login">
                    Get started
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg border-gray-200"
                >
                  See examples
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <FeatureCard
                number="01"
                title="Choose your template"
                description="Pick from dozens of professionally designed templates made for your industry. Customize colors, fonts, and layout to match your brand."
                visual={
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {[
                      { name: "Restaurant", color: "bg-orange-100" },
                      { name: "Auto Shop", color: "bg-blue-100" },
                      { name: "Salon", color: "bg-pink-100" },
                      { name: "Lawyer", color: "bg-gray-100" },
                    ].map((template) => (
                      <div
                        key={template.name}
                        className={`rounded-lg ${template.color} p-3 text-center`}
                      >
                        <div className="mx-auto mb-1 h-8 w-8 rounded bg-layer-1/50" />
                        <p className="text-xs font-medium text-gray-700">
                          {template.name}
                        </p>
                      </div>
                    ))}
                  </div>
                }
              />
              <FeatureCard
                number="02"
                title="Add your content"
                description="Drop in your text, images, and business info. Our visual editor makes it as easy as editing a document."
                visual={
                  <div className="mt-4 space-y-2 rounded-lg p-3">
                    <div className="flex items-center gap-2 pb-2">
                      <Type className="h-4 w-4 text-gray-400" />
                      <Image className="h-4 w-4 text-gray-400" />
                      <Layout className="h-4 w-4 text-gray-400" />
                    </div>
                    <div className="h-3 w-1/2 rounded bg-gray-800" />
                    <div className="h-2 w-full rounded bg-gray-200" />
                    <div className="h-2 w-3/4 rounded bg-gray-200" />
                    <div className="mt-2 h-12 w-full rounded bg-gray-100" />
                  </div>
                }
              />
              <FeatureCard
                number="03"
                title="Publish & grow"
                description="Hit publish and your site is live! Track visitors, improve SEO, and watch your business grow online."
                visual={
                  <div className="mt-4 flex items-center justify-center gap-4">
                    <div className="flex flex-col items-center rounded-xl bg-green-50 p-4">
                      <Globe className="mb-2 h-8 w-8 text-green-600" />
                      <p className="text-xs font-medium text-green-800">
                        Live!
                      </p>
                    </div>
                    <div className="flex flex-col items-center rounded-xl bg-blue-50 p-4">
                      <TrendingUp className="mb-2 h-8 w-8 text-blue-600" />
                      <p className="text-xs font-medium text-blue-800">
                        Growing
                      </p>
                    </div>
                  </div>
                }
              />
            </div>
          </SectionWrapper>

          <Divider />

          {/* Core Features Section */}
          <SectionWrapper className="py-20">
            <div className="mb-12 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 bg-layer-1 px-3 py-1 text-sm text-gray-600">
                <Sparkles className="h-4 w-4" />
                Core Features
              </div>
              <h2 className="mb-4 text-3xl font-medium sm:text-4xl">
                Everything you need to succeed online
              </h2>
              <p className="mx-auto max-w-2xl text-gray-600">
                Sites, pages, analytics, branding, AI SEO, and forms — all in
                one place.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button
                  asChild
                  className="rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                >
                  <Link to="/login">
                    Start building
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg border-gray-200 bg-layer-1"
                >
                  View all features
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Sites / Projects */}
              <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                <h3 className="mb-2 font-semibold">Sites & Projects</h3>
                <p className="mb-6 text-sm text-gray-600">
                  Manage multiple business websites from a single dashboard.
                  Each site gets its own settings, pages, and analytics.
                </p>
                <div className="space-y-3">
                  {[
                    {
                      name: "Bob's Auto Repair",
                      status: "Published",
                      pages: 5,
                    },
                    { name: "Main Street Bakery", status: "Draft", pages: 4 },
                    { name: "Downtown Salon", status: "Published", pages: 6 },
                  ].map((site) => (
                    <div
                      key={site.name}
                      className="flex items-center justify-between rounded-lg border-gray-200 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                          <Globe className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <p className="font-medium">{site.name}</p>
                          <p className="text-xs text-gray-500">
                            {site.pages} pages
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${site.status === "Published" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                      >
                        {site.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Page Builder */}
              <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                <h3 className="mb-2 font-semibold">Visual Page Builder</h3>
                <p className="mb-6 text-sm text-gray-600">
                  Drag-and-drop editor that makes building pages as easy as
                  creating a presentation. Pre-built templates for common
                  business needs.
                </p>
                <div className="rounded-xl border-gray-200 p-4">
                  <div className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-3">
                    <div className="flex gap-1">
                      {["Home", "About", "Services", "Contact"].map((p, i) => (
                        <span
                          key={p}
                          className={`rounded px-2 py-1 text-xs ${i === 0 ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                    <button className="ml-auto rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                      + Add page
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-2">
                      <div className="h-16 rounded bg-gradient-to-r from-blue-500 to-blue-600" />
                      <div className="h-8 rounded bg-gray-100" />
                      <div className="h-8 rounded bg-gray-100" />
                    </div>
                    <div className="space-y-2 rounded-lg border-dashed border-gray-300 p-2">
                      <p className="text-xs font-medium text-gray-500">
                        Blocks
                      </p>
                      <div className="rounded bg-gray-100 p-2 text-center text-xs">
                        Header
                      </div>
                      <div className="rounded bg-gray-100 p-2 text-center text-xs">
                        Text
                      </div>
                      <div className="rounded bg-gray-100 p-2 text-center text-xs">
                        Image
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Analytics */}
              <div id="analytics" className="rounded-2xl -gray-200 bg-layer-1 p-6">
                <h3 className="mb-2 font-semibold">Privacy-Friendly Analytics</h3>
                <p className="mb-6 text-sm text-gray-600">
                  Understand your visitors without compromising their privacy.
                  See what's working and get actionable insights to improve
                  engagement.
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
                  {[30, 45, 35, 60, 50, 75, 65, 80, 70, 90, 85, 95].map(
                    (h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-primary/70"
                        style={{ height: `${h}px` }}
                      />
                    ),
                  )}
                </div>
              </div>

              {/* Branding */}
              <div id="branding" className="rounded-2xl  border-gray-200 bg-layer-1 p-6">
                <h3 className="mb-2 font-semibold">Complete Brand Control</h3>
                <p className="mb-6 text-sm text-gray-600">
                  Keep your visual identity consistent across every page. Set
                  your colors, fonts, and logo once—apply everywhere
                  automatically.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-blue-600" />
                    <div className="h-12 w-12 rounded-lg bg-blue-400" />
                    <div className="h-12 w-12 rounded-lg bg-gray-800" />
                    <div className="h-12 w-12 rounded-lg border-gray-200 bg-layer-1" />
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span
                      className="font-semibold"
                      style={{ fontFamily: "serif" }}
                    >
                      Serif
                    </span>
                    <span
                      className="font-semibold"
                      style={{ fontFamily: "sans-serif" }}
                    >
                      Sans-serif
                    </span>
                    <span
                      className="font-semibold"
                      style={{ fontFamily: "monospace" }}
                    >
                      Mono
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-layer-1 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded bg-blue-600 text-sm font-bold text-white">
                      B
                    </div>
                    <div>
                      <p className="font-medium">Bob's Auto Repair</p>
                      <p className="text-xs text-gray-500">
                        Quality service since 1995
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SectionWrapper>

          <Divider />

          {/* AI SEO Section */}
          <SectionWrapper className="py-20">
            <div className="mb-12 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
                <Sparkles className="h-4 w-4 text-purple-500" />
                AI-Powered SEO
              </div>
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                Get found by customers with
                <br />
                <span className="text-purple-500">
                  AI-powered discoverability
                </span>
              </h2>
              <p className="mx-auto max-w-2xl text-gray-600">
                Our AI analyzes your business and automatically optimizes your
                site for search engines. Get more customers without becoming an
                SEO expert.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button className="rounded-lg bg-purple-600 text-white hover:bg-purple-700">
                  Try AI SEO
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg border-gray-200"
                >
                  Learn more
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                  <Target className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="mb-2 font-semibold">Keyword Strategy</h3>
                <p className="text-sm text-gray-600">
                  AI generates the perfect keywords based on your business type
                  and location. No guesswork needed.
                </p>
              </div>
              <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                  <Lightbulb className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="mb-2 font-semibold">Content Suggestions</h3>
                <p className="text-sm text-gray-600">
                  Get smart recommendations to improve your content and rank
                  higher in search results.
                </p>
              </div>
              <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="mb-2 font-semibold">Auto Meta Tags</h3>
                <p className="text-sm text-gray-600">
                  Automatically generate optimized titles and descriptions for
                  every page. Sitemaps included.
                </p>
              </div>
            </div>
          </SectionWrapper>

          <Divider />

          {/* And So Much More Section */}
          <SectionWrapper className="py-20">
            <h2 className="mb-12 text-center text-3xl font-bold">
              ...and so much more!
            </h2>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              <MoreFeatureCard
                icon={<Globe className="h-6 w-6" />}
                title="Custom domains"
              />
              <MoreFeatureCard
                icon={<Shield className="h-6 w-6" />}
                title="Free SSL included"
              />
              <MoreFeatureCard
                icon={<Smartphone className="h-6 w-6" />}
                title="Mobile responsive"
              />
              <MoreFeatureCard
                icon={<Zap className="h-6 w-6" />}
                title="Lightning fast"
              />
              <MoreFeatureCard
                icon={<Search className="h-6 w-6" />}
                title="SEO optimized"
              />
              <MoreFeatureCard
                icon={<Palette className="h-6 w-6" />}
                title="50+ templates"
              />
              <MoreFeatureCard
                icon={<Mail className="h-6 w-6" />}
                title="Contact forms"
              />
              <MoreFeatureCard
                icon={<BarChart3 className="h-6 w-6" />}
                title="Real-time analytics"
              />
            </div>
          </SectionWrapper>

          <Divider />

          {/* Coming Soon Section */}
          <SectionWrapper className="py-20">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  Coming Soon
                </div>
                <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                  Even more power
                  <br />
                  for your business
                  <br />
                  <span className="text-orange-500">coming soon.</span>
                </h2>
                <p className="mb-6 text-gray-600">
                  We're building the tools small businesses need most. From
                  selling products to booking appointments, everything in one
                  place.
                </p>
                <div className="flex gap-3">
                  <Button
                    asChild
                    className="rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                  >
                    <Link to="/login">
                      Get early access
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100">
                    <ShoppingBag className="h-6 w-6 text-orange-600" />
                  </div>
                  <h3 className="mb-1 font-semibold">E-commerce</h3>
                  <p className="text-sm text-gray-600">
                    Simple product listings and checkout for your store.
                  </p>
                </div>
                <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="mb-1 font-semibold">Scheduling</h3>
                  <p className="text-sm text-gray-600">
                    Let customers book appointments online.
                  </p>
                </div>
                <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="mb-1 font-semibold">Customer CRM</h3>
                  <p className="text-sm text-gray-600">
                    Manage contacts and send newsletters to stay connected with
                    your customers.
                  </p>
                </div>
                <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="mb-1 font-semibold">Form Builder</h3>
                  <p className="text-sm text-gray-600">
                    Visual form builder for lead capture and customer inquiries.
                  </p>
                </div>
              </div>
            </div>
          </SectionWrapper>

          <Divider />

          {/* Testimonials Section */}
          <SectionWrapper className="py-20">
            <div className="mb-12 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 bg-layer-1 px-3 py-1 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                Testimonials
              </div>
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                Loved by small businesses everywhere
              </h2>
              <p className="mx-auto max-w-2xl text-gray-600">
                See what other business owners are saying about SME Suite.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <TestimonialCard
                quote="I built my bakery's website in one afternoon. Now I'm getting new customers every week from Google!"
                author="Maria Santos"
                role="Owner, Main Street Bakery"
              />
              <TestimonialCard
                quote="Finally, a website builder that doesn't require a computer science degree. My auto shop looks professional now."
                author="Bob Johnson"
                role="Owner, Bob's Auto Repair"
              />
              <TestimonialCard
                quote="The AI SEO feature is incredible. I went from page 5 to page 1 on Google in just a month."
                author="Sarah Chen"
                role="Owner, Urban Yoga Studio"
              />
            </div>
          </SectionWrapper>

          <Divider />

          {/* Wall of Love Section */}
          <SectionWrapper className="py-20">
            <div className="mb-12 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
                <Heart className="h-4 w-4" />
                Wall of love
              </div>
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                See why business owners love SME Suite
              </h2>
              <p className="mx-auto max-w-2xl text-gray-600">
                Real stories from real businesses that have transformed their
                online presence.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button
                  asChild
                  className="rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                >
                  <Link to="/login">
                    Get started
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg border-gray-200"
                >
                  Read more stories
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-4">
                <WallOfLoveCard
                  name="Jennifer Wright"
                  handle="@jenniferwright"
                  content="Switched from Wix to SME Suite and couldn't be happier. It's so much simpler and my site loads 3x faster now. Plus the analytics actually make sense!"
                />
                <WallOfLoveCard
                  name="Marcus Thompson"
                  handle="@marcusthompson"
                  content="As a plumber, I don't have time to learn complicated software. SME Suite let me create a professional site in 2 hours. Highly recommend for any tradesperson!"
                />
              </div>
              <div className="space-y-4">
                <WallOfLoveCard
                  name="Lisa Park"
                  handle="@lisapark_dental"
                  content="The templates for healthcare businesses are perfect. Our dental practice website looks amazing and patients can easily find our contact info and services."
                />
                <WallOfLoveCard
                  name="David Miller"
                  handle="@davidmiller"
                  content="I love that I can manage my restaurant's website and my catering business site from one dashboard. Game changer for multi-business owners."
                />
                <WallOfLoveCard
                  name="Amanda Foster"
                  handle="@amandafoster"
                  content="The AI SEO suggestions helped me understand what keywords to target. Now my flower shop shows up first when people search for florists in our area!"
                />
              </div>
              <div className="space-y-4">
                <WallOfLoveCard
                  name="Robert Kim"
                  handle="@robertkim"
                  content="Great support team! Had a question about custom domains and they responded in minutes. The whole experience has been fantastic."
                />
                <WallOfLoveCard
                  name="Nicole Brown"
                  handle="@nicolebrown"
                  content="Running a yoga studio means I need to focus on my students, not my website. SME Suite handles everything so I can do what I love."
                />
                <WallOfLoveCard
                  name="James Wilson"
                  handle="@jameswilson"
                  content="Affordable, easy to use, and actually looks professional. What more could a small business owner ask for?"
                />
              </div>
            </div>
            <div className="mt-8 text-center">
              <Button variant="outline" className="rounded-lg border-gray-200">
                Show more
              </Button>
            </div>
          </SectionWrapper>

          <Divider />

          {/* Industries Section */}
          <section className="bg-layer-1 py-8">
            <div className="mx-auto max-w-7xl px-4 md:px-8">
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
                <span className="font-medium text-gray-700">Perfect for:</span>
                <span>Restaurants</span>
                <span>•</span>
                <span>Auto Shops</span>
                <span>•</span>
                <span>Salons</span>
                <span>•</span>
                <span>Law Firms</span>
                <span>•</span>
                <span>Healthcare</span>
                <span>•</span>
                <span>Retail Stores</span>
                <span>•</span>
                <span>Service Businesses</span>
              </div>
            </div>
          </section>

          <Divider />

          {/* Final CTA Section */}
          <SectionWrapper className="py-20">
            <div className="text-center">
              <h2 className="mb-4 text-4xl font-bold sm:text-5xl">
                Ready to grow your business online?
              </h2>
              <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
                Join thousands of small business owners who've built their
                professional website with SME Suite.
              </p>
              <div className="flex justify-center gap-3">
                <Button
                  asChild
                  size="lg"
                  className="rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                >
                  <Link to="/login">
                    Get started for free
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-lg border-gray-200"
                >
                  Talk to us
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
              <p className="mt-4 text-sm text-gray-500">
                No credit card required • Free forever for 1 site
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">4.9/5 rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    10,000+ websites built
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">50+ countries</span>
                </div>
              </div>
            </div>
          </SectionWrapper>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-100 bg-layer-1 py-16">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="grid gap-8 md:grid-cols-5">
              {/* Logo Column */}
              <div className="md:col-span-2">
                <Link
                  to="/"
                  className="mb-4 inline-flex items-center gap-2 text-xl font-bold"
                >
                  <Store className="h-6 w-6 text-primary" />
                  SME Suite
                </Link>
                <p className="mb-4 text-sm text-gray-600">
                  The simpler way for small businesses to build and grow their
                  online presence.
                </p>
                <p className="mb-4 text-sm text-gray-600">
                  Our mission is to help every small business thrive online with
                  beautiful, professional websites they can build themselves.
                </p>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className="h-3 w-3 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                    <span className="ml-1 text-xs text-gray-600">4.9/5</span>
                  </div>
                </div>
                <p className="mt-4 text-xs text-gray-500">
                  Need Help?{" "}
                  <a
                    href="mailto:support@smesuite.com"
                    className="text-primary"
                  >
                    support@smesuite.com
                  </a>
                </p>
              </div>

              {/* Product Column */}
              <div>
                <h4 className="mb-4 font-semibold">Product</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><a href="#templates" className="hover:text-gray-900">Website Builder</a></li>
                  <li><a href="#templates" className="hover:text-gray-900">Templates</a></li>
                  <li><a href="#analytics" className="hover:text-gray-900">Analytics</a></li>
                  <li><a href="#seo" className="hover:text-gray-900">AI SEO</a></li>
                  <li><a href="#branding" className="hover:text-gray-900">Branding Tools</a></li>
                  <li><Link to="/pricing" className="hover:text-gray-900">Pricing</Link></li>
                </ul>
              </div>

              {/* Industries Column */}
              <div>
                <h4 className="mb-4 font-semibold">Industries</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>Restaurants</li>
                  <li>Auto Repair</li>
                  <li>Healthcare</li>
                  <li>Legal Services</li>
                  <li>Salons & Spas</li>
                  <li>Retail Stores</li>
                  <li>Professional Services</li>
                </ul>
              </div>

              {/* Company Column */}
              <div>
                <h4 className="mb-4 font-semibold">Company</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><a href="mailto:support@smesuite.com" className="hover:text-gray-900">Support</a></li>
                  <li><Link to="/privacy-policy" className="hover:text-gray-900">Privacy Policy</Link></li>
                  <li><Link to="/terms-of-service" className="hover:text-gray-900">Terms of Service</Link></li>
                  <li><Link to="/refund-policy" className="hover:text-gray-900">Refund Policy</Link></li>
                  <li><Link to="/imprint" className="hover:text-gray-900">Imprint</Link></li>
                  <li><a href="mailto:support@smesuite.com" className="hover:text-gray-900">Contact</a></li>
                </ul>
              </div>
            </div>

            <div className="mt-12 border-t border-gray-100 pt-8">
              <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                <p className="text-sm text-gray-500">
                  © {new Date().getFullYear()} SME Suite. Made with ❤️ All rights reserved.
                </p>
                <div className="flex items-center gap-4">
                  <a
                    href="https://github.com"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <Code2 className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

// ============================================================================
// Helper Components
// ============================================================================

function NavItem({
  label,
  hasDropdown = false,
  href,
}: {
  label: string;
  hasDropdown?: boolean;
  href?: string;
}) {
  const className =
    "flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900";

  if (href) {
    return (
      <a href={href} className={className}>
        {label}
        {hasDropdown && <ChevronDown className="h-3 w-3" />}
      </a>
    );
  }

  return (
  return (
    <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900">
      {label}
      {hasDropdown && <ChevronDown className="h-3 w-3" />}
    </button>
  );
}

function FeaturesDropdown() {
  const [isOpen, setIsOpen] = useState(false);

  const features = [
    {
      icon: <Layout className="h-5 w-5" />,
      title: "Page Builder",
      description: "Build pages with our intuitive drag-and-drop editor",
    },
    {
      icon: <Code2 className="h-5 w-5" />,
      title: "Custom Code",
      description: "Add custom HTML, CSS, or JavaScript when needed",
    },
    {
      icon: <FileText className="h-5 w-5" />,
      title: "Blog",
      description: "Share updates and news with your customers",
    },
    {
      icon: <AppWindow className="h-5 w-5" />,
      title: "Templates",
      description: "Start with 50+ professionally designed templates",
    },
    {
      icon: <Moon className="h-5 w-5" />,
      title: "Custom Domain",
      description: "Connect your own domain with free SSL",
    },
    {
      icon: <Zap className="h-5 w-5" />,
      title: "Fast Hosting",
      description: "Lightning-fast hosting included for free",
    },
    {
      icon: <Palette className="h-5 w-5" />,
      title: "Branding",
      description: "Set colors, fonts, and logos globally",
    },
    {
      icon: <CreditCard className="h-5 w-5" />,
      title: "Contact Forms",
      description: "Collect leads with customizable forms",
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: "Team Access",
      description: "Invite team members to collaborate",
    },
    {
      icon: <BookOpen className="h-5 w-5" />,
      title: "Help Docs",
      description: "Learn more with our comprehensive guides",
    },
    {
      icon: <Workflow className="h-5 w-5" />,
      title: "AI SEO",
      description: "Optimize for search engines automatically",
    },
    {
      icon: <Bell className="h-5 w-5" />,
      title: "Notifications",
      description: "Get notified when visitors contact you",
    },
  ];

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900">
        Features
        <ChevronDown
          className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-50 w-[700px] pt-2">
          <div className="rounded-xl border-gray-200 bg-layer-1 p-6 shadow-xl">
            <div className="grid grid-cols-3 gap-x-8 gap-y-4">
              {features.map((feature) => (
                <a
                  key={feature.title}
                  href="#"
                  className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-layer-1"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-gray-200 bg-layer-1 text-gray-500 transition-colors group-hover:border-gray-300 group-hover:text-gray-700">
                    {feature.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{feature.title}</p>
                    <p className="text-sm text-gray-500">
                      {feature.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FeatureCard({
  number,
  title,
  description,
  visual,
}: {
  number: string;
  title: string;
  description: string;
  visual: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
      <div className="mb-4 inline-flex items-center justify-center rounded-lg bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
        {number}
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
      {visual}
    </div>
  );
}

function MoreFeatureCard({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-gray-200 bg-layer-1 p-6 text-center transition-shadow hover:shadow-md">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
        {icon}
      </div>
      <p className="text-sm font-medium">{title}</p>
    </div>
  );
}

function TestimonialCard({
  quote,
  author,
  role,
}: {
  quote: string;
  author: string;
  role: string;
}) {
  return (
    <div className="rounded-2xl border-gray-200 bg-layer-1 p-6 shadow-sm">
      <p className="mb-6 text-lg font-medium">"{quote}"</p>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200">
          <User className="h-5 w-5 text-gray-600" />
        </div>
        <div>
          <p className="font-semibold">{author}</p>
          <p className="text-sm text-gray-500">{role}</p>
        </div>
      </div>
    </div>
  );
}

function WallOfLoveCard({
  name,
  handle,
  content,
}: {
  name: string;
  handle: string;
  content: string;
}) {
  return (
    <div className="rounded-xl border-gray-200 bg-layer-1 p-4">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200">
          <User className="h-5 w-5 text-gray-600" />
        </div>
        <div>
          <p className="font-semibold">{name}</p>
          <p className="text-sm text-gray-500">{handle}</p>
        </div>
      </div>
      <p className="text-sm text-gray-600">{content}</p>
    </div>
  );
}
