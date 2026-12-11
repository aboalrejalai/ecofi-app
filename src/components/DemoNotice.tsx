import { Info } from "lucide-react";
import { DEMO_NOTICE } from "@/data/sites";

export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`border-b border-amber/25 bg-amber-soft text-[#7a4d07] ${className}`} role="note">
      <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-xs font-medium sm:items-center sm:px-6">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
        <p>{DEMO_NOTICE}</p>
      </div>
    </div>
  );
}

export function DemoNoticeInline({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2 text-xs text-muted ${className}`}>
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{DEMO_NOTICE}</span>
    </p>
  );
}
