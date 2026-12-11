import { sites, type Site } from "@/data/sites";
import { severityColor } from "@/lib/ecofi";

// Static locator: projects lat/lng into the Al Dhafra bounding box (no tiles needed).
const B = { minLat: 22.9, maxLat: 24.6, minLng: 51.6, maxLng: 54.3 };
const W = 320;
const H = Math.round(W * ((B.maxLat - B.minLat) / (B.maxLng - B.minLng)));

function project(lat: number, lng: number) {
  return {
    x: ((lng - B.minLng) / (B.maxLng - B.minLng)) * W,
    y: ((B.maxLat - lat) / (B.maxLat - B.minLat)) * H,
  };
}

export function SiteLocator({ site }: { site: Site }) {
  const me = project(site.lat, site.lng);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-xl bg-ink" role="img" aria-label={`Location of ${site.name} in Al Dhafra`}>
        <defs>
          <pattern id="loc-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#loc-grid)" />
        {/* Indicative Gulf band to the north */}
        <rect width={W} height={H * 0.16} fill="rgba(19,149,143,0.18)" />
        <text x={8} y={14} fontSize="9" fill="rgba(221,243,241,0.7)" fontWeight="700" letterSpacing="1.5">
          ARABIAN GULF
        </text>
        <text x={W - 8} y={H - 8} fontSize="9" textAnchor="end" fill="rgba(235,225,205,0.55)" fontWeight="700" letterSpacing="1.5">
          AL DHAFRA
        </text>
        {sites
          .filter((s) => s.id !== site.id)
          .map((s) => {
            const p = project(s.lat, s.lng);
            return <circle key={s.id} cx={p.x} cy={p.y} r={3.5} fill="rgba(235,225,205,0.45)" />;
          })}
        <circle cx={me.x} cy={me.y} r={14} fill={severityColor(site.severity)} opacity={0.25} />
        <circle cx={me.x} cy={me.y} r={6} fill={severityColor(site.severity)} stroke="#fff" strokeWidth={2} />
      </svg>
      <figcaption className="tabular mt-2 flex justify-between text-xs text-muted">
        <span>{site.area}, Al Dhafra</span>
        <span>
          {site.lat.toFixed(2)}° N, {site.lng.toFixed(2)}° E
        </span>
      </figcaption>
    </figure>
  );
}
