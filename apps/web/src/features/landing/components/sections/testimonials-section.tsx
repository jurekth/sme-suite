import { Users } from "lucide-react";
import { SectionWrapper } from "../section-wrapper";
import { TestimonialCard } from "../testimonial-card";
import { Trans, useLingui } from "@lingui/react/macro";

function TestimonialsSection() {
  const { t } = useLingui();
  const testimonials = [
    {
      quote: t`I built my bakery's website in one afternoon. Now I'm getting new customers every week from Google!`,
      author: t`Maria Santos`,
      role: t`Owner, Main Street Bakery`,
    },
    {
      quote: t`Finally, a website builder that doesn't require a computer science degree. My auto shop looks professional now.`,
      author: t`Bob Johnson`,
      role: t`Owner, Bob's Auto Repair`,
    },
    {
      quote: t`The AI SEO feature is incredible. I went from page 5 to page 1 on Google in just a month.`,
      author: t`Sarah Chen`,
      role: t`Owner, Urban Yoga Studio`,
    },
  ];

  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 bg-layer-1 px-3 py-1 text-sm text-gray-600">
          <Users className="h-4 w-4" />
          <Trans>Testimonials</Trans>
        </div>
        <h2 className="mb-4 text-3xl font-bold sm:text-4xl"><Trans>Loved by small businesses everywhere</Trans></h2>
        <p className="mx-auto max-w-2xl text-gray-600">
          <Trans>See what other business owners are saying about Klero.</Trans>
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((testimonial) => (
          <TestimonialCard
            key={testimonial.author}
            quote={testimonial.quote}
            author={testimonial.author}
            role={testimonial.role}
          />
        ))}
      </div>
    </SectionWrapper>
  );
}

export { TestimonialsSection };