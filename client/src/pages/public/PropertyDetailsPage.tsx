import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, CalendarCheck2, Check, Clock3, MapPin, MessageCircle, Minus, Percent, RefreshCw, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ImageWithFallback } from '../../components/ImageWithFallback';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { Reveal, Tilt, useParallax } from '../../components/motion';
import { StatusBadge } from '../../components/StatusBadge';
import { usePublicHotel } from '../../hooks/usePublicHotel';
import { usePolicies } from '../../modules/booking/hooks';
import { StaySearchBar } from '../../modules/booking/StaySearchBar';
import { stayQueryString, useStayParams } from '../../modules/booking/useStayParams';
import { ApiError } from '../../services/api';
import { publicBookingService } from '../../services/booking.service';
import type { PublicHotel } from '../../types/api';
import { formatINR, formatTime, initials, whatsappLink } from '../../utils/format';

function RatingChip({ hotel }: { hotel: PublicHotel }) {
  if (!hotel.rating.count) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-parchment-alt px-3 py-1.5 text-label-md text-forest ring-1 ring-gold/30">
      <Star className="size-3.5 fill-gold text-gold" aria-hidden />
      <span className="num">{hotel.rating.average?.toFixed(1)} / 5</span>
      <span className="text-slate">· {hotel.rating.count} direct guest reviews</span>
    </span>
  );
}

function Hero({ hotel }: { hotel: PublicHotel }) {
  const hero = hotel.photos.find((p) => p.isHero) ?? hotel.photos[0];
  const parallax = useParallax<HTMLDivElement>(0.2);
  return (
    <>
      {/* Immersive full-bleed backdrop; the content panel floats over its lower edge. */}
      <section
        aria-hidden={!hero?.caption}
        className="relative isolate h-[44vh] min-h-[300px] overflow-hidden bg-midnight sm:h-[52vh] lg:h-[62vh] lg:max-h-[640px]"
      >
        {hero && (
          <div ref={parallax} data-parallax className="absolute inset-0 -z-10 will-change-transform">
            <ImageWithFallback src={hero.url} alt={hero.alt} className="h-full w-full object-cover" fetchPriority="high" loading="eager" />
          </div>
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight/85 via-midnight/20 to-midnight/30" />
        {hero?.caption && (
          <div className="page-container flex h-full items-end justify-end pb-24 lg:pb-32">
            <figure className="glass-dark hidden max-w-xs rounded-2xl px-5 py-4 animate-fade-in sm:block">
              <p className="font-serif text-headline-sm text-white">{hero.caption}</p>
              <p className="text-body-sm text-forest-100">
                {hotel.address.city}, {hotel.address.state}
              </p>
            </figure>
          </div>
        )}
      </section>

      <section className="page-container relative z-10 -mt-20 grid gap-5 lg:-mt-28 lg:grid-cols-[1.6fr_1fr]">
        <div className="card-elevated flex flex-col gap-5 bg-white/90 p-6 backdrop-blur-xl animate-slide-up lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <RatingChip hotel={hotel} />
            {hotel.verified && (
              <StatusBadge tone="trust" icon={<BadgeCheck className="size-3.5 text-emerald" aria-hidden />}>
                Verified property
              </StatusBadge>
            )}
            {hotel.address.locality && (
              <span className="inline-flex items-center gap-1 text-label-sm uppercase tracking-[0.12em] text-terracotta">
                <MapPin className="size-3.5" aria-hidden /> {hotel.address.locality}
              </span>
            )}
          </div>
          <div>
            <p className="eyebrow-gold mb-3">{hotel.name}</p>
            <h1 className="text-display-sm lg:text-display-lg">{hotel.tagline || hotel.name}</h1>
          </div>
          {hotel.story && <p className="max-w-2xl text-body-lg text-slate">{hotel.story}</p>}
          {hotel.highlights.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-4">
              {hotel.highlights.map((h) => (
                <div key={h.label}>
                  <dt className="text-label-sm uppercase tracking-[0.1em] text-sage">{h.label}</dt>
                  <dd className="mt-1 font-serif text-[17px] font-semibold text-forest">{h.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:pt-16">
          <Tilt
            max={6}
            className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-forest via-forest-deep to-midnight p-6 text-white shadow-lift"
          >
            <div className="orb -top-16 -right-10 size-48 bg-gold/30" aria-hidden />
            <span className="depth-1 relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-champagne to-gold text-forest-deep shadow-gold">
              <Percent className="size-5" aria-hidden />
            </span>
            <p className="depth-1 relative mt-4 font-serif text-headline-sm text-white">Book direct, save {hotel.policies.directDiscountPercent}%</p>
            <p className="relative mt-1 text-body-sm text-forest-100">
              The direct-booking discount is applied automatically. No platform mark-ups, no convenience fees on UPI.
            </p>
          </Tilt>
          <StayEssentials hotel={hotel} aside />
        </div>
      </section>
    </>
  );
}

function StayEssentials({ hotel, aside = false }: { hotel: PublicHotel; aside?: boolean }) {
  const items = [
    { icon: CalendarCheck2, label: 'Check-in', value: `From ${formatTime(hotel.checkInTime)}` },
    { icon: Clock3, label: 'Check-out', value: `By ${formatTime(hotel.checkOutTime)}` },
    {
      icon: RefreshCw,
      label: 'Cancellation',
      value: hotel.policies.freeCancellationHours > 0 ? `Free up to ${hotel.policies.freeCancellationHours}h before check-in` : 'See booking terms',
    },
    { icon: ShieldCheck, label: 'Pricing', value: 'GST shown separately, before you pay' },
  ];
  return (
    <section
      aria-labelledby={aside ? undefined : 'essentials'}
      aria-label={aside ? 'Stay essentials' : undefined}
      className={aside ? 'hidden lg:block' : 'page-container mt-6 lg:hidden'}
    >
      {!aside && (
        <h2 id="essentials" className="sr-only">
          Stay essentials
        </h2>
      )}
      <ul className={aside ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 gap-3 sm:grid-cols-2'}>
        {items.map(({ icon: Icon, label, value }, i) => (
          <Reveal as="li" key={label} delay={i * 80} className="card card-hover flex items-center gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-terracotta ring-1 ring-gold/20">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-label-sm uppercase text-sage">{label}</p>
              <p className="text-label-lg text-forest">{value}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function Gallery({ hotel }: { hotel: PublicHotel }) {
  const photos = hotel.photos.filter((p) => !p.isHero).slice(0, 5);
  if (!photos.length) return null;
  return (
    <section aria-labelledby="gallery" className="page-container mt-14">
      <Reveal>
        <p className="eyebrow-gold">Real photos, taken at the property</p>
        <h2 id="gallery" className="mt-2 text-headline-md lg:text-headline-lg">
          Inside {hotel.name}
        </h2>
      </Reveal>
      <Reveal className="scrollbar-none mt-6 -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:auto-rows-[200px] md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 lg:auto-rows-[240px]">
        {photos.map((p, i) => (
          <figure
            key={p.url}
            className={`group relative w-[78%] shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] shadow-float transition-shadow duration-500 hover:shadow-lift md:w-auto ${i === 0 ? 'md:col-span-2 md:row-span-2' : ''}`}
          >
            <ImageWithFallback
              src={p.url}
              alt={p.alt}
              className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 md:aspect-auto"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/50 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100"
              aria-hidden
            />
            {p.caption && (
              <figcaption className="glass absolute bottom-3 left-3 rounded-full px-3 py-1 text-label-md text-forest shadow-none">{p.caption}</figcaption>
            )}
          </figure>
        ))}
      </Reveal>
    </section>
  );
}

function Amenities({ hotel }: { hotel: PublicHotel }) {
  if (!hotel.amenities.length) return null;
  return (
    <section aria-labelledby="amenities" className="page-container mt-14">
      <Reveal>
        <p className="eyebrow-gold">Facilities &amp; amenities</p>
        <h2 id="amenities" className="mt-2 text-headline-md">
          What’s included
        </h2>
      </Reveal>
      <Reveal as="ul" delay={80} className="mt-5 flex flex-wrap gap-2.5">
        {hotel.amenities.map((a) => (
          <li
            key={a}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white/90 px-4 py-2.5 text-label-md text-forest shadow-soft transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-float"
          >
            <Sparkles className="size-3.5 text-gold" aria-hidden />
            {a}
          </li>
        ))}
      </Reveal>
    </section>
  );
}

/**
 * Stitch "Why booking direct is superior" table — but only with facts we actually hold: the owner's own
 * direct vs typical OTA tariff for the entry room, and the hotel's own policies. No claims about OTAs'
 * terms that we can't verify.
 */
function DirectComparison({ hotel }: { hotel: PublicHotel }) {
  const { data: rooms } = useQuery({ queryKey: ['room-types', hotel.id], queryFn: () => publicBookingService.roomTypes(hotel.id), staleTime: 5 * 60_000 });
  const entry = rooms?.find((r) => r.otaRatePaise) ?? rooms?.[0];
  if (!entry) return null;
  const direct = Math.round(entry.baseRatePaise * (1 - hotel.policies.directDiscountPercent / 100));
  const rows: { label: string; direct: React.ReactNode; ota: React.ReactNode }[] = [
    {
      label: `Room tariff per night (${entry.name})`,
      direct: <span className="num font-semibold text-forest">{formatINR(direct)}</span>,
      ota: entry.otaRatePaise ? <span className="num">{formatINR(entry.otaRatePaise)}</span> : '—',
    },
    {
      label: 'Direct-booking privilege',
      direct: entry.directPrivilege || 'Best available rate',
      ota: <Minus className="mx-auto size-4 text-sage" aria-label="Not included" />,
    },
    { label: 'Convenience fee on UPI', direct: <span className="text-emerald">₹0</span>, ota: 'As per platform' },
    { label: 'Talk to the hotel directly', direct: 'WhatsApp the host anytime', ota: 'Via platform support' },
    {
      label: 'Free cancellation',
      direct: hotel.policies.freeCancellationHours ? `Up to ${hotel.policies.freeCancellationHours}h before check-in` : 'See policy',
      ota: 'As per listing',
    },
  ];
  return (
    <section aria-labelledby="compare" className="page-container mt-14">
      <p className="eyebrow-gold flex justify-center">Transparent value</p>
      <h2 id="compare" className="mt-2 text-center text-headline-md lg:text-headline-lg">
        Why booking direct is better
      </h2>
      <p className="mx-auto mt-2 max-w-2xl text-center text-body-md text-slate">
        Travel platforms charge hotels a commission on every booking. When you book here, that saving comes back to you.
      </p>
      <Reveal className="card-elevated mt-8 overflow-x-auto">
        <table className="w-full text-left text-body-sm">
          <thead>
            <tr>
              <th scope="col" className="bg-parchment-alt px-4 py-3 font-sans text-label-md text-slate">
                <span className="sr-only">Benefit</span>
              </th>
              <th scope="col" className="bg-gradient-to-b from-forest-soft to-forest px-4 py-4 text-center font-sans text-label-md text-champagne">
                Book direct
              </th>
              <th scope="col" className="bg-parchment-alt px-4 py-3 text-center font-sans text-label-md text-slate">
                Typical OTA listing
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="px-4 py-3 font-sans font-normal text-slate">
                  {r.label}
                </th>
                <td className="bg-forest-50/60 px-4 py-3 text-center text-ink">
                  <span className="inline-flex items-center gap-1">
                    <Check className="size-3.5 text-emerald" aria-hidden /> {r.direct}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-slate">{r.ota}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </section>
  );
}

function Policies({ slug }: { slug: string }) {
  const { data } = usePolicies(slug);
  if (!data?.length) return null;
  const order = ['cancellation', 'checkin', 'id_proof', 'children', 'parking', 'pets', 'smoking', 'payment'];
  const sorted = [...data].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  return (
    <section aria-labelledby="policies" className="page-container mt-14">
      <h2 id="policies" className="text-headline-md">
        Good to know
      </h2>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {sorted.map((p) => (
          <details key={p.type} className="card group p-5 transition-shadow duration-300 open:shadow-float hover:shadow-float" open={p.type === 'cancellation'}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-label-lg text-forest">
              {p.title}
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest transition-transform duration-300 group-open:rotate-45 group-open:bg-forest group-open:text-champagne"
                aria-hidden
              >
                +
              </span>
            </summary>
            <p className="mt-2 text-body-sm text-slate">{p.body}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Reviews({ hotel }: { hotel: PublicHotel }) {
  if (!hotel.reviews.length) return null;
  return (
    <section aria-labelledby="reviews" className="page-container mt-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow-gold">Unfiltered guest experiences</p>
          <h2 id="reviews" className="mt-2 text-headline-md lg:text-headline-lg">
            Honest words from direct bookers
          </h2>
        </div>
        {hotel.rating.average !== null && (
          <p className="flex items-center gap-1 text-label-lg text-forest">
            <span className="num">{hotel.rating.average.toFixed(1)}</span>
            <span className="flex" aria-label={`${hotel.rating.average} out of 5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className={`size-4 ${i < Math.round(hotel.rating.average!) ? 'fill-gold text-gold' : 'text-line-strong'}`} aria-hidden />
              ))}
            </span>
          </p>
        )}
      </div>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {hotel.reviews.map((r, idx) => (
          <Reveal as="li" key={`${r.author}-${r.text.slice(0, 12)}`} delay={(idx % 3) * 100}>
            <Tilt max={4} className="card flex h-full flex-col gap-4 p-6 transition-shadow duration-500 hover:shadow-lift">
              <span className="pointer-events-none absolute top-3 right-5 font-serif text-[72px] leading-none text-gold/20" aria-hidden>
                “
              </span>
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-forest-soft to-forest-deep text-label-md text-champagne shadow-soft">
                  {initials(r.author)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label-lg text-ink">{r.author}</p>
                  <p className="text-body-sm text-slate">
                    {[r.city, r.stayedAt && `Stayed ${new Date(`${r.stayedAt}-01`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                </div>
                {r.source === 'direct' && <StatusBadge tone="success">Direct guest</StatusBadge>}
              </div>
              <blockquote className="font-serif text-body-md text-ink italic">“{r.text}”</blockquote>
              <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-body-sm">
                <span className="text-slate">{r.roomTypeName}</span>
                {r.savedPaise > 0 && <span className="num font-semibold text-terracotta">Saved {formatINR(r.savedPaise)}</span>}
              </div>
            </Tilt>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function Contact({ hotel }: { hotel: PublicHotel }) {
  const address = [
    hotel.address.line1,
    hotel.address.line2,
    hotel.address.locality,
    `${hotel.address.city} ${hotel.address.pincode}`.trim(),
    hotel.address.state,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <section aria-labelledby="contact" className="page-container mt-14 mb-16">
      <Reveal className="relative flex flex-col gap-6 overflow-hidden rounded-[var(--radius-sheet)] bg-gradient-to-br from-forest via-forest-deep to-midnight p-6 text-white shadow-lift md:flex-row md:items-center md:justify-between lg:p-12">
        <div className="orb -top-20 right-1/4 size-72 bg-gold/20" aria-hidden />
        <div className="relative">
          <p className="eyebrow-gold mb-3 text-champagne">Location &amp; contact</p>
          <h2 id="contact" className="text-headline-md text-white">
            Questions before you book?
          </h2>
          <p className="mt-2 flex max-w-xl items-start gap-2 text-body-md text-forest-100">
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
            {address}
          </p>
        </div>
        <div className="relative flex flex-wrap gap-3">
          <Link to={`/h/${hotel.slug}/chat`}>
            <Button
              variant="secondary"
              size="lg"
              icon={<Sparkles className="size-5" aria-hidden />}
              tabIndex={-1}
              className="border-white/70 bg-white/5 text-white hover:border-white hover:bg-white/10"
            >
              Ask our AI concierge
            </Button>
          </Link>
          {hotel.contact.whatsapp && (
            <a href={whatsappLink(hotel.contact.whatsapp, `Namaste! I'd like to know more about ${hotel.name}.`)} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" size="lg" icon={<MessageCircle className="size-5" aria-hidden />} tabIndex={-1}>
                Chat with Host on WhatsApp
              </Button>
            </a>
          )}
        </div>
      </Reveal>
    </section>
  );
}

export function PropertyDetailsPage() {
  const { data: hotel, isLoading, error, refetch } = usePublicHotel();
  const stay = useStayParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (hotel) document.title = `${hotel.name} · Book direct`;
  }, [hotel]);

  if (isLoading) {
    return (
      <div className="page-container py-10">
        <LoadingSkeleton variant="hero" label="Loading hotel" />
      </div>
    );
  }
  if (error || !hotel) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="page-container py-16">
        <EmptyState
          tone={notFound ? 'default' : 'error'}
          icon={<MapPin className="size-6" />}
          title={notFound ? 'We couldn’t find this property' : 'This page didn’t load'}
          description={notFound ? 'The link may be outdated. Please check with the hotel.' : 'Your connection may be slow. Please try again.'}
          action={!notFound && <Button onClick={() => void refetch()}>Try again</Button>}
        />
      </div>
    );
  }

  return (
    <>
      <Hero hotel={hotel} />
      <section aria-label="Check availability" className="page-container relative z-10 mt-6">
        <StaySearchBar
          initial={stay}
          directDiscountPercent={hotel.policies.directDiscountPercent}
          onSearch={(s) => navigate(`/h/${hotel.slug}/rooms?${stayQueryString(s)}`)}
        />
      </section>
      <StayEssentials hotel={hotel} />
      <Gallery hotel={hotel} />
      <Amenities hotel={hotel} />
      <DirectComparison hotel={hotel} />
      <Reviews hotel={hotel} />
      <Policies slug={hotel.slug} />
      <Contact hotel={hotel} />
    </>
  );
}
