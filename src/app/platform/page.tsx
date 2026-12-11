import type { Metadata } from "next";
import { Calculator, Droplets, Satellite, TriangleAlert } from "lucide-react";
import { sites } from "@/data/sites";
import { formatAED, formatM3, totals } from "@/lib/ecofi";
import { KpiTile } from "@/components/ui";
import { PlatformClient } from "./PlatformClient";

export const metadata: Metadata = {
  title: "Command map",
  description: "Interactive map of environmental risks across the Al Dhafra Region (demo data).",
};

export default function PlatformPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Command map</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Al Dhafra environmental risks</h1>
          <p className="mt-1 text-sm text-muted">Select a site on the map or in the list to preview it, then open the full analysis.</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiTile icon={Satellite} label="Sites monitored" value={String(totals.risksDetected)} sub="Satellite, sensor and field data" />
        <KpiTile icon={TriangleAlert} tone="risk" label="Critical risks" value={String(totals.critical)} sub="Severity 70 or above" />
        <KpiTile icon={Calculator} tone="amber" label="Annual loss at stake" value={formatAED(totals.annualLoss)} illustrative />
        <KpiTile icon={Droplets} tone="palm" label="Water-saving potential" value={formatM3(totals.waterPotential)} sub="Per year" illustrative />
      </div>
      <div className="mt-6">
        <PlatformClient sites={sites} />
      </div>
    </div>
  );
}
