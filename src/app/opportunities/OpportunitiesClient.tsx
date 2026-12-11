"use client";

import { useMemo, useState } from "react";
import { finance, type RiskType, type Site } from "@/data/sites";
import { riskTypeMeta, riskTypes } from "@/lib/ecofi";
import { Chip } from "@/components/ui";
import { OpportunityTile } from "@/components/OpportunityCard";

type SortKey = "payback" | "benefit" | "severity";
const sorters: Record<SortKey, { label: string; fn: (a: Site, b: Site) => number }> = {
  payback: { label: "Fastest payback", fn: (a, b) => finance(a).paybackMonths - finance(b).paybackMonths || b.severity - a.severity },
  benefit: { label: "Highest annual benefit", fn: (a, b) => finance(b).annualBenefit - finance(a).annualBenefit },
  severity: { label: "Highest severity", fn: (a, b) => b.severity - a.severity },
};

export function OpportunitiesClient({ sites }: { sites: Site[] }) {
  const [filter, setFilter] = useState<"all" | RiskType>("all");
  const [sort, setSort] = useState<SortKey>("payback");

  const list = useMemo(
    () => [...(filter === "all" ? sites : sites.filter((s) => s.riskType === filter))].sort(sorters[sort].fn),
    [sites, filter, sort],
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by risk type">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>All · {sites.length}</Chip>
          {riskTypes.map((t) => (
            <Chip key={t} active={filter === t} onClick={() => setFilter(t)}>
              {riskTypeMeta[t].short} · {sites.filter((s) => s.riskType === t).length}
            </Chip>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-muted">
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink"
          >
            {(Object.keys(sorters) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {sorters[k].label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <OpportunityTile key={s.id} site={s} />
        ))}
      </div>
    </div>
  );
}
