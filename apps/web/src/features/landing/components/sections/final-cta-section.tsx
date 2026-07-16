import { Link } from "@tanstack/react-router";
import { ChevronRight, Globe, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { Trans } from "@lingui/react/macro";

function FinalCtaSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="text-center">
        <h2 className="mb-4 text-4xl font-bold sm:text-5xl"><Trans>Ready to grow your business online?</Trans></h2>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
          <Trans>Join thousands of small business owners who've built their professional website with Klero.</Trans>
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild size="lg" className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              <Trans>Get started for free</Trans>
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-lg border-gray-200">
            <Trans>Talk to us</Trans>
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <p className="mt-4 text-sm text-gray-500"><Trans>No credit card required • Free forever for 1 site</Trans></p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <span className="text-sm text-gray-600"><Trans>4.9/5 rating</Trans></span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600"><Trans>10,000+ websites built</Trans></span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600"><Trans>50+ countries</Trans></span>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { FinalCtaSection };