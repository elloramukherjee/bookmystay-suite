import { Landmark, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { LogoMark } from './Logo';

const LINKS = [
  { to: '/', label: 'Explore stays' },
  { to: '/my-booking', label: 'Find my booking' },
  { to: '/login', label: 'Staff login' },
];

export function AppFooter({ className = '' }: { className?: string }) {
  return (
    <footer className={`relative mt-10 overflow-hidden bg-midnight text-white ${className}`}>
      <div className="orb -top-40 left-1/4 size-[28rem] bg-gold/10" aria-hidden />
      <div className="orb -right-24 -bottom-40 size-[24rem] bg-forest-soft/40" aria-hidden />
      <div className="gold-rule" aria-hidden />
      <div className="page-container relative grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr] lg:py-16">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <p className="font-serif text-headline-sm text-white">BookMyStay Suite</p>
          </div>
          <p className="max-w-sm text-body-sm text-forest-200">
            © {new Date().getFullYear()} Modern Indian hospitality software, built for boutique havelis, retreats &amp; estates.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow text-champagne/80">Guests</p>
          <ul className="mt-4 flex flex-col gap-2.5 text-body-sm">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-forest-100 transition-colors hover:text-champagne">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow text-champagne/80">Our promise</p>
          <ul className="mt-4 flex flex-col gap-3 text-label-md text-forest-100">
            <li className="flex items-center gap-2">
              <Landmark className="size-4 text-gold" aria-hidden /> No platform fee
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-gold" aria-hidden /> GST-transparent pricing
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="size-4 text-gold" aria-hidden /> Talk to the hotel directly
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
