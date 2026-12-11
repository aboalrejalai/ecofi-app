import Link from "next/link";
import { DEMO_NOTICE } from "@/data/sites";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-ink text-sand-200/80 print:hidden">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-md text-sm leading-relaxed">
            Turning environmental losses into investment opportunities. Protecting nature. Preventing losses. Creating a
            sustainable future.
          </p>
          <p className="max-w-xl text-xs leading-relaxed text-sand-300/70">{DEMO_NOTICE}</p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link className="hover:text-white" href="/">Overview</Link>
            <Link className="hover:text-white" href="/platform">Map</Link>
            <Link className="hover:text-white" href="/opportunities">Opportunities</Link>
            <Link className="hover:text-white" href="/impact">Impact</Link>
            <a className="hover:text-white" href="/pitch/index.html">Pitch deck</a>
          </nav>
          <p className="text-xs font-semibold tracking-wide text-teal-soft/80">
            Built for the Tatweer Hackathon 2026 · Track 1: Environment
          </p>
        </div>
      </div>
    </footer>
  );
}
