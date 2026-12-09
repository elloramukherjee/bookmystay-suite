import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BadgeCheck, Building2, Gem, MapPin, MessageCircle, Percent, Search, ShieldCheck, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ImageWithFallback } from '../../components/ImageWithFallback';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { Reveal, Tilt, useParallax } from '../../components/motion';
import { StatusBadge } from '../../components/StatusBadge';
import { errorMessage } from '../../services/api';
import { publicBookingService } from '../../services/booking.service';
import type { HotelListItem } from '../../types/booking';
import { formatINR } from '../../utils/format';

/** Promises the product already makes elsewhere (announcement bar, property pages). No new claims. */
const PROMISES = [
  { icon: Percent, title: '0% OTA commission', body: 'Book with the hotel itself. The platform mark-up comes back to you.' },
  { icon: ShieldCheck, title: 'Transparent GST pricing', body: 'Tax shown separately, before you pay. No hidden fees.' },
  { icon: MessageCircle, title: 'Talk to your host', body: 'Instant confirmation and a direct line on WhatsApp.' },
  { icon: Gem, title: 'Direct privileges', body: 'Perks the property reserves for guests who book direct.' },
];

function matches(h: HotelListItem, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return [h.name, h.city, h.locality, h.state, h.tagline].some((v) => v?.toLowerCase().includes(needle));
}

function scrollToCollection() {
  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Hero({ hotels, onSearch }: { hotels: HotelListItem[] | undefined; onSearch: (q: string) => void }) {
  const featured = hotels?.[0];
  const hero = featured?.heroPhoto;
  const parallax = useParallax<HTMLDivElement>(0.22);
  const [q, setQ] = useState('');
  const cities = new Set(hotels?.map((h) => h.city).filter(Boolean)).size;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(q);
    scrollToCollection();
  };

  return (
    <section className="relative isolate -mt-px overflow-hidden bg-midnight">
      <div ref={parallax} data-parallax className="absolute inset-0 -z-10 will-change-transform" aria-hidden>
        {hero ? (
          <ImageWithFallback src={hero.url} alt="" className="h-full w-full object-cover" loading="eager" fetchPriority="high" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-forest-soft via-forest to-midnight" />
        )}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-midnight/95 via-forest-deep/75 to-forest-deep/20" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight/80 via-transparent to-transparent" aria-hidden />
      <div className="orb -top-32 right-[10%] -z-10 size-[30rem] bg-gold/15 animate-float-slow" aria-hidden />

      <div className="page-container grid items-center gap-12 py-16 sm:py-20 lg:min-h-[min(86vh,820px)] lg:grid-cols-[1.25fr_1fr] lg:py-24">
        <div className="animate-slide-up">
          <p className="eyebrow-gold text-champagne">A place to settle in</p>
          <h1 className="mt-5 max-w-2xl font-serif text-[40px] leading-[1.08] font-semibold tracking-[-0.02em] text-white sm:text-[52px] lg:text-[64px]">
            Find a stay that <span className="text-gradient-gold italic">feels like yours.</span>
          </h1>
          <p className="mt-5 max-w-xl text-body-lg text-forest-100">
            Independent havelis, retreats and city homes. Book directly with the people who run them, with transparent GST pricing and no platform mark-up.
          </p>

          <form
            onSubmit={submit}
            role="search"
            aria-label="Find a stay"
            className="glass mt-8 flex max-w-xl flex-col gap-2 rounded-[1.5rem] p-2 sm:flex-row sm:rounded-full"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2">
              <MapPin className="size-5 shrink-0 text-terracotta" aria-hidden />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-label-sm uppercase tracking-[0.14em] text-sage">Where to?</span>
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    onSearch(e.target.value);
                  }}
                  placeholder="City, area or property"
                  className="min-w-0 bg-transparent text-label-lg text-ink outline-none placeholder:font-normal placeholder:text-sage"
                  aria-label="City, area or property"
                />
              </span>
            </label>
            <Button type="submit" variant="accent" size="lg" icon={<Search className="size-4" aria-hidden />}>
              Explore stays
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/my-booking"
              className="inline-flex items-center gap-2 text-label-lg text-white/90 underline-offset-4 transition-colors hover:text-champagne hover:underline"
            >
              Find my booking <ArrowRight className="size-4" aria-hidden />
            </Link>
            {hotels && hotels.length > 0 && (
              <p className="flex items-center gap-4 text-label-md text-forest-200">
                <span>
                  <span className="num text-label-lg text-white">{hotels.length}</span> {hotels.length === 1 ? 'property' : 'properties'}
                </span>
                <span className="h-4 w-px bg-white/20" aria-hidden />
                <span>
                  <span className="num text-label-lg text-white">{cities}</span> {cities === 1 ? 'city' : 'cities'}
                </span>
              </p>
            )}
          </div>
        </div>

        {featured && (
          <div className="hidden justify-end lg:flex" style={{ perspective: '1400px' }}>
            <Tilt
              as={Link}
              to={`/h/${featured.slug}`}
              max={8}
              className="glass-dark block w-full max-w-sm rounded-[1.75rem] p-3 animate-float"
              aria-label={`Featured: ${featured.name}`}
            >
              <div className="depth-1 relative overflow-hidden rounded-[1.25rem]">
                {featured.heroPhoto ? (
                  <ImageWithFallback src={featured.heroPhoto.url} alt={featured.heroPhoto.alt} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="aspect-[4/3] bg-forest-soft" />
                )}
                <span className="absolute top-3 left-3">
                  <StatusBadge tone="accent">Featured stay</StatusBadge>
                </span>
              </div>
              <div className="depth-2 flex items-end justify-between gap-3 px-2 pt-4 pb-2">
                <div className="min-w-0">
                  <p className="truncate font-serif text-headline-sm text-white">{featured.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-body-sm text-forest-200">
                    <MapPin className="size-3.5 text-gold" aria-hidden />
                    {[featured.locality, featured.city].filter(Boolean).join(', ')}
                  </p>
                </div>
                {featured.rating.average !== null && (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-label-md text-white">
                    <Star className="size-3.5 fill-gold text-gold" aria-hidden />
                    <span className="num">{featured.rating.average.toFixed(1)}</span>
                  </span>
                )}
              </div>
              {featured.fromRatePaise ? (
                <p className="depth-1 mx-2 mb-1 border-t border-white/10 pt-3 text-body-sm text-forest-200">
                  From <span className="num text-label-lg text-champagne">{formatINR(featured.fromRatePaise)}</span> / night
                </p>
              ) : null}
            </Tilt>
          </div>
        )}
      </div>
    </section>
  );
}

function Promises() {
  return (
    <section aria-label="Why book direct" className="page-container relative z-10 -mt-10 lg:-mt-14">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, body }, i) => (
          <Reveal as="li" key={title} delay={i * 90} className="card-elevated card-hover flex gap-4 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-soft to-forest-deep text-champagne shadow-[0_8px_18px_-8px_rgba(10,20,40,0.6)]">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-label-lg text-forest">{title}</p>
              <p className="mt-1 text-body-sm text-slate">{body}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function Destinations({ hotels, active, onPick }: { hotels: HotelListItem[]; active: string; onPick: (city: string) => void }) {
  const cities = useMemo(() => {
    const map = new Map<string, { city: string; state: string; count: number; photo: HotelListItem['heroPhoto'] }>();
    for (const h of hotels) {
      if (!h.city) continue;
      const entry = map.get(h.city) ?? { city: h.city, state: h.state, count: 0, photo: null };
      entry.count += 1;
      entry.photo ??= h.heroPhoto;
      map.set(h.city, entry);
    }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 4);
  }, [hotels]);
  // A single destination adds nothing over the collection below.
  if (cities.length < 2) return null;

  return (
    <section aria-labelledby="destinations-title" className="page-container pt-20">
      <Reveal>
        <p className="eyebrow-gold">Popular destinations</p>
        <h2 id="destinations-title" className="mt-2 text-headline-md lg:text-headline-lg">
          Where our hosts welcome you.
        </h2>
      </Reveal>
      <ul className={`mt-8 grid gap-4 ${cities.length > 1 ? 'sm:grid-cols-2' : ''} ${cities.length > 2 ? 'lg:grid-cols-4' : ''}`}>
        {cities.map((c, i) => (
          <Reveal as="li" key={c.city} delay={i * 100}>
            <Tilt
              as="button"
              type="button"
              max={7}
              onClick={() => {
                onPick(active === c.city ? '' : c.city);
                scrollToCollection();
              }}
              aria-pressed={active === c.city}
              className="group block w-full overflow-hidden rounded-[var(--radius-card)] text-left shadow-float transition-shadow hover:shadow-lift aria-pressed:ring-2 aria-pressed:ring-gold"
            >
              <div className="relative">
                {c.photo ? (
                  <ImageWithFallback
                    src={c.photo.url}
                    alt=""
                    className="h-72 w-full object-cover transition-transform duration-700 group-hover:scale-105 lg:h-96"
                  />
                ) : (
                  <div className="h-72 bg-gradient-to-br from-forest-soft to-midnight lg:h-96" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/20 to-transparent" aria-hidden />
                <div className="depth-1 absolute inset-x-0 bottom-0 p-5">
                  <p className="font-serif text-headline-md text-white">{c.city}</p>
                  <p className="mt-1 flex items-center justify-between text-body-sm text-forest-100">
                    <span>{c.state}</span>
                    <span className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-label-md text-white backdrop-blur">
                      <Building2 className="size-3.5" aria-hidden />
                      <span className="num">{c.count}</span>
                    </span>
                  </p>
                </div>
              </div>
            </Tilt>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function HotelCard({ h }: { h: HotelListItem }) {
  return (
    <Tilt as={Link} to={`/h/${h.slug}`} max={5} className="card group flex h-full flex-col overflow-hidden transition-shadow duration-500 hover:shadow-lift">
      <div className="relative overflow-hidden">
        {h.heroPhoto ? (
          <ImageWithFallback
            src={h.heroPhoto.url}
            alt={h.heroPhoto.alt}
            className="aspect-[16/11] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="aspect-[16/11] bg-gradient-to-br from-forest-50 to-parchment-alt" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-midnight/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden
        />
        {h.directDiscountPercent > 0 && (
          <StatusBadge tone="accent" className="absolute top-3 right-3">
            {h.directDiscountPercent}% off direct
          </StatusBadge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center gap-2">
          {h.verified && (
            <StatusBadge tone="trust" icon={<BadgeCheck className="size-3 text-emerald" aria-hidden />}>
              Verified
            </StatusBadge>
          )}
          {h.rating.average !== null && (
            <span className="inline-flex items-center gap-1 text-label-md text-forest">
              <Star className="size-3.5 fill-gold text-gold" aria-hidden />
              <span className="num">{h.rating.average.toFixed(1)}</span>
              <span className="text-slate">({h.rating.count})</span>
            </span>
          )}
        </div>
        <h3 className="text-headline-sm transition-colors group-hover:text-forest-soft">{h.name}</h3>
        <p className="flex items-center gap-1 text-body-sm text-slate">
          <MapPin className="size-3.5 text-terracotta" aria-hidden />
          {[h.locality, h.city].filter(Boolean).join(', ')}
        </p>
        <p className="text-body-sm text-slate">{h.tagline}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <p className="text-body-sm text-slate">
            {h.fromRatePaise ? (
              <>
                From <span className="num text-[18px] font-bold text-forest">{formatINR(h.fromRatePaise)}</span> / night
              </>
            ) : (
              'See rates'
            )}
          </p>
          <span className="flex size-9 items-center justify-center rounded-full bg-forest-50 text-forest transition-all duration-300 group-hover:bg-forest group-hover:text-champagne">
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Tilt>
  );
}

function Offers({ hotels }: { hotels: HotelListItem[] }) {
  const offers = hotels
    .filter((h) => h.directDiscountPercent > 0)
    .sort((a, b) => b.directDiscountPercent - a.directDiscountPercent)
    .slice(0, 3);
  if (!offers.length) return null;
  return (
    <section aria-labelledby="offers-title" className="page-container pt-20">
      <Reveal className="relative overflow-hidden rounded-[var(--radius-sheet)] bg-gradient-to-br from-forest via-forest-deep to-midnight p-6 text-white shadow-lift sm:p-10 lg:p-12">
        <div className="orb -top-24 -right-16 size-80 bg-gold/25" aria-hidden />
        <div className="orb -bottom-32 left-10 size-72 bg-forest-soft/60" aria-hidden />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-center">
          <div>
            <p className="eyebrow-gold text-champagne">Special offers</p>
            <h2 id="offers-title" className="mt-3 text-headline-md text-white lg:text-headline-lg">
              Direct-booking savings, <span className="text-gradient-gold">applied automatically.</span>
            </h2>
            <p className="mt-3 text-body-md text-forest-100">No codes to hunt for. The discount is already in every price you see.</p>
          </div>
          <ul className={`grid gap-3 ${offers.length > 1 ? 'sm:grid-cols-2' : ''} ${offers.length > 2 ? 'xl:grid-cols-3' : ''}`}>
            {offers.map((h, i) => (
              <Reveal as="li" key={h.id} delay={i * 110}>
                <Tilt
                  as={Link}
                  to={`/h/${h.slug}`}
                  max={6}
                  className="glass-dark flex h-full flex-col gap-3 rounded-[var(--radius-card)] p-5 transition-colors hover:bg-white/10"
                >
                  <p className="depth-1 font-serif text-[44px] leading-none font-semibold text-gradient-gold">
                    <span className="num">{h.directDiscountPercent}%</span>
                  </p>
                  <p className="text-label-sm uppercase tracking-[0.14em] text-champagne/80">off when you book direct</p>
                  <p className="mt-auto truncate text-label-lg text-white">{h.name}</p>
                  <p className="-mt-2 truncate text-body-sm text-forest-200">{h.city}</p>
                </Tilt>
              </Reveal>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

/** Suite landing ("Find a stay that feels like yours" — Stitch bookmystay.html) listing live properties. */
export function HomePage() {
  const hotels = useQuery({ queryKey: ['hotels', 'public'], queryFn: publicBookingService.listHotels, staleTime: 5 * 60_000 });
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const visible = useMemo(() => (hotels.data ?? []).filter((h) => matches(h, query) && (!city || h.city === city)), [hotels.data, query, city]);
  const filtered = Boolean(query.trim() || city);

  useEffect(() => {
    document.title = 'BookMyStay — Book direct with independent hotels';
  }, []);

  return (
    <>
      <Hero hotels={hotels.data} onSearch={setQuery} />
      <Promises />
      {hotels.data && <Destinations hotels={hotels.data} active={city} onPick={setCity} />}

      <section id="collection" aria-labelledby="collection-title" className="page-container scroll-mt-28 pt-20">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow-gold">The collection</p>
            <h2 id="collection-title" className="mt-2 text-headline-md lg:text-headline-lg">
              Stay a little longer.
            </h2>
          </div>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCity('');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-label-md text-forest shadow-soft transition-colors hover:border-forest"
            >
              <X className="size-3.5" aria-hidden />
              {[city, query.trim() && `“${query.trim()}”`].filter(Boolean).join(' · ')} · Show all
            </button>
          )}
        </Reveal>

        <div className="mt-8">
          {hotels.isLoading ? (
            <LoadingSkeleton variant="card" count={3} label="Loading stays" />
          ) : hotels.error ? (
            <div className="card">
              <EmptyState
                tone="error"
                title="Stays didn’t load"
                description={errorMessage(hotels.error)}
                action={<Button onClick={() => void hotels.refetch()}>Try again</Button>}
              />
            </div>
          ) : !hotels.data?.length ? (
            <div className="card">
              <EmptyState title="No properties are taking bookings yet" description="Please check back soon." />
            </div>
          ) : !visible.length ? (
            <div className="card">
              <EmptyState
                icon={<Search className="size-6" />}
                title="No stays match your search"
                description="Try another city or area, or browse the full collection."
              />
            </div>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" style={{ perspective: '1600px' }}>
              {visible.map((h, i) => (
                <Reveal as="li" key={h.id} delay={(i % 3) * 100}>
                  <HotelCard h={h} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>

      {hotels.data && <Offers hotels={hotels.data} />}
      <div className="pb-10" />
    </>
  );
}
