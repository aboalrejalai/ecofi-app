import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, Droplets, ShieldCheck, TriangleAlert } from "lucide-react";
import { sites } from "@/data/sites";
import { formatAED, formatM3, stageIndex, stageLabel, stageOrder, totals } from "@/lib/ecofi";
import { Card, IllustrativeTag, KpiTile, StageBadge } from "@/components/ui";
import { ImpactAreaChart } from "@/components/charts";

export const metadata: Metadata = {
  title: "Impact dashboard",
  description: "Losses avoided, water saved and project pipeline across Al Dhafra (demo data).",
};

export default function ImpactPage() {
  const reached = stageOrder.map((st) => ({
    stage: st,
    reached: sites.filter((s) => stageIndex(s.stage) >= stageIndex(st)).length,
    current: sites.filter((s) => s.stage === st).length,
  }));
  const tracked = sites.filter((s) => s.stage === "in_delivery" || s.stage === "impact_tracked");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold">Impact dashboard</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Measured after delivery</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            Losses avoided, water saved and indicator progress for projects in delivery, verified against the baseline
            recorded at detection.
          </p>
        </div>
        <IllustrativeTag label="Demo data" />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiTile icon={ShieldCheck} tone="palm" label="Losses avoided to date" value={formatAED(totals.lossesAvoidedToDate)} sub="Cumulative since tracking began" illustrative />
        <KpiTile icon={Droplets} label="Water saved to date" value={formatM3(totals.waterSavedToDate)} sub="Cumulative" illustrative />
        <KpiTile icon={TriangleAlert} tone="risk" label="Risks detected" value={String(totals.risksDetected)} sub={`${totals.critical} critical`} />
        <KpiTile icon={Briefcase} tone="amber" label="Opportunities created" value={String(totals.opportunitiesCreated)} sub="Investment-ready or beyond" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold text-ink">Cumulative losses avoided (AED)</p>
            <IllustrativeTag />
          </div>
          <div className="mt-3">
            <ImpactAreaChart dataKey="lossesAvoidedAED" color="#4dc373" kind="aed" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold text-ink">Cumulative water saved (m³)</p>
            <IllustrativeTag />
          </div>
          <div className="mt-3">
            <ImpactAreaChart dataKey="waterSavedM3" color="#20b5e0" kind="m3" />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-5">
          <p className="text-sm font-extrabold text-ink">Projects by stage</p>
          <p className="text-xs text-muted">Sites that reached each stage of the ECOFI loop</p>
          <ul className="mt-4 space-y-3">
            {reached.map((r) => (
              <li key={r.stage}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">{stageLabel[r.stage]}</span>
                  <span className="tabular text-xs font-bold text-muted">
                    {r.reached} reached · {r.current} now
                  </span>
                </div>
                <div className="mt-1 h-3 rounded-full bg-sand-100">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-teal to-green"
                    style={{ width: `${(r.reached / sites.length) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-5 pb-3">
            <p className="text-sm font-extrabold text-ink">Projects in delivery and impact tracking</p>
            <p className="text-xs text-muted">Main indicator, before → current → target (demo targets)</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-sand-50 text-[11px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-2">Project</th>
                  <th className="px-3 py-2">Indicator</th>
                  <th className="px-3 py-2">Before → current → target</th>
                  <th className="px-5 py-2">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {tracked.map((s) => (
                  <tr key={s.id} className="align-top">
                    <td className="px-5 py-3">
                      <Link href={`/sites/${s.id}`} className="font-extrabold text-ink hover:text-sea">
                        {s.name}
                      </Link>
                      <div className="mt-1">
                        <StageBadge stage={s.stage} />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted">{s.tracking?.indicator ?? s.indicators[0].label}</td>
                    <td className="tabular px-3 py-3 font-semibold text-ink">
                      {s.tracking ? (
                        <>
                          <span className="text-risk">{s.tracking.before}</span> →{" "}
                          <span className="text-amber">{s.tracking.current}</span> →{" "}
                          <span className="text-palm">{s.tracking.target}</span>
                        </>
                      ) : (
                        s.indicators[0].value
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {s.tracking && (
                        <>
                          <div className="h-2 w-28 rounded-full bg-sand-100">
                            <div className="h-2 rounded-full bg-palm" style={{ width: `${s.tracking.progressPct}%` }} />
                          </div>
                          <p className="tabular mt-1 text-xs font-bold text-muted">{s.tracking.progressPct}% to target</p>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-sand-100 p-5 pt-3">
            {tracked.map((s) => (
              <p key={s.id} className="text-xs text-muted">
                <span className="font-bold text-ink">{s.name}:</span>{" "}
                {s.impact.other.map((o) => `${o.label} ${o.value}`).join(" · ")}
                {s.impact.waterSavedM3 > 0 ? ` · Water saved ${formatM3(s.impact.waterSavedM3)} / yr (target)` : ""}
              </p>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-5">
        <p className="text-sm text-muted">
          Annual loss still at stake across all monitored sites:{" "}
          <span className="tabular font-extrabold text-ink">{formatAED(totals.annualLoss)}</span> (illustrative).
        </p>
        <Link href="/opportunities" className="inline-flex items-center gap-1.5 text-sm font-bold text-sea hover:text-ink">
          View opportunities <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
