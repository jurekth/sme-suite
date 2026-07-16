import { BarChart3, Globe, Mail, Palette, Search, Shield, Smartphone, Zap } from "lucide-react";
import { SectionWrapper } from "../section-wrapper";
import { MoreFeatureCard } from "../more-feature-card";
import { Trans, useLingui } from "@lingui/react/macro";

function MoreFeaturesSection() {
  const { t } = useLingui();
  const features = [
    { icon: <Globe className="h-6 w-6" />, title: t`Custom domains` },
    { icon: <Shield className="h-6 w-6" />, title: t`Free SSL included` },
    { icon: <Smartphone className="h-6 w-6" />, title: t`Mobile responsive` },
    { icon: <Zap className="h-6 w-6" />, title: t`Lightning fast` },
    { icon: <Search className="h-6 w-6" />, title: t`SEO optimized` },
    { icon: <Palette className="h-6 w-6" />, title: t`50+ templates` },
    { icon: <Mail className="h-6 w-6" />, title: t`Contact forms` },
    { icon: <BarChart3 className="h-6 w-6" />, title: t`Real-time analytics` },
  ];

  return (
    <SectionWrapper className="py-20">
      <h2 className="mb-12 text-center text-3xl font-bold"><Trans>...and so much more!</Trans></h2>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {features.map((feature) => (
          <MoreFeatureCard key={feature.title} icon={feature.icon} title={feature.title} />
        ))}
      </div>
    </SectionWrapper>
  );
}

export { MoreFeaturesSection };