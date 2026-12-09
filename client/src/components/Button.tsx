import { Loader2 } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'whatsapp' | 'accent' | 'danger' | 'upi';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-forest-soft to-forest text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_10px_24px_-10px_rgba(10,20,40,0.6)] hover:from-forest hover:to-forest-deep hover:shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_16px_32px_-12px_rgba(10,20,40,0.7)] disabled:from-forest/50 disabled:to-forest/50',
  secondary: 'bg-white/80 border-[1.5px] border-forest/80 text-forest backdrop-blur hover:bg-forest-50 hover:border-forest',
  ghost: 'text-forest hover:bg-forest-50',
  whatsapp: 'bg-emerald text-white shadow-[0_10px_24px_-12px_rgba(21,128,61,0.7)] hover:bg-emerald/90',
  accent:
    'bg-gradient-to-br from-champagne via-gold to-[#b08a44] text-forest-deep shadow-gold shadow-[0_1px_0_rgba(255,255,255,0.45)_inset] hover:brightness-105 hover:shadow-[0_14px_34px_-10px_rgba(201,164,92,0.75)]',
  danger: 'bg-danger text-white hover:bg-danger/90',
  upi: 'bg-upi text-white shadow-[0_10px_24px_-12px_rgba(95,37,159,0.7)] hover:bg-upi/90',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-4 text-label-md gap-1.5',
  md: 'h-11 px-5 text-label-lg gap-2',
  // 48px minimum for primary mobile thumb targets (DESIGN.md)
  lg: 'h-12 px-6 text-label-lg gap-2',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, icon, fullWidth, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-[0.01em] transition-[color,background-color,border-color,box-shadow,transform,filter] duration-300 hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});
