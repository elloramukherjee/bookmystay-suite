import { LogIn, MessageCircle, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router';
import { AnnouncementBar } from '../components/AnnouncementBar';
import { AppFooter } from '../components/AppFooter';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { usePublicHotel } from '../hooks/usePublicHotel';
import { cn, whatsappLink } from '../utils/format';

/** True once the page has scrolled a little: the glass header firms up so text stays legible. */
function useScrolled(threshold = 12) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

export function PublicLayout() {
  const { status } = useAuth();
  const { data: hotel } = usePublicHotel();
  const scrolled = useScrolled();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header
        className={cn(
          'sticky top-0 z-40 border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow,border-color] duration-500',
          scrolled ? 'border-line/70 bg-white/85 shadow-soft' : 'border-transparent bg-white/60',
        )}
      >
        <AnnouncementBar city={hotel?.address.city} />
        <div className="page-container flex h-16 items-center justify-between gap-3 lg:h-20">
          <Logo to="/" subtitle="Book direct with independent hotels" />
          <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Site">
            <Link
              to="/my-booking"
              className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-label-md text-forest transition-colors hover:bg-forest-50"
            >
              <Ticket className="size-4" aria-hidden />
              <span className="hidden sm:inline">My booking</span>
            </Link>
            {hotel?.contact.whatsapp && (
              <a
                href={whatsappLink(hotel.contact.whatsapp, `Namaste! I have a question about staying at ${hotel.name}.`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border-[1.5px] border-emerald/80 bg-white/80 px-4 text-label-md text-emerald shadow-soft transition-[background-color,transform] hover:-translate-y-px hover:bg-emerald-50"
              >
                <MessageCircle className="size-4" aria-hidden />
                <span className="hidden sm:inline">Chat with Host</span>
                <span className="sm:hidden">Chat</span>
              </a>
            )}
            <Link
              to={status === 'authenticated' ? '/app' : '/login'}
              className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-label-md text-slate transition-colors hover:bg-forest-50 hover:text-forest"
            >
              <LogIn className="size-4" aria-hidden />
              <span className="hidden sm:inline">{status === 'authenticated' ? 'Staff desk' : 'Staff login'}</span>
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  );
}
