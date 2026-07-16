import { SectionWrapper } from "../section-wrapper";
import { Trans } from "@lingui/react/macro";

function TrustedBySection() {
  return (
    <SectionWrapper>
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="flex flex-wrap items-center justify-center gap-8 md:justify-between">
            <p className="text-sm text-gray-500">
              <Trans>Trusted by thousands of<br />small businesses worldwide</Trans>
            </p>
            <div className="flex flex-wrap items-center gap-8">
              <span className="text-lg font-semibold text-gray-400">Bob's Auto</span>
              <span className="text-lg font-semibold text-gray-400">Main St. Bakery</span>
              <span className="text-lg font-semibold text-gray-400">Urban Yoga</span>
              <span className="text-lg font-semibold text-gray-400">Pet Paradise</span>
              <span className="text-lg font-semibold text-gray-400">Local Dental</span>
            </div>
          </div>
        </div>
      </section>
    </SectionWrapper>
  );
}

export { TrustedBySection };