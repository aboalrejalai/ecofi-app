"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Layers, MapPin, X } from "lucide-react";
import type { RiskType, Site } from "@/data/sites";
import { formatAED, riskTypeMeta, riskTypes, severityColor, sitesBySeverity, stageLabel } from "@/lib/ecofi";
import { Chip, IllustrativeTag, SeverityBadge, StageBadge } from "@/components/ui";

function MapFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-ink bg-grid-dark text-sm font-semibold text-sand-200/70">
      <span className="inline-flex items-center gap-2">
        <Layers className="h-4 w-4 animate-pulse" aria-hidden="true" /> Loading Al Dhafra imagery
      </span>
    </div>
  );
}

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false, loading: () => <MapFallback /> });

type Filter = "all" | RiskType;

export function PlatformClient({ sites }: { sites: Site[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

  const visible = useMemo(
    () => sitesBySeverity(filter === "all" ? sites : sites.filter((s) => s.riskType === filter)),
    [sites, filter],
  );
  const selected = visible.find((s) => s.id === selectedId);

  function changeFilter(f: Filter) {
    setFilter(f);
    if (selectedId && f !== "all" && sites.find((s) => s.id === selectedId)?.riskType !== f) setSelectedId(undefined);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by risk type">
          <Chip active={filter === "all"} onClick={() => changeFilter("all")}>
            All risks · {sites.length}
          </Chip>
          {riskTypes.map((t) => (
            <Chip key={t} active={filter === t} onClick={() => changeFilter(t)}>
              {riskTypeMeta[t].short} · {sites.filter((s) => s.riskType === t).length}
            </Chip>
          ))}
        </div>

        <div className="relative isolate h-[440px] overflow-hidden rounded-2xl border border-navy-2 bg-ink sm:h-[560px] lg:h-[620px]">
          <MapView sites={visible} selectedId={selectedId} onSelect={setSelectedId} />

          {/* Legend */}
          <div className="pointer-events-none absolute right-3 top-3 z-[1100] rounded-xl bg-ink/85 px-3 py-2 text-[11px] font-semibold text-sand-100 backdrop-blur">
            <p className="mb-1 uppercase tracking-wider text-sand-200/70">Severity</p>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-risk" />70+</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber" />50–69</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-teal" />&lt;50</span>
            </div>
          </div>

          {/* Preview card */}
          {selected && (
            <div
              key={selected.id}
              className="animate-fade-up absolute inset-x-3 bottom-7 z-[1100] rounded-2xl border border-sand-200 bg-white p-4 shadow-2xl sm:inset-x-auto sm:right-3 sm:w-[340px]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-gold">
                    {selected.area} · {riskTypeMeta[selected.riskType].short}
                  </p>
                  <p className="truncate text-base font-extrabold text-ink">{selected.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(undefined)}
                  className="rounded-lg p-1 text-muted hover:bg-sand-100"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <SeverityBadge score={selected.severity} />
                <StageBadge stage={selected.stage} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{selected.indicators[0].label}</dt>
                  <dd className="tabular font-extrabold text-ink">{selected.indicators[0].value}</dd>
                  <dd className="text-xs text-muted">{selected.indicators[0].change}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Annual loss
                  </dt>
                  <dd className="tabular font-extrabold text-risk">{formatAED(selected.annualLossAED)}</dd>
                  <dd><IllustrativeTag /></dd>
                </div>
              </dl>
              {selected.riskType === "water_quality" && (
                <p className="mt-2 rounded-lg bg-amber-soft px-2 py-1.5 text-xs font-medium text-gold-ink">
                  Anomaly detected, field sampling needed.
                </p>
              )}
              <Link
                href={`/sites/${selected.id}`}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Open analysis <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">
          Satellite imagery: Esri World Imagery. Site positions and readings are illustrative demo data.
        </p>
      </div>

      {/* Side list */}
      <aside className="min-w-0 rounded-2xl border border-sand-200 bg-white">
        <div className="flex items-center justify-between border-b border-sand-200 px-4 py-3">
          <p className="text-sm font-extrabold text-ink">Sites by severity</p>
          <span className="tabular text-xs font-semibold text-muted">{visible.length} shown</span>
        </div>
        <ul className="max-h-[620px] divide-y divide-sand-100 overflow-y-auto">
          {visible.map((s) => {
            const active = s.id === selectedId;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  aria-pressed={active}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                    active ? "bg-teal-soft/60" : "hover:bg-sand-50"
                  }`}
                >
                  <span
                    className="tabular mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                    style={{ backgroundColor: severityColor(s.severity) }}
                  >
                    {s.severity}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-extrabold text-ink">{s.name}</span>
                    <span className="block truncate text-xs text-muted">{s.riskLabel}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-semibold text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {s.area}
                      </span>
                      <span className="tabular">{formatAED(s.annualLossAED)} / yr</span>
                      <span>{stageLabel[s.stage]}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
