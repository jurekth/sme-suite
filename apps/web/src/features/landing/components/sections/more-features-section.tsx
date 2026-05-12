import { BarChart3, Globe, Mail, Palette, Search, Shield, Smartphone, Zap } from "lucide-react";
import { SectionWrapper } from "../section-wrapper";
import { MoreFeatureCard } from "../more-feature-card";

function MoreFeaturesSection() {
  return (
    <SectionWrapper className="py-20">
      <h2 className="mb-12 text-center text-3xl font-bold">...and so much more!</h2>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <MoreFeatureCard icon={<Globe className="h-6 w-6" />} title="Custom domains" />
        <MoreFeatureCard icon={<Shield className="h-6 w-6" />} title="Free SSL included" />
        <MoreFeatureCard icon={<Smartphone className="h-6 w-6" />} title="Mobile responsive" />
        <MoreFeatureCard icon={<Zap className="h-6 w-6" />} title="Lightning fast" />
        <MoreFeatureCard icon={<Search className="h-6 w-6" />} title="SEO optimized" />
        <MoreFeatureCard icon={<Palette className="h-6 w-6" />} title="50+ templates" />
        <MoreFeatureCard icon={<Mail className="h-6 w-6" />} title="Contact forms" />
        <MoreFeatureCard icon={<BarChart3 className="h-6 w-6" />} title="Real-time analytics" />
      </div>
    </SectionWrapper>
  );
}

export { MoreFeaturesSection };