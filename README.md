# ECOFI · Environment Al Dhafra

**Turning environmental losses into investment opportunities.**

ECOFI (Eco + Finance) is an AI environmental-intelligence platform for the Al Dhafra Region (UAE). It detects
environmental risks early (soil and water salinity, water-quality anomalies, beach waste), estimates the financial loss
of doing nothing, generates a treatment solution, turns it into an investment-opportunity card that links government,
qualified companies and investors, and tracks impact after delivery.

ECOFI is a technology company, not a treatment company: it buys no equipment and earns through transparent service
contracts (government subscriptions, feasibility studies, project management and KPI monitoring, company access to
qualified opportunities, and impact verification).

> **Demo data notice.** All figures are illustrative demo values, not real measurements or losses in Al Dhafra.
> Organizations shown are **potential** partners named in the concept, not confirmed participants. Water-quality sites
> show an anomaly that needs field sampling; no pollution is attributed to any company.

## Live Links & Video

- **Website:** https://ecofi-app.vercel.app/
- **Pitch Deck:** https://ecofi-app.vercel.app/pitch
- **Video (`استثمار البيئة في الظفرة.mp4`):** https://drive.google.com/file/d/1JEbcRJm1YFL-f3dP5Lrbw_GFTRz6NsSa/view?usp=drivesdk

## Our Commitment to Al Dhafra Region

Our project, Al Dhafra Investment Environment, is designed to be developed and implemented in Al Dhafra, directly addressing the region’s environmental challenges while creating sustainable economic and investment opportunities.

Using Artificial Intelligence and automation, our platform will identify potential environmental problems at an early stage, analyse their impact, estimate the financial losses they may cause, and recommend practical solutions. More importantly, it will transform these challenges into investment opportunities by connecting environmental needs with companies, solution providers, investors, and relevant authorities.

Our goal is to serve Al Dhafra first, while developing a scalable model that can benefit other regions across the UAE.

We also believe that local communities must be part of this transformation. We aim to involve Al Dhafra’s youth in environmental monitoring, innovation, research, project implementation, and entrepreneurship, creating opportunities for them to contribute their knowledge and develop new business activities.

Our team has previous collaboration experience in Al Dhafra through business activities associated with the Camel Festival. Through this experience, we gained familiarity with the region and established relationships with local youth. These connections give us a valuable foundation for engaging with the community, understanding local needs, and building future partnerships.

We are not approaching Al Dhafra as an external market. We want to work within the region, collaborate with its people, engage local companies, and build solutions that deliver measurable environmental and financial value.

Our vision is to make Al Dhafra a model for turning environmental challenges into investment opportunities, protecting natural resources while creating economic value and opportunities for its people.

- **Reference:** https://www.mediaoffice.abudhabi/en/topic/al-dhafra-festival/

## Screens

| Route | What it shows |
| --- | --- |
| `/` | Landing: hero, the 5-step loop (Detect, Estimate loss, Generate solution, Investment opportunity, Track impact), headline KPIs computed from the dataset, how it works, business model, potential partners, call to action. |
| `/platform` | Command map: interactive Leaflet map of Al Dhafra on Esri satellite imagery, severity-colored markers (pulsing ring for critical), risk-type filters, side list sorted by severity, fly-to preview card. |
| `/sites/[id]` | Site analysis in five steps: detection (data sources, indicators, 12-month trend, locator), risk analysis (severity ring, what is protected and what threatens it), loss estimate (breakdown plus an interactive cost-of-inaction vs with-project projection, 1 to 10 years), solution generation (calls `/api/solution`, progressive reveal, source label), investment-opportunity card. All 8 sites are prerendered. |
| `/sites/[id]/brief` | Print-ready one-page A4 investment brief with a Print / Save PDF button. |
| `/opportunities` | Grid of opportunity cards for every site with totals, sort (payback, annual benefit, severity) and risk-type filter. |
| `/impact` | Impact dashboard (demo): cumulative losses avoided and water saved, projects by stage, before / current / target indicators for projects in delivery, KPI tiles. |
| `POST /api/solution` | `{ siteId }` returns a treatment solution. Uses Claude when `ANTHROPIC_API_KEY` is set (12 s timeout, JSON validated); otherwise, or on any error, returns the precomputed ECOFI engine solution. Same response shape either way. Unknown `siteId` returns 404. |

The demo dataset lives in `src/data/sites.ts` (8 sites, the `finance()` helper and the impact series) and is the single
source of truth for every screen. Annual benefit = avoided loss + revenue − O&M; payback = project cost / annual benefit.

## Tech stack

- Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript
- Tailwind CSS v4
- Leaflet (client-only, plain API), Esri World Imagery tiles
- Poppins type and the Tatweer Hackathon palette (Ghaf navy, bone, dune gold, Ghaf green, sky teal, sunset copper)
- Recharts for charts, lucide-react for icons
- Anthropic TypeScript SDK for the optional live AI solution

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
# or a production build
npm run build
npm run start
```

No environment variables are needed. To enable live AI solutions, copy `.env.example` to `.env.local` and set:

- `ANTHROPIC_API_KEY`: your Anthropic API key (server-side only, never sent to the browser)
- `ECOFI_MODEL`: optional model id (default `claude-sonnet-5-5`; use a current model that supports structured outputs)

## Deploy on Vercel

1. Push this folder to a Git repository and import it in Vercel.
2. Framework preset: **Next.js**. Build command and output directory: defaults.
3. No environment variables are required. Optionally add `ANTHROPIC_API_KEY` and `ECOFI_MODEL` for live AI.

## Project structure

```
src/
  app/                 routes (/, /platform, /sites/[id], /sites/[id]/brief, /opportunities, /impact, /api/solution)
  components/          UI, charts, map, solution generator, opportunity cards
  data/sites.ts        demo dataset (illustrative)
  lib/ecofi.ts         formatting, severity, stages, totals, projection, engine solution
  proxy.ts             returns a real 404 for unknown site ids
```

---

Built for the Tatweer Hackathon 2026 · Track 1: Environment
