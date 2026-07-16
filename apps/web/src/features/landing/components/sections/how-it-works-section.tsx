import { Link } from "@tanstack/react-router";
import { Globe, ChevronRight, Image, Layout, TrendingUp, Type, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { FeatureCard } from "../feature-card";
import { Trans, useLingui } from "@lingui/react/macro";

function HowItWorksSection() {
  const { t } = useLingui();
  const templates = [
    { name: t`Restaurant`, color: "bg-orange-100" },
    { name: t`Auto Shop`, color: "bg-blue-100" },
    { name: t`Salon`, color: "bg-pink-100" },
    { name: t`Lawyer`, color: "bg-gray-100" },
  ];

  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
          <Zap className="h-4 w-4" />
          <Trans>How it works</Trans>
        </div>
        <h2 className="mb-4 font-display text-3xl sm:text-4xl">
          <Trans>Build your website in 3 simple steps</Trans>
        </h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          <Trans>Intuitive visual editor. No coding. No design skills needed.</Trans>
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              <Trans>Get started</Trans>
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="rounded-lg border-gray-200">
            <Trans>See examples</Trans>
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <FeatureCard
          number="01"
          title={t`Choose your template`}
          description={t`Pick from dozens of professionally designed templates made for your industry. Customize colors, fonts, and layout to match your brand.`}
          visual={
            <div className="mt-4 grid grid-cols-2 gap-2">
              {templates.map((template) => (
                <div key={template.name} className={`rounded-lg ${template.color} p-3 text-center`}>
                  <div className="mx-auto mb-1 h-8 w-8 rounded bg-layer-1/50" />
                  <p className="text-xs font-medium text-gray-700">{template.name}</p>
                </div>
              ))}
            </div>
          }
        />
        <FeatureCard
          number="02"
          title={t`Add your content`}
          description={t`Drop in your text, images, and business info. Our visual editor makes it as easy as editing a document.`}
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
          title={t`Publish & grow`}
          description={t`Hit publish and your site is live! Track visitors, improve SEO, and watch your business grow online.`}
          visual={
            <div className="mt-4 flex items-center justify-center gap-4">
              <div className="flex flex-col items-center rounded-xl bg-green-50 p-4">
                <Globe className="mb-2 h-8 w-8 text-green-600" />
                <p className="text-xs font-medium text-green-800"><Trans>Live!</Trans></p>
              </div>
              <div className="flex flex-col items-center rounded-xl bg-blue-50 p-4">
                <TrendingUp className="mb-2 h-8 w-8 text-blue-600" />
                <p className="text-xs font-medium text-blue-800"><Trans>Growing</Trans></p>
              </div>
            </div>
          }
        />
      </div>
    </SectionWrapper>
  );
}

export { HowItWorksSection };