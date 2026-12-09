import type { ReactNode } from 'react';
import { cn } from '../utils/format';
import { Tilt } from './motion';

interface StatCardProps {
  label: string;
  value: ReactNode;
  /** Small text to the right of the value, e.g. "of 24 rooms". */
  unit?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  tone?: 'default' | 'alert' | 'dark';
  className?: string;
}

/** KPI tile as used across the Stitch receptionist and CRM dashboards. */
export function StatCard({ label, value, unit, description, icon, badge, footer, tone = 'default', className }: StatCardProps) {
  const dark = tone === 'dark';
  return (
    <Tilt
      as="article"
      max={5}
      className={cn(
        'flex flex-col gap-3 overflow-hidden rounded-[var(--radius-card)] border p-5 shadow-soft transition-shadow duration-500 hover:shadow-lift',
        dark
          ? 'border-forest-soft bg-gradient-to-br from-forest-soft via-forest to-forest-deep text-white'
          : 'border-line/80 bg-gradient-to-br from-white to-parchment',
        tone === 'alert' && 'border-danger/30',
        className,
      )}
    >
      <span
        className={cn(
          'pointer-events-none absolute -top-12 -right-12 size-32 rounded-full blur-2xl',
          dark ? 'bg-gold/25' : tone === 'alert' ? 'bg-danger/10' : 'bg-champagne/40',
        )}
        aria-hidden
      />
      <header className="flex items-start justify-between gap-3">
        <h3 className={cn('relative font-sans text-label-sm uppercase tracking-[0.1em]', dark ? 'text-champagne/80' : 'text-sage')}>{label}</h3>
        {badge ??
          (icon && (
            <span
              className={cn(
                'depth-1 flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-[18px]',
                dark ? 'bg-white/10 text-champagne' : tone === 'alert' ? 'bg-danger-50 text-danger' : 'bg-forest-50 text-forest ring-1 ring-gold/20',
              )}
            >
              {icon}
            </span>
          ))}
      </header>
      <div className="relative flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={cn('num text-[34px] font-bold leading-10 tracking-tight', dark ? 'text-white' : tone === 'alert' ? 'text-danger' : 'text-forest')}>
          {value}
        </span>
        {unit && <span className={cn('text-body-sm', dark ? 'text-forest-200' : 'text-slate')}>{unit}</span>}
      </div>
      {description && <p className={cn('relative text-body-sm', dark ? 'text-forest-100' : 'text-slate')}>{description}</p>}
      {footer && <footer className={cn('relative mt-auto border-t pt-3 text-body-sm', dark ? 'border-white/15' : 'border-line')}>{footer}</footer>}
    </Tilt>
  );
}
