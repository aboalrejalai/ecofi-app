import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calculator,
  ChartLine,
  Droplets,
  FileText,
  Landmark,
  Lightbulb,
  MapPin,
  Radar,
  Recycle,
  Satellite,
  ShieldCheck,
  Sprout,
  TriangleAlert,
  Waves,
} from "lucide-react";
import { finance, sites, type Partner } from "@/data/sites";
import { formatAED, formatM3, getSite, totals } from "@/lib/ecofi";
import { Card, IllustrativeTag, KpiTile, PartnerChips, SeverityBadge } from "@/components/ui";

const loop = [
  { icon: Radar, title: "Detect", text: "Satellites, sensors and field reports; AI flags pollution or resource degradation early." },
  { icon: Calculator, title: "Estimate loss", text: "The cost if the problem continues: water damage, fisheries, future treatment, lower production." },
  { icon: Lightbulb, title: "Generate solution", text: "The right technology, competent entities and capable companies, with cost and return." },
  { icon: Briefcase, title: "Investment opportunity", text: "A project ready for evaluation, funding or contracting." },
  { icon: ChartLine, title: "Track impact", text: "Pollution reduced, losses avoided, revenue and environmental impact, verified." },
];

const problems = [
  { icon: Sprout, title: "Farm water and soil salinity", text: "Rising salinity in irrigation water and soil degrades date palms and farmland." },
  { icon: Waves, title: "Water pollution", text: "Turbidity and chlorophyll anomalies along the coast threaten fisheries and habitats." },
  { icon: Recycle, title: "Beach waste", text: "Plastic and mixed waste accumulate on shorelines and camping areas." },
];

const revenue = [
  { icon: Landmark, title: "Government subscription", text: "Annual subscription for monitoring, prediction and risk management." },
  { icon: FileText, title: "Feasibility studies", text: "Environmental and economic feasibility study fees." },
  { icon: Briefcase, title: "Project management", text: "Project management and KPI monitoring fees." },
  { icon: BadgeCheck, title: "Company access", text: "Company subscriptions to access qualified project opportunities." },
  { icon: ShieldCheck, title: "Impact verification", text: "Impact measurement and savings verification services." },
];

function allPartners(): Partner[] {
  const seen = new Map<string, Partner>();
  for (const s of sites) for (const p of s.partners) if (!seen.has(p.name)) seen.set(p.name, p);
  return [...seen.values()].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "government" ? -1 : 1));
}

export default function Home() {
  const liwa = getSite("liwa-oasis")!;
  const liwaFin = finance(liwa);
  const partners = allPartners();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ink via-navy to-sea text-white">
        <div className="bg-grid-dark absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-soft">
              ECOFI · Environment Al Dhafra
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Turning environmental losses into investment opportunities
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-sand-200/85 sm:text-lg">
              An AI environmental-intelligence platform that detects risks to Al Dhafra&apos;s water and nature early,
              estimates the financial loss, generates a treatment solution and turns it into an investment-ready project
              linking government, qualified companies and investors, then tracks the impact.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/platform"
                className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal/20 transition-colors hover:bg-sea-2"
              >
                Open the platform <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sites/liwa-oasis"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Walk through Liwa Oasis
              </Link>
            </div>
          </div>

          {/* Signal-to-opportunity preview */}
          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-soft/80">Live case · {liwa.area}</p>
                  <p className="mt-1 text-lg font-extrabold">{liwa.name}</p>
                </div>
                <SeverityBadge score={liwa.severity} />
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-sand-200/80">
                <Satellite className="h-4 w-4 text-teal-soft" aria-hidden="true" />
                {liwa.detectedBy.join(" · ")}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-risk/15 p-3 ring-1 ring-risk/30">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f6b8ad]">Annual loss if ignored</p>
                  <p className="tabular mt-1 text-2xl font-extrabold">{formatAED(liwa.annualLossAED)}</p>
                </div>
                <div className="rounded-xl bg-palm/20 p-3 ring-1 ring-palm/40">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b9e2c2]">Annual benefit with project</p>
                  <p className="tabular mt-1 text-2xl font-extrabold">{formatAED(liwaFin.annualBenefit)}</p>
                </div>
                <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sand-200/70">Project cost</p>
                  <p className="tabular mt-1 text-xl font-extrabold">{formatAED(liwa.financials.projectCostAED)}</p>
                </div>
                <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sand-200/70">Payback</p>
                  <p className="tabular mt-1 text-xl font-extrabold">{liwaFin.paybackMonths} months</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <IllustrativeTag />
                <Link href="/sites/liwa-oasis" className="text-xs font-bold text-teal-soft hover:text-white">
                  Open analysis
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Loop strip */}
      <section className="border-b border-sand-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">The ECOFI loop</p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {loop.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-sand-200 bg-sand-50 p-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-teal-soft">
                    <s.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="tabular text-xs font-bold text-sand-500">0{i + 1}</span>
                  {i < loop.length - 1 && (
                    <ArrowRight className="ml-auto hidden h-4 w-4 text-sand-300 lg:block" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-3 font-extrabold text-ink">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* KPIs */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Al Dhafra at a glance</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">What the platform sees today</h2>
          </div>
          <IllustrativeTag label="Demo data" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <KpiTile icon={TriangleAlert} tone="risk" label="Risks detected" value={String(totals.risksDetected)} sub={`${totals.critical} critical sites`} />
          <KpiTile icon={Calculator} tone="amber" label="Annual loss at stake" value={formatAED(totals.annualLoss)} sub="If nothing is done" illustrative />
          <KpiTile icon={Briefcase} tone="sea" label="Opportunities" value={String(totals.opportunitiesCreated)} sub={`Investment-ready, of ${sites.length} in pipeline`} />
          <KpiTile icon={Droplets} tone="palm" label="Water-saving potential" value={formatM3(totals.waterPotential)} sub="Per year, across projects" illustrative />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">How it works</p>
          <h2 className="mt-1 max-w-3xl text-2xl font-extrabold tracking-tight sm:text-3xl">
            From an early signal to a funded, measurable project
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Card className="p-6">
              <Satellite className="h-6 w-6 text-sea" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-extrabold">1. Watch the region</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sentinel-2 indices, high-resolution imagery, groundwater and coastal sensors, and field reports are fused
                into one map of Al Dhafra. Anomalies are scored 0 to 100 for severity.
              </p>
            </Card>
            <Card className="p-6">
              <Calculator className="h-6 w-6 text-sea" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-extrabold">2. Put a price on inaction</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Each risk gets an annual loss estimate and a growth rate, so decision makers see the cost of waiting,
                then a treatment programme with cost, return and payback.
              </p>
            </Card>
            <Card className="p-6">
              <Briefcase className="h-6 w-6 text-sea" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-extrabold">3. Match, deliver, verify</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The project becomes an investment-opportunity card for government, qualified companies and investors.
                After delivery, ECOFI tracks indicators and verifies losses avoided.
              </p>
            </Card>
          </div>

          <h3 className="mt-12 text-sm font-bold uppercase tracking-[0.18em] text-muted">What it protects first</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {problems.map((p) => (
              <div key={p.title} className="flex gap-3 rounded-2xl border border-sand-200 bg-sand-50 p-5">
                <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-palm" aria-hidden="true" />
                <div>
                  <p className="font-extrabold">{p.title}</p>
                  <p className="mt-1 text-sm text-muted">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business model */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Business model</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              ECOFI is a technology company, not a treatment company
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              ECOFI buys no equipment and does not run treatment plants. It earns through clear, transparent service
              contracts: no selling of sensitive government data and no unapproved commissions.
            </p>
            <div className="mt-6 rounded-2xl border border-sand-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-extrabold">Worked example · Liwa</p>
                <IllustrativeTag />
              </div>
              <dl className="tabular mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Losses avoided / yr</dt><dd className="font-bold">{formatAED(liwa.financials.avoidedLossAED)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">+ Revenue / yr</dt><dd className="font-bold">{formatAED(liwa.financials.revenueAED)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">− O&amp;M / yr</dt><dd className="font-bold">{formatAED(liwa.financials.omCostAED)}</dd></div>
                <div className="flex justify-between border-t border-sand-200 pt-1.5"><dt className="font-bold">Annual benefit</dt><dd className="font-extrabold text-palm">{formatAED(liwaFin.annualBenefit)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Project cost {formatAED(liwa.financials.projectCostAED)}</dt><dd className="font-extrabold">≈ {liwaFin.paybackMonths}-month payback</dd></div>
              </dl>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {revenue.map((r, i) => (
              <Card key={r.title} className={`p-5 ${i === 0 ? "sm:col-span-2" : ""}`}>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-soft text-sea">
                    <r.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <p className="font-extrabold">{r.title}</p>
                </div>
                <p className="mt-2 text-sm text-muted">{r.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="border-y border-sand-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Potential partners</p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Government entities and qualified companies</h2>
            </div>
            <p className="text-xs font-semibold text-muted">Named in the concept as potential partners. Not confirmed.</p>
          </div>
          <div className="mt-5">
            <PartnerChips partners={partners} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy to-sea p-8 text-white sm:p-12">
          <div className="bg-grid-dark absolute inset-0" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-soft">
                <MapPin className="h-4 w-4" aria-hidden="true" /> {sites.length} monitored sites across Al Dhafra
              </p>
              <p className="mt-3 text-2xl font-extrabold leading-snug sm:text-3xl">
                We don&apos;t just detect environmental damage. We turn environmental challenges into investment
                opportunities.
              </p>
            </div>
            <Link
              href="/platform"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-navy transition-colors hover:bg-sand-100"
            >
              Open the platform <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
