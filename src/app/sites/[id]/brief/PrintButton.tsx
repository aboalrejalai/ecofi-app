"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
    >
      <Printer className="h-4 w-4" aria-hidden="true" /> Print / Save PDF
    </button>
  );
}
