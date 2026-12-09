import { Check } from 'lucide-react';
import { cn } from '../utils/format';

const STEPS = ['Room', 'Guest details', 'Payment', 'Confirmed'];

/** Purely visual progress indicator for the booking funnel; it doesn't drive navigation. */
export function BookingSteps({ current, className }: { current: 0 | 1 | 2 | 3; className?: string }) {
  return (
    <ol aria-label="Booking progress" className={cn('flex items-center gap-2 overflow-x-auto scrollbar-none', className)}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex shrink-0 items-center gap-2" aria-current={active ? 'step' : undefined}>
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-full text-label-md transition-colors',
                done && 'bg-gradient-to-br from-champagne to-gold text-forest-deep shadow-gold',
                active && 'bg-forest text-white shadow-[0_0_0_4px_rgba(201,164,92,0.25)]',
                !done && !active && 'border border-line-strong bg-white text-sage',
              )}
            >
              {done ? <Check className="size-3.5" aria-hidden /> : <span className="num">{i + 1}</span>}
            </span>
            <span className={cn('text-label-md', active ? 'text-forest' : done ? 'text-slate' : 'text-sage', !active && 'hidden sm:inline')}>{label}</span>
            {i < STEPS.length - 1 && <span className={cn('h-px w-6 sm:w-10', done ? 'bg-gold' : 'bg-line-strong')} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
