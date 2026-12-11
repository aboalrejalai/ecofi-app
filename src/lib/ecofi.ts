import { finance, impactSeries, sites, type RiskType, type Site, type Stage } from "@/data/sites";

// ---------- Formatting (locale-independent, so server and client render the same text) ----------

function trimZero(n: string) {
  return n.endsWith(".0") ? n.slice(0, -2) : n;
}

/** AED 3.0M / AED 600K / AED 950 */
export function formatAED(value: number, opts: { keepDecimal?: boolean } = {}): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  if (abs >= 1_000_000) {
    const m = (abs / 1_000_000).toFixed(1);
    return `${sign}AED ${opts.keepDecimal === false ? trimZero(m) : m}M`;
  }
  if (abs >= 1_000) return `${sign}AED ${Math.round(abs / 1_000)}K`;
  return `${sign}AED ${Math.round(abs)}`;
}

/** Short number without currency: 3.0M / 600K */
export function formatShort(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)}K`;
  return `${Math.round(value)}`;
}

/** 1,800,000 style grouping */
export function formatInt(value: number): string {
  const s = Math.round(Math.abs(value)).toString();
  const grouped = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return value < 0 ? `−${grouped}` : grouped;
}

export function formatM3(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M m³`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K m³`;
  return `${value} m³`;
}

// ---------- Severity ----------

export type SeverityLevel = "critical" | "elevated" | "watch";

export function severityLevel(score: number): SeverityLevel {
  if (score >= 70) return "critical";
  if (score >= 50) return "elevated";
  return "watch";
}

export const severityMeta: Record<SeverityLevel, { label: string; color: string; soft: string; text: string }> = {
  critical: { label: "Critical", color: "#C26A3C", soft: "#F8E6DC", text: "#8E4520" },
  elevated: { label: "Elevated", color: "#ECA336", soft: "#FCF1DC", text: "#8A5A0C" },
  watch: { label: "Watch", color: "#20B5E0", soft: "#E2F5FB", text: "#0B6F93" },
};

export function severityColor(score: number) {
  return severityMeta[severityLevel(score)].color;
}

// ---------- Risk types ----------

export const riskTypeMeta: Record<RiskType, { label: string; short: string; protects: string }> = {
  salinity: {
    label: "Soil & water salinity",
    short: "Salinity",
    protects: "Farmland, date palms and the groundwater that irrigates them",
  },
  water_quality: {
    label: "Water quality",
    short: "Water quality",
    protects: "Coastal and marine water, fisheries and sensitive habitats",
  },
  beach_waste: {
    label: "Beach waste",
    short: "Beach waste",
    protects: "Public shorelines, marine life and coastal tourism",
  },
};

export const riskTypes: RiskType[] = ["salinity", "water_quality", "beach_waste"];

// ---------- Stages ----------

export const stageOrder: Stage[] = ["detected", "analyzed", "solution", "opportunity", "in_delivery", "impact_tracked"];

export const stageLabel: Record<Stage, string> = {
  detected: "Detected",
  analyzed: "Analyzed",
  solution: "Solution",
  opportunity: "Opportunity",
  in_delivery: "In delivery",
  impact_tracked: "Impact tracked",
};

export function stageIndex(stage: Stage) {
  return stageOrder.indexOf(stage);
}

export function isOpportunityCreated(s: Site) {
  return stageIndex(s.stage) >= stageIndex("opportunity");
}

// ---------- Lookups & aggregates ----------

export function getSite(id: string): Site | undefined {
  return sites.find((s) => s.id === id);
}

export function sitesBySeverity(list: Site[] = sites) {
  return [...list].sort((a, b) => b.severity - a.severity);
}

export const totals = (() => {
  const annualLoss = sites.reduce((a, s) => a + s.annualLossAED, 0);
  const waterPotential = sites.reduce((a, s) => a + s.impact.waterSavedM3, 0);
  const projectCost = sites.reduce((a, s) => a + s.financials.projectCostAED, 0);
  const annualBenefit = sites.reduce((a, s) => a + finance(s).annualBenefit, 0);
  const avoidedLoss = sites.reduce((a, s) => a + s.financials.avoidedLossAED, 0);
  const critical = sites.filter((s) => s.severity >= 70).length;
  const opportunitiesCreated = sites.filter(isOpportunityCreated).length;
  const lossesAvoidedToDate = impactSeries.lossesAvoidedAED[impactSeries.lossesAvoidedAED.length - 1];
  const waterSavedToDate = impactSeries.waterSavedM3[impactSeries.waterSavedM3.length - 1];
  return {
    risksDetected: sites.length,
    annualLoss,
    waterPotential,
    projectCost,
    annualBenefit,
    avoidedLoss,
    critical,
    opportunitiesCreated,
    lossesAvoidedToDate,
    waterSavedToDate,
  };
})();

// ---------- Projection (cost of inaction vs with ECOFI project) ----------

export interface ProjectionPoint {
  year: string;
  inaction: number;
  withProject: number;
}

/**
 * Cumulative cost over `years`.
 * Inaction: annual loss grows by lossGrowthPct each year.
 * With project: project cost up front, then the residual loss (annual loss minus avoided loss,
 * growing at the same rate) plus O&M, minus revenue. Simplified: no financing, taxes or risk.
 */
export function projection(site: Site, years: number): ProjectionPoint[] {
  const g = site.lossGrowthPct / 100;
  const f = site.financials;
  const residual0 = Math.max(site.annualLossAED - f.avoidedLossAED, 0);
  const points: ProjectionPoint[] = [{ year: "Now", inaction: 0, withProject: f.projectCostAED }];
  let inaction = 0;
  let withProject = f.projectCostAED;
  for (let k = 1; k <= years; k++) {
    const factor = Math.pow(1 + g, k - 1);
    inaction += site.annualLossAED * factor;
    withProject += residual0 * factor + f.omCostAED - f.revenueAED;
    points.push({ year: `Y${k}`, inaction: Math.round(inaction), withProject: Math.round(withProject) });
  }
  return points;
}

// ---------- Solution payload (shared by API route and client) ----------

export interface SolutionPayload {
  siteId: string;
  source: "engine" | "ai";
  model?: string;
  solution: Site["solution"];
  rationale: string;
  partners: Site["partners"];
}

export function engineRationale(site: Site): string {
  const f = finance(site);
  const lead = site.indicators[0];
  return (
    `Flagged by ${site.detectedBy.join(", ")}, the key signal at ${site.name} is ${lead.label}: ${lead.value} (${lead.change}). ` +
    `If nothing is done, the illustrative annual loss of ${formatAED(site.annualLossAED)} grows about ${site.lossGrowthPct}% a year. ` +
    `The proposed ${site.solution.timelineMonths}-month programme targets the main loss drivers ` +
    `(${site.lossBreakdown.map((l) => l.label.toLowerCase()).join(", ")}), ` +
    `avoiding about ${formatAED(site.financials.avoidedLossAED)} a year for a ${formatAED(site.financials.projectCostAED)} project, ` +
    `with an estimated payback of ${f.paybackMonths} months.` +
    (site.riskType === "water_quality" ? " The anomaly must first be confirmed by field sampling before a treatment is chosen." : "")
  );
}

export function engineSolution(site: Site): SolutionPayload {
  return {
    siteId: site.id,
    source: "engine",
    solution: site.solution,
    rationale: engineRationale(site),
    partners: site.partners,
  };
}
