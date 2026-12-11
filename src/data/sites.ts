// ECOFI demo dataset — shared by the MVP app and the pitch deck.
// ALL figures are ILLUSTRATIVE demo values (not real measurements or real losses in Al Dhafra).
// The Liwa financial case is the worked example from the team's concept file.
// Companies and entities are POTENTIAL partners named in the concept, not confirmed participants.

export type RiskType = "salinity" | "water_quality" | "beach_waste";
export type Stage = "detected" | "analyzed" | "solution" | "opportunity" | "in_delivery" | "impact_tracked";

export interface Indicator { label: string; value: string; change: string; status: "critical" | "warning" | "normal"; }
export interface Partner { name: string; role: string; kind: "government" | "company"; }
export interface Site {
  id: string;
  name: string;
  area: string;
  lat: number; lng: number;
  riskType: RiskType;
  riskLabel: string;
  severity: number;           // 0-100 risk score
  stage: Stage;
  detectedBy: string[];       // data sources that flagged it
  summary: string;
  indicators: Indicator[];
  trend: number[];            // 12 monthly values of the main indicator (oldest -> newest)
  trendLabel: string;
  lossBreakdown: { label: string; aed: number }[]; // sums to annualLossAED
  annualLossAED: number;      // current yearly loss / cost if nothing is done
  lossGrowthPct: number;      // yearly growth of loss if ignored
  solution: { title: string; steps: string[]; technology: string[]; timelineMonths: number };
  financials: { projectCostAED: number; avoidedLossAED: number; revenueAED: number; omCostAED: number; revenueSource: string };
  impact: { waterSavedM3: number; other: { label: string; value: string }[] };
  partners: Partner[];
  tracking?: { indicator: string; before: string; target: string; current: string; progressPct: number }; // demo impact-tracking targets
}

const P = {
  ead: { name: "Environment Agency – Abu Dhabi", role: "Environmental data, monitoring and risk assessment", kind: "government" },
  muni: { name: "Al Dhafra Region Municipality", role: "Municipal services, irrigation improvement, land restoration", kind: "government" },
  doe: { name: "Department of Energy – Abu Dhabi", role: "Water and energy system, resource efficiency", kind: "government" },
  tadweer: { name: "Tadweer – Abu Dhabi Waste Management", role: "Waste collection, recycling, resource recovery", kind: "government" },
  taqa: { name: "TAQA Water Solutions", role: "Wastewater treatment and treated-water reuse", kind: "company" },
  metito: { name: "Metito", role: "Water treatment and desalination technology", kind: "company" },
  veolia: { name: "Veolia", role: "Water, waste and resource recovery services", kind: "company" },
  aquom: { name: "Aquom", role: "Water treatment and site restoration", kind: "company" },
  betco: { name: "BETCO Sustainable Biosolutions", role: "Biological solutions for water, ponds and soil", kind: "company" },
  transgulf: { name: "Trans Gulf FZCO", role: "Remediation of contaminated soil and groundwater", kind: "company" },
  alpha: { name: "Alpha Environmental Solutions", role: "Water-body restoration and water-quality monitoring", kind: "company" },
} satisfies Record<string, Partner>;

export const sites: Site[] = [
  {
    id: "liwa-oasis", name: "Liwa Oasis Farms", area: "Liwa", lat: 23.14, lng: 53.79,
    riskType: "salinity", riskLabel: "Soil & groundwater salinity", severity: 82, stage: "in_delivery",
    detectedBy: ["Sentinel-2 vegetation index", "Groundwater EC sensors", "Farmer field reports"],
    summary: "Rising salinity in irrigation water and soil is degrading date-palm farms. Vegetation health has dropped sharply over 24 months.",
    indicators: [
      { label: "Irrigation water salinity (EC)", value: "14.2 dS/m", change: "+38% in 24 months", status: "critical" },
      { label: "Soil salinity (ECe)", value: "16.8 dS/m", change: "+29% in 24 months", status: "critical" },
      { label: "Vegetation health (NDVI)", value: "0.31", change: "−22% vs 2024", status: "warning" },
      { label: "Farms in risk zone", value: "240", change: "+65 this year", status: "warning" },
    ],
    trend: [10.3, 10.6, 10.9, 11.3, 11.6, 12.0, 12.4, 12.7, 13.1, 13.5, 13.9, 14.2], trendLabel: "Irrigation water EC (dS/m)",
    lossBreakdown: [
      { label: "Date yield decline", aed: 2_600_000 },
      { label: "Extra water pumping & desalination", aed: 1_300_000 },
      { label: "Soil restoration needed later", aed: 1_100_000 },
    ],
    annualLossAED: 5_000_000, lossGrowthPct: 18,
    solution: {
      title: "Smart irrigation + treated-water reuse + soil remediation",
      steps: [
        "Field verification: soil and water sampling across the 240 at-risk farms",
        "Install subsurface drip irrigation with soil-moisture and EC sensors",
        "Blend in treated water to cut groundwater extraction",
        "Leaching and gypsum / biological soil amendment on the worst plots",
        "Continuous monitoring: satellite NDVI + sensor network",
      ],
      technology: ["Subsurface drip irrigation", "IoT soil EC sensors", "Treated-water reuse", "Biological soil amendment"],
      timelineMonths: 9,
    },
    financials: { projectCostAED: 3_000_000, avoidedLossAED: 3_000_000, revenueAED: 1_200_000, omCostAED: 600_000, revenueSource: "Treated-water supply and irrigation service fees" },
    impact: { waterSavedM3: 1_800_000, other: [{ label: "Farms protected", value: "240" }, { label: "Salinity reduction target", value: "−30%" }] },
    partners: [P.muni, P.ead, P.doe, P.taqa, P.metito, P.betco],
    tracking: { indicator: "Irrigation water salinity (EC)", before: "14.2 dS/m", target: "9.9 dS/m (−30%)", current: "12.9 dS/m", progressPct: 30 },
  },
  {
    id: "madinat-zayed", name: "Madinat Zayed Farm Belt", area: "Madinat Zayed", lat: 23.68, lng: 53.70,
    riskType: "salinity", riskLabel: "Groundwater salinity", severity: 64, stage: "opportunity",
    detectedBy: ["Groundwater EC sensors", "Sentinel-2 vegetation index"],
    summary: "Groundwater salinity is climbing in wells that feed vegetable and fodder farms.",
    indicators: [
      { label: "Well water salinity (EC)", value: "11.6 dS/m", change: "+24% in 24 months", status: "warning" },
      { label: "Vegetation health (NDVI)", value: "0.38", change: "−14% vs 2024", status: "warning" },
      { label: "Wells monitored", value: "86", change: "31 above threshold", status: "warning" },
    ],
    trend: [9.0, 9.2, 9.4, 9.6, 9.8, 10.1, 10.3, 10.6, 10.9, 11.1, 11.4, 11.6], trendLabel: "Well water EC (dS/m)",
    lossBreakdown: [
      { label: "Crop yield decline", aed: 1_500_000 },
      { label: "Extra pumping & water purchase", aed: 800_000 },
      { label: "Future soil restoration", aed: 500_000 },
    ],
    annualLossAED: 2_800_000, lossGrowthPct: 14,
    solution: {
      title: "Smart irrigation and managed well use",
      steps: ["Map well salinity and rotate extraction", "Smart drip irrigation with EC sensors", "Treated-water blending for fodder crops", "Quarterly monitoring report"],
      technology: ["Smart drip irrigation", "Well EC telemetry", "Treated-water blending"],
      timelineMonths: 7,
    },
    financials: { projectCostAED: 1_900_000, avoidedLossAED: 1_700_000, revenueAED: 500_000, omCostAED: 300_000, revenueSource: "Irrigation service fees" },
    impact: { waterSavedM3: 950_000, other: [{ label: "Wells protected", value: "86" }] },
    partners: [P.muni, P.doe, P.metito, P.taqa],
  },
  {
    id: "ghayathi", name: "Ghayathi Farms", area: "Ghayathi", lat: 23.84, lng: 52.81,
    riskType: "salinity", riskLabel: "Soil salinity", severity: 47, stage: "analyzed",
    detectedBy: ["Sentinel-2 salinity index"],
    summary: "Early signs of salt build-up in soil on the western farm cluster.",
    indicators: [
      { label: "Soil salinity index", value: "0.42", change: "+11% in 12 months", status: "warning" },
      { label: "Vegetation health (NDVI)", value: "0.44", change: "−6% vs 2024", status: "normal" },
    ],
    trend: [0.37, 0.37, 0.38, 0.38, 0.39, 0.39, 0.4, 0.4, 0.41, 0.41, 0.42, 0.42], trendLabel: "Soil salinity index",
    lossBreakdown: [{ label: "Crop yield decline", aed: 900_000 }, { label: "Future soil restoration", aed: 700_000 }],
    annualLossAED: 1_600_000, lossGrowthPct: 12,
    solution: {
      title: "Early soil treatment and irrigation scheduling",
      steps: ["Soil sampling on flagged plots", "Leaching schedule and biological amendment", "Sensor-based irrigation scheduling"],
      technology: ["Biological soil amendment", "Irrigation scheduling"],
      timelineMonths: 5,
    },
    financials: { projectCostAED: 1_200_000, avoidedLossAED: 900_000, revenueAED: 300_000, omCostAED: 200_000, revenueSource: "Soil-health service contracts" },
    impact: { waterSavedM3: 420_000, other: [{ label: "Hectares treated", value: "310" }] },
    partners: [P.muni, P.betco, P.transgulf],
  },
  {
    id: "ruwais-coast", name: "Ruwais Coastal Waters", area: "Ruwais", lat: 24.14, lng: 52.70,
    riskType: "water_quality", riskLabel: "Water quality anomaly", severity: 76, stage: "opportunity",
    detectedBy: ["Sentinel-2 turbidity & chlorophyll-a", "Coastal water sensors"],
    summary: "Unusual turbidity and chlorophyll-a levels detected along the coast. Field sampling is needed to confirm the type of pollutant.",
    indicators: [
      { label: "Turbidity", value: "18.5 NTU", change: "3.1× seasonal baseline", status: "critical" },
      { label: "Chlorophyll-a", value: "9.2 mg/m³", change: "+140% vs baseline", status: "critical" },
      { label: "Dissolved oxygen", value: "4.6 mg/L", change: "−18%", status: "warning" },
    ],
    trend: [6.1, 5.9, 6.4, 6.8, 7.5, 8.2, 9.6, 11.4, 13.0, 15.2, 17.1, 18.5], trendLabel: "Turbidity (NTU)",
    lossBreakdown: [
      { label: "Fisheries decline", aed: 1_900_000 },
      { label: "Future clean-up & restoration", aed: 1_500_000 },
      { label: "Coastal activity loss", aed: 800_000 },
    ],
    annualLossAED: 4_200_000, lossGrowthPct: 20,
    solution: {
      title: "Source tracing, treatment and continuous monitoring",
      steps: ["Field sampling to identify pollutant type", "Trace the source along the coastline", "Biological / physical / chemical treatment by pollutant type", "Install monitoring buoys with live alerts"],
      technology: ["Water sampling & lab analysis", "Treatment by pollutant type", "Smart monitoring buoys"],
      timelineMonths: 8,
    },
    financials: { projectCostAED: 2_600_000, avoidedLossAED: 2_400_000, revenueAED: 400_000, omCostAED: 500_000, revenueSource: "Monitoring and reporting service" },
    impact: { waterSavedM3: 0, other: [{ label: "Coastline monitored", value: "18 km" }, { label: "Fishing grounds protected", value: "4" }] },
    partners: [P.ead, P.veolia, P.alpha, P.aquom],
  },
  {
    id: "mirfa-beach", name: "Mirfa Public Beach", area: "Al Mirfa", lat: 24.10, lng: 53.45,
    riskType: "beach_waste", riskLabel: "Beach waste accumulation", severity: 69, stage: "impact_tracked",
    detectedBy: ["High-resolution imagery", "Visitor reports"],
    summary: "Plastic and mixed waste is building up along the shoreline and camping areas.",
    indicators: [
      { label: "Litter density", value: "2.4 items/m²", change: "+60% in a season", status: "critical" },
      { label: "Visitor complaints", value: "48 / month", change: "+35%", status: "warning" },
    ],
    trend: [0.9, 1.0, 1.1, 1.3, 1.5, 1.6, 1.8, 2.0, 2.1, 2.2, 2.3, 2.4], trendLabel: "Litter density (items/m²)",
    lossBreakdown: [{ label: "Tourism & visitor loss", aed: 700_000 }, { label: "Emergency clean-ups", aed: 450_000 }, { label: "Marine-life damage", aed: 250_000 }],
    annualLossAED: 1_400_000, lossGrowthPct: 15,
    solution: {
      title: "Sustainable cleanliness contract with sorting and recycling",
      steps: ["Weekly collection schedule tuned by hotspot map", "On-site sorting stations", "Recycling of recoverable materials", "Monthly litter-density report"],
      technology: ["Hotspot mapping", "Sorting stations", "Recycling"],
      timelineMonths: 3,
    },
    financials: { projectCostAED: 900_000, avoidedLossAED: 800_000, revenueAED: 450_000, omCostAED: 250_000, revenueSource: "Sale of recyclable materials" },
    impact: { waterSavedM3: 0, other: [{ label: "Waste recycled", value: "62%" }, { label: "Shoreline covered", value: "4.5 km" }] },
    partners: [P.tadweer, P.muni, P.veolia],
    tracking: { indicator: "Litter density", before: "2.4 items/m²", target: "0.8 items/m² (−67%)", current: "1.1 items/m²", progressPct: 80 },
  },
  {
    id: "marawah", name: "Marawah Marine Area", area: "Marawah", lat: 24.29, lng: 53.31,
    riskType: "water_quality", riskLabel: "Seagrass water quality", severity: 58, stage: "solution",
    detectedBy: ["Sentinel-2 water colour", "Marine survey reports"],
    summary: "Water clarity over seagrass beds is declining, a risk for the marine habitat.",
    indicators: [
      { label: "Water clarity (Secchi)", value: "3.1 m", change: "−21%", status: "warning" },
      { label: "Seagrass cover", value: "−9%", change: "in 12 months", status: "warning" },
    ],
    trend: [3.9, 3.9, 3.8, 3.7, 3.6, 3.6, 3.5, 3.4, 3.3, 3.3, 3.2, 3.1], trendLabel: "Water clarity (m)",
    lossBreakdown: [{ label: "Fisheries & habitat value", aed: 1_800_000 }, { label: "Future restoration", aed: 1_300_000 }],
    annualLossAED: 3_100_000, lossGrowthPct: 10,
    solution: {
      title: "Habitat water-quality protection",
      steps: ["Survey to confirm cause", "Targeted treatment of runoff sources", "Seagrass restoration pilot", "Live water-quality monitoring"],
      technology: ["Water-quality monitoring", "Seagrass restoration"],
      timelineMonths: 10,
    },
    financials: { projectCostAED: 2_200_000, avoidedLossAED: 1_800_000, revenueAED: 200_000, omCostAED: 400_000, revenueSource: "Monitoring and impact-verification service" },
    impact: { waterSavedM3: 0, other: [{ label: "Seagrass area protected", value: "1,200 ha" }] },
    partners: [P.ead, P.alpha, P.aquom],
  },
  {
    id: "jebel-dhanna", name: "Jebel Dhanna Beach", area: "Jebel Dhanna", lat: 24.18, lng: 52.61,
    riskType: "beach_waste", riskLabel: "Beach waste accumulation", severity: 41, stage: "detected",
    detectedBy: ["High-resolution imagery"],
    summary: "Waste hotspots forming near camping and picnic areas.",
    indicators: [{ label: "Litter density", value: "1.1 items/m²", change: "+25%", status: "warning" }],
    trend: [0.7, 0.7, 0.75, 0.8, 0.8, 0.85, 0.9, 0.95, 1.0, 1.0, 1.05, 1.1], trendLabel: "Litter density (items/m²)",
    lossBreakdown: [{ label: "Tourism & visitor loss", aed: 500_000 }, { label: "Clean-up costs", aed: 400_000 }],
    annualLossAED: 900_000, lossGrowthPct: 12,
    solution: { title: "Hotspot-based cleaning and recycling", steps: ["Hotspot mapping", "Scheduled collection", "Recycling"], technology: ["Hotspot mapping", "Recycling"], timelineMonths: 2 },
    financials: { projectCostAED: 600_000, avoidedLossAED: 500_000, revenueAED: 250_000, omCostAED: 150_000, revenueSource: "Sale of recyclable materials" },
    impact: { waterSavedM3: 0, other: [{ label: "Shoreline covered", value: "3 km" }] },
    partners: [P.tadweer, P.muni],
  },
  {
    id: "sir-bani-yas", name: "Sir Bani Yas Mangroves", area: "Sir Bani Yas", lat: 24.32, lng: 52.60,
    riskType: "water_quality", riskLabel: "Mangrove channel water quality", severity: 35, stage: "detected",
    detectedBy: ["Sentinel-2 water colour"],
    summary: "Small, early change in channel water colour. Monitoring only for now.",
    indicators: [{ label: "Chlorophyll-a", value: "4.1 mg/m³", change: "+18%", status: "normal" }],
    trend: [3.4, 3.4, 3.5, 3.5, 3.6, 3.6, 3.7, 3.8, 3.9, 3.9, 4.0, 4.1], trendLabel: "Chlorophyll-a (mg/m³)",
    lossBreakdown: [{ label: "Habitat value at risk", aed: 450_000 }, { label: "Future restoration", aed: 250_000 }],
    annualLossAED: 700_000, lossGrowthPct: 8,
    solution: { title: "Early-warning monitoring", steps: ["Monthly sampling", "Sensor buoy in main channel", "Alert thresholds"], technology: ["Monitoring buoy"], timelineMonths: 2 },
    financials: { projectCostAED: 500_000, avoidedLossAED: 400_000, revenueAED: 50_000, omCostAED: 100_000, revenueSource: "Monitoring service" },
    impact: { waterSavedM3: 0, other: [{ label: "Mangrove channels monitored", value: "6" }] },
    partners: [P.ead, P.alpha],
  },
];

// Derived figures (keep the same formulas in app and deck)
export function finance(s: Site) {
  const f = s.financials;
  const annualBenefit = f.avoidedLossAED + f.revenueAED - f.omCostAED; // Liwa: 3.0M + 1.2M - 0.6M = 3.6M
  const paybackMonths = Math.round((f.projectCostAED / annualBenefit) * 12); // Liwa: 10
  return { annualBenefit, paybackMonths };
}

// Impact dashboard (demo): monthly series since tracking began for projects in delivery / tracked.
export const impactSeries = {
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  lossesAvoidedAED: [0, 0, 60_000, 140_000, 260_000, 420_000, 610_000, 830_000, 1_080_000, 1_360_000, 1_670_000, 2_010_000], // cumulative
  waterSavedM3: [0, 0, 40_000, 110_000, 210_000, 330_000, 470_000, 620_000, 790_000, 970_000, 1_160_000, 1_360_000], // cumulative
};

export const DEMO_NOTICE = "Demo data: figures are illustrative, not real measurements or losses in Al Dhafra. Organizations shown are potential partners, not confirmed.";
