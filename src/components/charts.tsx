"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Site } from "@/data/sites";
import { impactSeries } from "@/data/sites";
import { formatAED, formatM3, formatShort, projection, severityColor } from "@/lib/ecofi";

const axisStyle = { fontSize: 11, fill: "#5b6b78" };
const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #ebe1cd",
  boxShadow: "0 8px 24px rgba(10,26,40,0.12)",
  fontSize: 12,
};

export function TrendChart({ site }: { site: Site }) {
  const data = site.trend.map((v, i) => ({ month: impactSeries.months[i] ?? `M${i + 1}`, value: v }));
  const color = severityColor(site.severity);
  const gid = `trend-${site.id}`;
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f5efe3" vertical={false} />
          <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} domain={["auto", "auto"]} width={44} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [String(v), site.trendLabel]} />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} fill={`url(#${gid})`} dot={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const DONUT_COLORS = ["#c8402f", "#d98a12", "#0e5a66", "#13958f", "#a48d63"];

export function LossDonut({ site }: { site: Site }) {
  const data = site.lossBreakdown.map((l) => ({ name: l.label, value: l.aed }));
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[180px_1fr]">
      <div className="relative mx-auto h-[180px] w-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={84} paddingAngle={2} stroke="none">
              {data.map((_, i) => (
                <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatAED(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Per year</span>
          <span className="tabular text-lg font-extrabold text-ink">{formatAED(site.annualLossAED)}</span>
        </div>
      </div>
      <ul className="space-y-2.5">
        {site.lossBreakdown.map((l, i) => {
          const pct = Math.round((l.aed / site.annualLossAED) * 100);
          return (
            <li key={l.label}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                  <span className="truncate font-semibold text-ink">{l.label}</span>
                </span>
                <span className="tabular shrink-0 font-extrabold">{formatAED(l.aed)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-sand-100">
                <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ProjectionChart({ site }: { site: Site }) {
  const [years, setYears] = useState(5);
  const data = projection(site, years);
  const last = data[data.length - 1];
  const saving = last.inaction - last.withProject;
  const breakEven = data.findIndex((p, i) => i > 0 && p.inaction >= p.withProject);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="block min-w-[220px] flex-1">
          <span className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted">
            Horizon <span className="tabular text-sm text-ink">{years} {years === 1 ? "year" : "years"}</span>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="mt-2 w-full accent-[#13958f]"
            aria-label="Projection horizon in years"
          />
        </label>
        <div className="grid grid-cols-3 gap-3 text-right">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Cost of inaction</p>
            <p className="tabular text-base font-extrabold sm:text-lg text-risk">{formatAED(last.inaction)}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">With project</p>
            <p className="tabular text-base font-extrabold sm:text-lg text-sea">{formatAED(last.withProject)}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Net saving</p>
            <p className={`tabular text-base font-extrabold sm:text-lg ${saving >= 0 ? "text-palm" : "text-risk"}`}>{formatAED(saving)}</p>
          </div>
        </div>
      </div>
      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#f5efe3" vertical={false} />
            <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={(v) => formatShort(Number(v))} width={48} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [formatAED(Number(v)), name]} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="inaction" name="Cost of inaction (cumulative)" stroke="#c8402f" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
            <Line type="monotone" dataKey="withProject" name="With ECOFI project (cumulative)" stroke="#0e5a66" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-muted">
        {breakEven > 0 ? `The project costs less than inaction from year ${breakEven}. ` : ""}
        Inaction: annual loss grows {site.lossGrowthPct}% a year. With project: project cost up front, then the residual
        loss (growing at the same rate) plus O&amp;M, minus revenue. Simplified; excludes financing, taxes and risk.
      </p>
    </div>
  );
}

export function ImpactAreaChart({
  dataKey,
  color,
  kind,
}: {
  dataKey: "lossesAvoidedAED" | "waterSavedM3";
  color: string;
  kind: "aed" | "m3";
}) {
  const data = impactSeries.months.map((m, i) => ({ month: m, value: impactSeries[dataKey][i] }));
  const gid = `impact-${dataKey}`;
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f5efe3" vertical={false} />
          <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={(v) => formatShort(Number(v))} width={44} />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v) => [kind === "aed" ? formatAED(Number(v)) : formatM3(Number(v)), "Cumulative"]}
          />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} fill={`url(#${gid})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
