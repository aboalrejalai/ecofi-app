import Anthropic from "@anthropic-ai/sdk";
import type { Site } from "@/data/sites";
import { engineSolution, getSite, type SolutionPayload } from "@/lib/ecofi";

const DEFAULT_MODEL = "claude-sonnet-5-5";
const TIMEOUT_MS = 12_000;

const SOLUTION_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    steps: { type: "array", items: { type: "string" } },
    technology: { type: "array", items: { type: "string" } },
    timelineMonths: { type: "integer" },
    rationale: { type: "string" },
  },
  required: ["title", "steps", "technology", "timelineMonths", "rationale"],
  additionalProperties: false,
} as const;

interface AiSolution {
  title: string;
  steps: string[];
  technology: string[];
  timelineMonths: number;
  rationale: string;
}

function isStringArray(v: unknown, min: number, max: number): v is string[] {
  return (
    Array.isArray(v) &&
    v.length >= min &&
    v.length <= max &&
    v.every((x) => typeof x === "string" && x.trim().length > 0 && x.length <= 300)
  );
}

function validate(raw: unknown): AiSolution | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.title !== "string" || o.title.trim().length < 4 || o.title.length > 160) return null;
  if (!isStringArray(o.steps, 3, 8)) return null;
  if (!isStringArray(o.technology, 1, 8)) return null;
  if (typeof o.timelineMonths !== "number" || !Number.isFinite(o.timelineMonths)) return null;
  const months = Math.round(o.timelineMonths);
  if (months < 1 || months > 36) return null;
  if (typeof o.rationale !== "string" || o.rationale.trim().length < 20 || o.rationale.length > 1500) return null;
  return {
    title: o.title.trim(),
    steps: o.steps.map((s) => s.trim()),
    technology: o.technology.map((s) => s.trim()),
    timelineMonths: months,
    rationale: o.rationale.trim(),
  };
}

function siteContext(site: Site) {
  // Only this site's demo data; partners are attached server-side, never generated.
  return {
    name: site.name,
    area: `${site.area}, Al Dhafra Region, Abu Dhabi, UAE`,
    riskType: site.riskType,
    riskLabel: site.riskLabel,
    severity: site.severity,
    detectedBy: site.detectedBy,
    summary: site.summary,
    indicators: site.indicators,
    trend: { label: site.trendLabel, last12Months: site.trend },
    annualLossAED: site.annualLossAED,
    lossBreakdown: site.lossBreakdown,
    lossGrowthPctPerYear: site.lossGrowthPct,
    budgetEnvelope: site.financials,
    referenceTimelineMonths: site.solution.timelineMonths,
  };
}

const SYSTEM_PROMPT = `You are the solution engine of ECOFI, an environmental-intelligence platform for the Al Dhafra Region (UAE).
Given one monitored site's data, propose a practical treatment programme that a qualified contractor could deliver.
Rules:
- Ground everything only in the site data provided. Do not invent measurements, laboratory results, companies or prices.
- All figures in the data are illustrative demo values; do not present them as real measurements.
- For water-quality sites, the pollutant is NOT confirmed: the first step must be field sampling to confirm the cause, and no company may be blamed.
- Keep the programme within the budget envelope and close to the reference timeline.
- Steps: 4 to 6 short, concrete actions (max ~20 words each), in delivery order.
- Technology: 2 to 5 short technology names.
- Rationale: one paragraph (60-110 words) explaining why this programme reduces the harm and the loss.
- English only, plain text, no emojis.`;

async function generateWithClaude(site: Site, apiKey: string): Promise<SolutionPayload | null> {
  const model = process.env.ECOFI_MODEL?.trim() || DEFAULT_MODEL;
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const request = {
      model,
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      output_config: {
        effort: "low" as const,
        format: { type: "json_schema" as const, schema: SOLUTION_SCHEMA as unknown as Record<string, unknown> },
      },
      messages: [
        {
          role: "user" as const,
          content: `Site data (JSON):\n${JSON.stringify(siteContext(site), null, 2)}\n\nReturn the treatment programme as JSON matching the schema.`,
        },
      ],
    };

    // Server-side refusal fallback for the default model; custom models use the plain request.
    const response =
      model === DEFAULT_MODEL
        ? await client.beta.messages.create(
            { ...request, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" },
            { signal: controller.signal },
          )
        : await client.messages.create(request, { signal: controller.signal });

    if (response.stop_reason !== "end_turn") return null;
    const text = response.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    if (!text) return null;

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return null;
    }
    const ai = validate(parsed);
    if (!ai) return null;

    return {
      siteId: site.id,
      source: "ai",
      model: response.model,
      solution: {
        title: ai.title,
        steps: ai.steps,
        technology: ai.technology,
        timelineMonths: ai.timelineMonths,
      },
      rationale: ai.rationale,
      partners: site.partners,
    };
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.warn(`[ecofi] AI solution unavailable (status ${error.status ?? "n/a"}); using engine.`);
    } else {
      console.warn("[ecofi] AI solution unavailable; using engine.");
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: Request) {
  let siteId: unknown;
  try {
    const body: unknown = await request.json();
    siteId = body && typeof body === "object" ? (body as Record<string, unknown>).siteId : undefined;
  } catch {
    return Response.json({ error: "Invalid JSON body. Expected { siteId }." }, { status: 400 });
  }

  if (typeof siteId !== "string" || siteId.length === 0 || siteId.length > 100) {
    return Response.json({ error: "Missing siteId." }, { status: 400 });
  }

  const site = getSite(siteId);
  if (!site) {
    return Response.json({ error: "Unknown site." }, { status: 404 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (apiKey) {
    const ai = await generateWithClaude(site, apiKey);
    if (ai) return Response.json(ai);
  }

  return Response.json(engineSolution(site));
}
