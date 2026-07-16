import { Trans } from "@lingui/react/macro";

function IndustriesSection() {
  return (
    <section className="bg-layer-1 py-8">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
          <span className="font-medium text-gray-700"><Trans>Perfect for:</Trans></span>
          <span><Trans>Restaurants</Trans></span>
          <span>•</span>
          <span><Trans>Auto Shops</Trans></span>
          <span>•</span>
          <span><Trans>Salons</Trans></span>
          <span>•</span>
          <span><Trans>Law Firms</Trans></span>
          <span>•</span>
          <span><Trans>Healthcare</Trans></span>
          <span>•</span>
          <span><Trans>Retail Stores</Trans></span>
          <span>•</span>
          <span><Trans>Service Businesses</Trans></span>
        </div>
      </div>
    </section>
  );
}

export { IndustriesSection };