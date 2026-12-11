import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Calculator,
  CircleAlert,
  Lightbulb,
  Radar,
  Satellite,
  ShieldAlert,
  ShieldCheck,
  Target,
} from "lucide-react";
import { sites } from "@/data/sites";
import { formatAED, getSite, riskTypeMeta, stageLabel } from "@/lib/ecofi";
import { Card, IllustrativeTag, SectionStep, SeverityBadge, SeverityRing, StageBadge, StageProgress } from "@/components/ui";
import { LossDonut, ProjectionChart, TrendChart } from "@/components/charts";
import { SiteLocator } from "@/components/SiteLocator";
import { SolutionGenerator } from "@/components/SolutionGenerator";
import { InvestmentCard } from "@/components/OpportunityCard";

// All sites are prerendered; params are read at the top of the page, so allow a blocking (per-site) shell.
export const instant = false;

export function generateStaticParams() {
  return sites.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/sites/[id]">): Promise<Metadata> {
  const { id } = await params;
  const site = getSite(id);
  if (!site) return { title: "Site not found" };
  return {
    title: `${site.name} analysis`,
    description: `${site.riskLabel} at ${site.name}, Al Dhafra: detection, risk, loss estimate, solution and investment opportunity (demo data).`,
  };
}

const statusStyle = {
  critical: { bar: "bg-risk", text: "text-risk", label: "Critical" },
  warning: { bar: "bg-amber", text: "text-gold-ink", label: "Warning" },
  normal: { bar: "bg-teal", text: "text-sea", label: "Normal" },
} as const;

export default async function SitePage({ params }: PageProps<"/sites/[id]">) {
  const { id } = await params;
  const site = getSite(id);
  if (!site) notFound();

  const isWater = site.riskType === "water_quality";

  return (
    <div>
      {/* Header */}
      <section className="border-b border-sand-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
          <Link href="/platform" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to map
          </Link>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-gold">
                Site analysis · {site.area}, Al Dhafra
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{site.name}</h1>
              <p className="mt-1 text-sm text-muted">{site.riskLabel}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge score={site.severity} />
              <StageBadge stage={site.stage} />
            </div>
          </div>
          <div className="mt-6">
            <StageProgress stage={site.stage} />
          </div>
          <nav aria-label="Analysis steps" className="mt-5 flex gap-2 overflow-x-auto text-xs font-bold">
            {[
              ["#detection", "1 Detection"],
              ["#risk", "2 Risk analysis"],
              ["#loss", "3 Loss estimate"],
              ["#solution", "4 Solution"],
              ["#opportunity", "5 Investment opportunity"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="whitespace-nowrap rounded-full border border-sand-200 px-3 py-1.5 text-ink hover:bg-sand-50">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6">
        {/* 1. Detection */}
        <section className="space-y-5">
          <SectionStep n={1} id="detection" title="Detection" icon={Radar} />
          <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              <Card className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Flagged by</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {site.detectedBy.map((d) => (
                    <li key={d} className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-2.5 py-1 text-xs font-bold text-sand-100">
                      <Satellite className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" /> {d}
                    </li>
                  ))}
                </ul>
                {isWater && (
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-soft px-3 py-2 text-sm font-medium text-gold-ink">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    Anomaly detected, field sampling needed to confirm the type and source of any pollutant. No source is
                    attributed.
                  </p>
                )}
              </Card>
              <div className="grid gap-3 sm:grid-cols-2">
                {site.indicators.map((ind) => {
                  const st = statusStyle[ind.status];
                  return (
                    <Card key={ind.label} className="relative overflow-hidden p-4">
                      <span className={`absolute inset-y-0 left-0 w-1 ${st.bar}`} aria-hidden="true" />
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-muted">{ind.label}</p>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${st.text}`}>{st.label}</span>
                      </div>
                      <p className="tabular mt-1 text-2xl font-extrabold text-ink">{ind.value}</p>
                      <p className={`mt-0.5 text-xs font-semibold ${st.text}`}>{ind.change}</p>
                    </Card>
                  );
                })}
              </div>
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-ink">{site.trendLabel}, last 12 months</p>
                  <IllustrativeTag label="Demo data" />
                </div>
                <div className="mt-3">
                  <TrendChart site={site} />
                </div>
              </Card>
            </div>
            <Card className="h-fit p-5">
              <p className="mb-3 text-sm font-extrabold text-ink">Location</p>
              <SiteLocator site={site} />
            </Card>
          </div>
        </section>

        {/* 2. Risk analysis */}
        <section className="space-y-5">
          <SectionStep n={2} id="risk" title="Risk analysis" icon={ShieldAlert} />
          <Card className="grid gap-6 p-6 md:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center gap-2">
              <SeverityRing score={site.severity} />
              <p className="text-xs font-semibold text-muted">Severity score (0–100)</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-palm">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> What is protected
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink">{riskTypeMeta[site.riskType].protects}</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-risk">
                  <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" /> What threatens it
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink">{site.riskLabel}</p>
                <p className="mt-1 text-sm text-muted">{site.summary}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Risk category</p>
                <p className="mt-1.5 text-sm font-semibold text-ink">{riskTypeMeta[site.riskType].label}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Trajectory if ignored</p>
                <p className="mt-1.5 text-sm font-semibold text-ink">
                  Loss grows about {site.lossGrowthPct}% per year · current stage: {stageLabel[site.stage]}
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* 3. Loss estimate */}
        <section className="space-y-5">
          <SectionStep n={3} id="loss" title="Loss estimate" icon={Calculator} aside={<IllustrativeTag />} />
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <Card className="p-5">
              <p className="text-sm font-extrabold text-ink">Annual loss breakdown</p>
              <p className="text-xs text-muted">Yearly loss or cost if nothing is done</p>
              <div className="mt-4">
                <LossDonut site={site} />
              </div>
            </Card>
            <Card className="p-5">
              <p className="text-sm font-extrabold text-ink">Cost of inaction vs with ECOFI project</p>
              <p className="text-xs text-muted">Cumulative, in AED. Move the slider to change the horizon.</p>
              <div className="mt-4">
                <ProjectionChart site={site} />
              </div>
            </Card>
          </div>
        </section>

        {/* 4. Solution */}
        <section className="space-y-5">
          <SectionStep n={4} id="solution" title="Solution" icon={Lightbulb} />
          <SolutionGenerator site={site} />
          {site.tracking && (
            <Card className="flex flex-wrap items-center gap-4 p-5">
              <Target className="h-5 w-5 text-palm" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-ink">Evidence the solution reduces harm · {site.tracking.indicator}</p>
                <p className="tabular text-sm text-muted">
                  Before {site.tracking.before} → now {site.tracking.current} → target {site.tracking.target}
                </p>
              </div>
              <IllustrativeTag label="Demo tracking" />
            </Card>
          )}
        </section>

        {/* 5. Investment opportunity */}
        <section className="space-y-5">
          <SectionStep n={5} id="opportunity" title="Investment opportunity" icon={Briefcase} />
          <InvestmentCard site={site} />
          <p className="text-xs text-muted">
            Figures are illustrative demo values. Annual loss today: {formatAED(site.annualLossAED)}. Organizations listed are
            potential partners, not confirmed.
          </p>
        </section>
      </div>
    </div>
  );
}
