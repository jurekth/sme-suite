import { Link } from "@tanstack/react-router";
import { ChevronRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { WallOfLoveCard } from "../wall-of-love-card";
import { Trans, useLingui } from "@lingui/react/macro";

function WallOfLoveSection() {
  const { t } = useLingui();
  const cards = [
    {
      name: t`Jennifer Wright`,
      handle: "@jenniferwright",
      content: t`Switched from Wix to Klero and couldn't be happier. It's so much simpler and my site loads 3x faster now. Plus the analytics actually make sense!`,
    },
    {
      name: t`Marcus Thompson`,
      handle: "@marcusthompson",
      content: t`As a plumber, I don't have time to learn complicated software. Klero let me create a professional site in 2 hours. Highly recommend for any tradesperson!`,
    },
    {
      name: t`Lisa Park`,
      handle: "@lisapark_dental",
      content: t`The templates for healthcare businesses are perfect. Our dental practice website looks amazing and patients can easily find our contact info and services.`,
    },
    {
      name: t`David Miller`,
      handle: "@davidmiller",
      content: t`I love that I can manage my restaurant's website and my catering business site from one dashboard. Game changer for multi-business owners.`,
    },
    {
      name: t`Amanda Foster`,
      handle: "@amandafoster",
      content: t`The AI SEO suggestions helped me understand what keywords to target. Now my flower shop shows up first when people search for florists in our area!`,
    },
    {
      name: t`Robert Kim`,
      handle: "@robertkim",
      content: t`Great support team! Had a question about custom domains and they responded in minutes. The whole experience has been fantastic.`,
    },
    {
      name: t`Nicole Brown`,
      handle: "@nicolebrown",
      content: t`Running a yoga studio means I need to focus on my students, not my website. Klero handles everything so I can do what I love.`,
    },
    {
      name: t`James Wilson`,
      handle: "@jameswilson",
      content: t`Affordable, easy to use, and actually looks professional. What more could a small business owner ask for?`,
    },
  ];

  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
          <Heart className="h-4 w-4" />
          <Trans>Wall of love</Trans>
        </div>
        <h2 className="mb-4 text-3xl font-bold sm:text-4xl"><Trans>See why business owners love Klero</Trans></h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          <Trans>Real stories from real businesses that have transformed their online presence.</Trans>
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            <Link to="/login">
              <Trans>Get started</Trans>
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="rounded-lg border-gray-200">
            <Trans>Read more stories</Trans>
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-4">
          <WallOfLoveCard name={cards[0].name} handle={cards[0].handle} content={cards[0].content} />
          <WallOfLoveCard name={cards[1].name} handle={cards[1].handle} content={cards[1].content} />
        </div>
        <div className="space-y-4">
          <WallOfLoveCard name={cards[2].name} handle={cards[2].handle} content={cards[2].content} />
          <WallOfLoveCard name={cards[3].name} handle={cards[3].handle} content={cards[3].content} />
          <WallOfLoveCard name={cards[4].name} handle={cards[4].handle} content={cards[4].content} />
        </div>
        <div className="space-y-4">
          <WallOfLoveCard name={cards[5].name} handle={cards[5].handle} content={cards[5].content} />
          <WallOfLoveCard name={cards[6].name} handle={cards[6].handle} content={cards[6].content} />
          <WallOfLoveCard name={cards[7].name} handle={cards[7].handle} content={cards[7].content} />
        </div>
      </div>
      <div className="mt-8 text-center">
        <Button variant="outline" className="rounded-lg border-gray-200">
          <Trans>Show more</Trans>
        </Button>
      </div>
    </SectionWrapper>
  );
}

export { WallOfLoveSection };