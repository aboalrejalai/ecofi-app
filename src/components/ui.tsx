import type { LucideIcon } from "lucide-react";
import { Building2, Factory } from "lucide-react";
import type { Partner, Stage } from "@/data/sites";
import { severityLevel, severityMeta, stageIndex, stageLabel, stageOrder } from "@/lib/ecofi";

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl border border-sand-200 bg-white shadow-[0_1px_2px_rgba(10,26,40,0.04)] ${className}`}>{children}</div>;
}

export function IllustrativeTag({ className = "", label = "Illustrative" }: { className?: string; label?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-amber/40 bg-amber-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8f5a06] ${className}`}
    >
      {label}
    </span>
  );
}

export function KpiTile({
  icon: Icon,
  label,
  value,
  sub,
  tone = "sea",
  illustrative = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  tone?: "sea" | "risk" | "palm" | "amber";
  illustrative?: boolean;
}) {
  const tones = {
    sea: "bg-teal-soft text-sea",
    risk: "bg-risk-soft text-risk",
    palm: "bg-palm-soft text-palm",
    amber: "bg-amber-soft text-[#8f5a06]",
  } as const;
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        {illustrative && <IllustrativeTag />}
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="tabular mt-1 text-xl font-extrabold tracking-tight text-ink sm:text-2xl lg:text-[28px]">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </Card>
  );
}

export function SeverityBadge({ score, className = "" }: { score: number; className?: string }) {
  const m = severityMeta[severityLevel(score)];
  return (
    <span
      className={`tabular inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${className}`}
      style={{ backgroundColor: m.soft, color: m.text }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} aria-hidden="true" />
      {m.label} · {score}
    </span>
  );
}

export function StageBadge({ stage }: { stage: Stage }) {
  const idx = stageIndex(stage);
  const tone =
    idx >= 4 ? "bg-palm-soft text-palm" : idx >= 3 ? "bg-teal-soft text-sea" : "bg-sand-100 text-sand-700";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{stageLabel[stage]}</span>;
}

export function StageProgress({ stage, dark = false }: { stage: Stage; dark?: boolean }) {
  const current = stageIndex(stage);
  return (
    <ol className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-6" aria-label="Project stage">
      {stageOrder.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="min-w-0" aria-current={i === current ? "step" : undefined}>
            <div
              className={`h-1.5 rounded-full ${
                done ? (i === current ? "bg-teal" : "bg-sea") : dark ? "bg-white/15" : "bg-sand-200"
              }`}
            />
            <p
              className={`mt-1.5 truncate text-[11px] font-semibold ${
                i === current ? (dark ? "text-white" : "text-ink") : done ? (dark ? "text-sand-200/80" : "text-muted") : dark ? "text-white/40" : "text-sand-500"
              }`}
            >
              {stageLabel[s]}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function PartnerChips({ partners, dark = false }: { partners: Partner[]; dark?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {partners.map((p) => {
        const Icon = p.kind === "government" ? Building2 : Factory;
        return (
          <li
            key={p.name}
            title={p.role}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
              dark ? "border-white/15 bg-white/5 text-sand-100" : "border-sand-200 bg-sand-50 text-ink"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${dark ? "text-teal-soft/80" : "text-sea"}`} aria-hidden="true" />
            {p.name}
          </li>
        );
      })}
    </ul>
  );
}

export function SeverityRing({ score, size = 132 }: { score: number; size?: number }) {
  const m = severityMeta[severityLevel(score)];
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Severity score ${score} of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ebe1cd" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={m.color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash.toFixed(2)} ${c.toFixed(2)}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="tabular text-3xl font-extrabold text-ink">{score}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: m.text }}>
          {m.label}
        </span>
      </div>
    </div>
  );
}

export function SectionStep({
  n,
  title,
  icon: Icon,
  aside,
  id,
}: {
  n: number;
  title: string;
  icon: LucideIcon;
  aside?: React.ReactNode;
  id?: string;
}) {
  return (
    <div id={id} className="flex scroll-mt-28 flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-teal-soft">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal">Step {String(n).padStart(2, "0")}</p>
          <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{title}</h2>
        </div>
      </div>
      {aside}
    </div>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
        active ? "border-navy bg-navy text-white" : "border-sand-200 bg-white text-ink hover:border-sand-300"
      }`}
    >
      {children}
    </button>
  );
}
