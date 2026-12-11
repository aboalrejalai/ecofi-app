export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#041f63" />
      <path d="M32 12c-9 6-15 14-15 23 0 8 6 14 15 14s15-6 15-14c0-9-6-17-15-23z" fill="#4dc373" />
      <path d="M32 18v30" stroke="#041f63" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M12 47c5-4 9-4 13 0s9 4 13 0 9-4 14 0"
        fill="none"
        stroke="#eca336"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ dark = true, subtitle = true }: { dark?: boolean; subtitle?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-8 w-8 shrink-0 rounded-lg" />
      <span className="flex flex-col leading-none">
        <span className={`text-lg font-extrabold tracking-[0.14em] ${dark ? "text-white" : "text-ink"}`}>ECOFI</span>
        {subtitle && (
          <span className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${dark ? "text-gold" : "text-gold-ink"}`}>
            Environment Al Dhafra
          </span>
        )}
      </span>
    </span>
  );
}
