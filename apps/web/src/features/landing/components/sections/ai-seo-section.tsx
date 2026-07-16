import { ChevronRight, FileText, Lightbulb, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { Trans } from "@lingui/react/macro";

function AiSeoSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
          <Sparkles className="h-4 w-4 text-purple-500" />
          <Trans>AI-Powered SEO</Trans>
        </div>
        <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
          <Trans>Get found by customers with<br /><span className="text-purple-500">AI-powered discoverability</span></Trans>
        </h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          <Trans>Our AI analyzes your business and automatically optimizes your site for search engines. Get more customers without becoming an SEO expert.</Trans>
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button className="rounded-lg bg-purple-600 text-white hover:bg-purple-700">
            <Trans>Try AI SEO</Trans>
          </Button>
          <Button variant="outline" className="rounded-lg border-gray-200">
            <Trans>Learn more</Trans>
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
            <Target className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="mb-2 font-semibold"><Trans>Keyword Strategy</Trans></h3>
          <p className="text-sm text-gray-600">
            <Trans>AI generates the perfect keywords based on your business type and location. No guesswork needed.</Trans>
          </p>
        </div>
        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
            <Lightbulb className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="mb-2 font-semibold"><Trans>Content Suggestions</Trans></h3>
          <p className="text-sm text-gray-600">
            <Trans>Get smart recommendations to improve your content and rank higher in search results.</Trans>
          </p>
        </div>
        <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
            <FileText className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="mb-2 font-semibold"><Trans>Auto Meta Tags</Trans></h3>
          <p className="text-sm text-gray-600">
            <Trans>Automatically generate optimized titles and descriptions for every page. Sitemaps included.</Trans>
          </p>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { AiSeoSection };