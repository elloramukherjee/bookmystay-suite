import { Link } from 'react-router';
import { cn } from '../utils/format';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9 shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="bms-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2B3C61" />
          <stop offset="1" stopColor="#0A1428" />
        </linearGradient>
        <linearGradient id="bms-gold" x1="20" y1="28" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F1E2BD" />
          <stop offset="1" stopColor="#C9A45C" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#bms-bg)" />
      <path d="M14 46V28l18-12 18 12v18" fill="none" stroke="#FAF7F1" strokeWidth="4" strokeLinejoin="round" />
      <path d="M26 46V34a6 6 0 0 1 12 0v12" fill="none" stroke="url(#bms-gold)" strokeWidth="4" />
    </svg>
  );
}

export function Logo({ to = '/', subtitle = 'Suite for Independent Hotels', compact = false }: { to?: string; subtitle?: string; compact?: boolean }) {
  return (
    <Link to={to} className="flex min-w-0 items-center gap-2.5" aria-label="BookMyStay home">
      <LogoMark className="drop-shadow-[0_6px_12px_rgba(10,20,40,0.25)]" />
      <span className="flex min-w-0 flex-col">
        <span className="font-serif text-headline-sm leading-none tracking-tight text-forest">BookMyStay</span>
        {!compact && <span className="mt-0.5 truncate text-label-sm font-medium normal-case tracking-normal text-slate">{subtitle}</span>}
      </span>
    </Link>
  );
}
