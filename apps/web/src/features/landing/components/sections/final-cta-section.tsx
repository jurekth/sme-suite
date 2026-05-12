import { Link } from "@tanstack/react-router";
import { ChevronRight, Globe, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";

function FinalCtaSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="text-center">
        <h2 className="mb-4 text-4xl font-bold sm:text-5xl">Ready to grow your business online?</h2>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
          Join thousands of small business owners who've built their professional website with SME Suite.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild size="lg" className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              Get started for free
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="rounded-lg border-gray-200">
            Talk to us
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <p className="mt-4 text-sm text-gray-500">No credit card required • Free forever for 1 site</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <span className="text-sm text-gray-600">4.9/5 rating</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">10,000+ websites built</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">50+ countries</span>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { FinalCtaSection };