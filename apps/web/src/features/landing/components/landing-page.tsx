import { LandingHeader } from "./sections/landing-header";
import { HeroSection } from "./sections/hero-section";
import { TrustedBySection } from "./sections/trusted-by-section";
import { HowItWorksSection } from "./sections/how-it-works-section";
import { CoreFeaturesSection } from "./sections/core-features-section";
import { ProComponentsSection } from "./sections/pro-components-section";
import { AiSeoSection } from "./sections/ai-seo-section";
import { MoreFeaturesSection } from "./sections/more-features-section";
import { ComingSoonSection } from "./sections/coming-soon-section";
import { TestimonialsSection } from "./sections/testimonials-section";
import { WallOfLoveSection } from "./sections/wall-of-love-section";
import { IndustriesSection } from "./sections/industries-section";
import { FinalCtaSection } from "./sections/final-cta-section";
import { LandingFooter } from "./sections/landing-footer";
import { Divider } from "./divider";
import { ProComponentsBento } from "./pro-components-bento";

function LandingPage() {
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
        <LandingHeader />

        <main className="flex-1">
          <HeroSection />
          <Divider />
          <TrustedBySection />
          <Divider />
          <HowItWorksSection />
          <Divider />
          <CoreFeaturesSection />
          <Divider />
          <ProComponentsSection />
          <Divider />
          <ProComponentsBento />
          <Divider />
          <AiSeoSection />
          <Divider />
          <MoreFeaturesSection />
          <Divider />
          <ComingSoonSection />
          <Divider />
          <TestimonialsSection />
          <Divider />
          <WallOfLoveSection />
          <Divider />
          <IndustriesSection />
          <Divider />
          <FinalCtaSection />
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}

export { LandingPage };
