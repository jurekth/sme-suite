import { Link } from "@tanstack/react-router";
import { Calendar, ChevronRight, Clock, FileText, ShoppingBag, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionWrapper } from "../section-wrapper";
import { Trans } from "@lingui/react/macro";

function ComingSoonSection() {
  return (
    <SectionWrapper className="py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border-gray-200 px-3 py-1 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <Trans>Coming Soon</Trans>
          </div>
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
            <Trans>Even more power<br />for your business<br /><span className="text-orange-500">coming soon.</span></Trans>
          </h2>
          <p className="mb-6 text-gray-600">
            <Trans>We're building the tools small businesses need most. From selling products to booking appointments, everything in one place.</Trans>
          </p>
          <div className="flex gap-3">
            <Button asChild className="rounded-lg bg-gray-900 text-white hover:bg-gray-800">
              <Link to="/login">
                <Trans>Get early access</Trans>
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100">
              <ShoppingBag className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="mb-1 font-semibold"><Trans>E-commerce</Trans></h3>
            <p className="text-sm text-gray-600"><Trans>Simple product listings and checkout for your store.</Trans></p>
          </div>
          <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mb-1 font-semibold"><Trans>Scheduling</Trans></h3>
            <p className="text-sm text-gray-600"><Trans>Let customers book appointments online.</Trans></p>
          </div>
          <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="mb-1 font-semibold"><Trans>Customer CRM</Trans></h3>
            <p className="text-sm text-gray-600"><Trans>Manage contacts and send newsletters to stay connected with your customers.</Trans></p>
          </div>
          <div className="rounded-2xl border-gray-200 bg-layer-1 p-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="mb-1 font-semibold"><Trans>Form Builder</Trans></h3>
            <p className="text-sm text-gray-600"><Trans>Visual form builder for lead capture and customer inquiries.</Trans></p>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export { ComingSoonSection };