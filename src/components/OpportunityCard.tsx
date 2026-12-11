import Link from "next/link";
import { ArrowRight, Building2, Clock, Droplets, Landmark, TrendingUp } from "lucide-react";
import { finance, type Site } from "@/data/sites";
import { formatAED, formatM3, riskTypeMeta } from "@/lib/ecofi";
import { IllustrativeTag, PartnerChips, SeverityBadge, StageBadge } from "./ui";

function Metric({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-sand-200/70">{label}</p>
      <p className={`tabular mt-0.5 truncate font-extrabold text-white ${strong ? "text-2xl" : "text-lg"}`}>{value}</p>
    </div>
  );
}

/** Large investment-opportunity card used on the site analysis page. */
export function InvestmentCard({ site }: { site: Site }) {
  const f = site.financials;
  const { annualBenefit, paybackMonths } = finance(site);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-navy to-sea text-white shadow-xl">
      <div className="bg-grid-dark absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-soft/80">Investment opportunity · {site.area}</p>
            <h3 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{site.solution.title}</h3>
            <p className="mt-2 text-sm text-sand-200/80">
              {site.name} · {riskTypeMeta[site.riskType].label}
            </p>
          </div>
          <IllustrativeTag />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-4 sm:p-5">
          <Metric label="Project cost" value={formatAED(f.projectCostAED)} strong />
          <Metric label="Annual benefit" value={formatAED(annualBenefit)} strong />
          <Metric label="Payback" value={`${paybackMonths} months`} strong />
          <Metric label="Avoided loss / yr" value={formatAED(f.avoidedLossAED)} strong />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Metric label="Revenue / yr" value={formatAED(f.revenueAED)} />
          <Metric label="O&M / yr" value={formatAED(f.omCostAED)} />
          <Metric label="Water saved / yr" value={site.impact.waterSavedM3 > 0 ? formatM3(site.impact.waterSavedM3) : "n/a"} />
          <Metric label="Delivery" value={`${site.solution.timelineMonths} months`} />
        </div>
        <p className="mt-3 text-xs text-sand-200/70">
          Revenue source: {f.revenueSource}. Annual benefit = avoided loss + revenue − O&M. Simplified: excludes
          financing, taxes and risk.
        </p>

        <div className="mt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-soft/80">Who wins</p>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {[
              { icon: Landmark, who: "Government", what: "Lower future costs and protected resources" },
              { icon: Building2, who: "Company", what: "A qualified project to deliver" },
              { icon: TrendingUp, who: "Investor", what: "Measurable financial and environmental return" },
            ].map((w) => (
              <div key={w.who} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <w.icon className="mt-0.5 h-5 w-5 shrink-0 text-teal-soft" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">{w.who}</p>
                  <p className="text-xs text-sand-200/80">{w.what}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-soft/80">Potential partners (not confirmed)</p>
          <div className="mt-3">
            <PartnerChips partners={site.partners} dark />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href={`/sites/${site.id}/brief`}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-navy transition-colors hover:bg-sand-100"
          >
            View investment brief <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span className="text-xs text-sand-200/70">One-page, print-ready brief for evaluation, funding or contracting.</span>
        </div>
      </div>
    </div>
  );
}

/** Compact card for the opportunities grid. */
export function OpportunityTile({ site }: { site: Site }) {
  const f = site.financials;
  const { annualBenefit, paybackMonths } = finance(site);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_1px_2px_rgba(10,26,40,0.04)] transition-shadow hover:shadow-lg">
      <div className="bg-gradient-to-br from-navy to-sea p-5 text-white">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-soft/80">
            {site.area} · {riskTypeMeta[site.riskType].short}
          </p>
          <IllustrativeTag />
        </div>
        <h3 className="mt-2 text-lg font-extrabold leading-snug">{site.solution.title}</h3>
        <p className="mt-1 text-xs text-sand-200/80">{site.name}</p>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge score={site.severity} />
          <StageBadge stage={site.stage} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          {[
            ["Project cost", formatAED(f.projectCostAED)],
            ["Annual benefit", formatAED(annualBenefit)],
            ["Payback", `${paybackMonths} months`],
            ["Avoided loss / yr", formatAED(f.avoidedLossAED)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{k}</dt>
              <dd className="tabular text-lg font-extrabold text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {site.solution.timelineMonths}-month delivery
          </span>
          {site.impact.waterSavedM3 > 0 && (
            <span className="inline-flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" /> {formatM3(site.impact.waterSavedM3)} / yr
            </span>
          )}
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">Potential partners</p>
        <p className="mt-1 text-xs leading-relaxed text-ink/80">{site.partners.map((p) => p.name).join(" · ")}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <Link
            href={`/sites/${site.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-navy-2"
          >
            Open analysis <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href={`/sites/${site.id}/brief`}
            className="inline-flex items-center rounded-lg border border-sand-200 px-3 py-2 text-xs font-bold text-ink transition-colors hover:bg-sand-50"
          >
            Investment brief
          </Link>
        </div>
      </div>
    </article>
  );
}
