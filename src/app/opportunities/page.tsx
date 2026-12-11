import type { Metadata } from "next";
import { Briefcase, Clock, Coins, TrendingUp } from "lucide-react";
import { finance, sites } from "@/data/sites";
import { formatAED, totals } from "@/lib/ecofi";
import { KpiTile } from "@/components/ui";
import { OpportunitiesClient } from "./OpportunitiesClient";

export const metadata: Metadata = {
  title: "Investment opportunities",
  description: "Investment-opportunity cards for environmental treatment projects across Al Dhafra (illustrative demo data).",
};

export default function OpportunitiesPage() {
  const avgPayback = Math.round(sites.reduce((a, s) => a + finance(s).paybackMonths, 0) / sites.length);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Investment opportunities</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Projects ready for evaluation, funding or contracting</h1>
      <p className="mt-1 max-w-3xl text-sm text-muted">
        Every detected risk becomes an opportunity card linking government, qualified companies and investors. Figures are
        illustrative; organizations are potential partners, not confirmed.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiTile icon={Briefcase} label="Opportunity cards" value={String(sites.length)} sub={`${totals.opportunitiesCreated} investment-ready or beyond`} />
        <KpiTile icon={Coins} tone="amber" label="Total project cost" value={formatAED(totals.projectCost)} illustrative />
        <KpiTile icon={TrendingUp} tone="palm" label="Total annual benefit" value={formatAED(totals.annualBenefit)} sub={`Avoided loss ${formatAED(totals.avoidedLoss)} / yr`} illustrative />
        <KpiTile icon={Clock} label="Average payback" value={`${avgPayback} months`} sub="Simple payback, illustrative" />
      </div>
      <div className="mt-8">
        <OpportunitiesClient sites={sites} />
      </div>
    </div>
  );
}
