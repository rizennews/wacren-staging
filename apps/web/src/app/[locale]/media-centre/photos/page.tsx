import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({
    locale: l,
    title: getDict(l).nav.photos,
    path: '/media-centre/photos',
  });
}

const PHOTO_ALBUMS = [
  {
    id: 'wacren-2026',
    title: 'WACREN 2026 Annual Conference',
    dateLabel: 'Mar 2026',
    image: '/hero/slide-1.jpg',
    href: 'https://photos.wacren.net',
  },
  {
    id: 'regional-nrens',
    title: 'Regional Infrastructure & NRENs',
    dateLabel: 'Feb 2026',
    image: '/hero/slide-2.jpg',
    href: 'https://photos.wacren.net',
  },
  {
    id: 'capacity-building',
    title: 'Capacity Building & Workshops',
    dateLabel: 'Jan 2026',
    image: '/hero/slide-3.jpg',
    href: 'https://photos.wacren.net',
  },
  {
    id: 'nren-academy',
    title: 'NREN Academy Engineering Bootcamp',
    dateLabel: 'Nov 2025',
    image: '/services/capacity.jpg',
    href: 'https://photos.wacren.net',
  },
  {
    id: 'libsense-symposium',
    title: 'LIBSENSE Open Science Symposium',
    dateLabel: 'Oct 2025',
    image: '/services/hosting.jpg',
    href: 'https://photos.wacren.net',
  },
  {
    id: 'noc-operations',
    title: 'Regional NOC & Network Operations',
    dateLabel: 'Sep 2025',
    image: '/services/noc.jpg',
    href: 'https://photos.wacren.net',
  },
];

export default async function PhotosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            WACREN {d.nav.photos}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Moments from WACREN conferences, technical workshops, and community gatherings across West and Central Africa.
          </p>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] h-8 w-full fill-[var(--steadymeet-canvas)] sm:h-12"
        >
          <path d="M0,0 C360,56 1080,56 1440,0 L1440,56 L0,56 Z" />
        </svg>
      </section>

      <Container className="py-12 sm:py-16">
        <Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PHOTO_ALBUMS.map((album) => (
              <a
                key={album.id}
                href={album.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={album.title}
                className="group block focus:outline-none"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line/80 bg-ice">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={album.image}
                    alt={album.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                  />
                </div>
              </a>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 sm:flex-row">
            <p className="text-sm text-muted">
              Looking for full conference albums and event galleries?
            </p>
            <a
              href="https://photos.wacren.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
            >
              <span>Visit photos.wacren.net</span>
              <ExternalLink aria-hidden className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
