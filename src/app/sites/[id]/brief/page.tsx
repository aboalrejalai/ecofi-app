import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DEMO_NOTICE, finance, sites } from "@/data/sites";
import { formatAED, formatM3, getSite, riskTypeMeta, stageLabel } from "@/lib/ecofi";
import { Logo } from "@/components/Logo";
import { PrintButton } from "./PrintButton";

// All sites are prerendered; params are read at the top of the page, so allow a blocking (per-site) shell.
export const instant = false;

export function generateStaticParams() {
  return sites.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/sites/[id]/brief">): Promise<Metadata> {
  const { id } = await params;
  const site = getSite(id);
  if (!site) return { title: "Brief not found" };
  return { title: `Investment brief: ${site.name}` };
}

function Row({ k, v, strong = false }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-sand-200 py-1.5 last:border-0">
      <dt className="text-[12px] text-muted">{k}</dt>
      <dd className={`tabular text-right text-[13px] ${strong ? "font-extrabold text-ink" : "font-semibold text-ink"}`}>{v}</dd>
    </div>
  );
}

function H({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-sea ${className}`}>{children}</h2>;
}

export default async function BriefPage({ params }: PageProps<"/sites/[id]/brief">) {
  const { id } = await params;
  const site = getSite(id);
  if (!site) notFound();

  const f = site.financials;
  const { annualBenefit, paybackMonths } = finance(site);

  return (
    <div className="bg-sand-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <Link href={`/sites/${site.id}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to analysis
        </Link>
        <PrintButton />
      </div>

      <article className="print-sheet mx-auto max-w-[210mm] bg-white px-6 py-8 shadow-xl sm:px-10 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-navy pb-4">
          <div className="rounded-xl bg-navy px-3 py-2">
            <Logo />
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-widest text-gold">Investment brief</p>
            <p className="text-xs text-muted">Illustrative demo · not an offer</p>
          </div>
        </header>

        <section className="mt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
            {site.area}, Al Dhafra · {riskTypeMeta[site.riskType].label} · Stage: {stageLabel[site.stage]}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-ink">{site.solution.title}</h1>
          <p className="mt-1 text-sm font-semibold text-ink">{site.name}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink/80">
            {site.summary} Severity score {site.severity}/100, flagged by {site.detectedBy.join(", ")}.
            {site.riskType === "water_quality" ? " Anomaly detected; field sampling is needed to confirm the pollutant before treatment." : ""}
          </p>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-navy sm:grid-cols-4 print:grid-cols-4 p-3 text-white">
          {[
            ["Project cost", formatAED(f.projectCostAED)],
            ["Annual benefit", formatAED(annualBenefit)],
            ["Payback", `${paybackMonths} months`],
            ["Annual loss today", formatAED(site.annualLossAED)],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-wider text-gold">{k}</p>
              <p className="tabular truncate text-base font-extrabold sm:text-lg">{v}</p>
            </div>
          ))}
        </section>

        <div className="mt-5 grid gap-6 sm:grid-cols-2 print:grid-cols-2">
          <section>
            <H>Financial case (illustrative)</H>
            <dl>
              <Row k="Losses avoided per year" v={formatAED(f.avoidedLossAED)} />
              <Row k={`Revenue per year (${f.revenueSource.toLowerCase()})`} v={formatAED(f.revenueAED)} />
              <Row k="Operation and maintenance per year" v={`− ${formatAED(f.omCostAED)}`} />
              <Row k="Annual benefit" v={formatAED(annualBenefit)} strong />
              <Row k="Project cost (one-off)" v={formatAED(f.projectCostAED)} />
              <Row k="Simple payback" v={`${paybackMonths} months`} strong />
              <Row k="Loss growth if ignored" v={`${site.lossGrowthPct}% per year`} />
              {site.impact.waterSavedM3 > 0 && <Row k="Water saved per year" v={formatM3(site.impact.waterSavedM3)} />}
            </dl>
          </section>
          <section>
            <H>Loss if nothing is done (per year)</H>
            <dl>
              {site.lossBreakdown.map((l) => (
                <Row key={l.label} k={l.label} v={formatAED(l.aed)} />
              ))}
              <Row k="Total annual loss" v={formatAED(site.annualLossAED)} strong />
            </dl>
            <H className="mt-4">Expected impact</H>
            <dl>
              {site.impact.other.map((o) => (
                <Row key={o.label} k={o.label} v={o.value} />
              ))}
            </dl>
          </section>
        </div>

        <section className="mt-5">
          <H>Solution · {site.solution.timelineMonths}-month delivery</H>
          <ol className="grid gap-1.5 text-[13px] text-ink sm:grid-cols-2 print:grid-cols-2">
            {site.solution.steps.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="tabular font-extrabold text-sea">{i + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[12px] text-muted">Technologies: {site.solution.technology.join(" · ")}</p>
        </section>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            ["Government", "Lower future costs and protected resources"],
            ["Company", "A qualified project to deliver"],
            ["Investor", "Measurable financial and environmental return"],
          ].map(([who, what]) => (
            <div key={who} className="rounded-lg border border-sand-200 bg-sand-50 p-2.5">
              <p className="text-[12px] font-extrabold text-ink">{who}</p>
              <p className="text-[11px] text-muted">{what}</p>
            </div>
          ))}
        </section>

        <section className="mt-5">
          <H>Potential partners (not confirmed)</H>
          <ul className="grid gap-x-6 gap-y-1 text-[12px] sm:grid-cols-2 print:grid-cols-2">
            {site.partners.map((p) => (
              <li key={p.name} className="flex flex-col">
                <span className="font-bold text-ink">
                  {p.name} <span className="font-semibold text-muted">({p.kind === "government" ? "Government" : "Company"})</span>
                </span>
                <span className="text-muted">{p.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-6 border-t border-sand-200 pt-3 text-[10.5px] leading-relaxed text-muted">
          <p>
            {DEMO_NOTICE} Simplified financials: annual benefit = avoided loss + revenue − O&amp;M; excludes financing, taxes
            and risk, and avoids double-counting.
          </p>
          <p className="mt-1 font-semibold text-ink/70">
            ECOFI · Environment Al Dhafra · Built for the Tatweer Hackathon 2026 · Track 1: Environment
          </p>
        </footer>
      </article>
    </div>
  );
}
