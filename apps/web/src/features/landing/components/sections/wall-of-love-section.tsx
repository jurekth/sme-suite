import { Link } from "@tanstack/react-router";
import { ChevronRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { WallOfLoveCard } from "../wall-of-love-card";

function WallOfLoveSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
          <Heart className="h-4 w-4" />
          Wall of love
        </div>
        <h2 className="mb-4 text-3xl font-bold sm:text-4xl">See why business owners love SME Suite</h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          Real stories from real businesses that have transformed their online presence.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              Get started
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="rounded-lg border-gray-200">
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
  );
}

export { WallOfLoveSection };