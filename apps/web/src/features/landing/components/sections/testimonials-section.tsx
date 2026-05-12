import { Users } from "lucide-react";
import { SectionWrapper } from "../section-wrapper";
import { TestimonialCard } from "../testimonial-card";

function TestimonialsSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 bg-layer-1 px-3 py-1 text-sm text-gray-600">
          <Users className="h-4 w-4" />
          Testimonials
        </div>
        <h2 className="mb-4 text-3xl font-bold sm:text-4xl">Loved by small businesses everywhere</h2>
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
  );
}

export { TestimonialsSection };