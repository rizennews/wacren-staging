import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Play } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { fmtDate, getDict, isLocale, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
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
    title: getDict(l).nav.videos,
    path: '/media-centre/videos',
  });
}

interface VideoShowcaseItem {
  id: string;
  title: string;
  dateLabel: string;
  image: string;
  href: string;
  external?: boolean;
}

const FALLBACK_VIDEOS: VideoShowcaseItem[] = [
  {
    id: 'wacren-2026-recap',
    title: 'WACREN 2026 Annual Conference Recap',
    dateLabel: 'Mar 2026',
    image: '/hero/slide-1.jpg',
    href: 'https://www.youtube.com/watch?v=DVtERPfLv6I',
    external: true,
  },
  {
    id: 'ac4-connectivity',
    title: 'AfricaConnect4: Connecting West & Central Africa',
    dateLabel: 'Feb 2026',
    image: '/hero/slide-2.jpg',
    href: 'https://video.wacren.net',
    external: true,
  },
  {
    id: 'libsense-open-science',
    title: 'LIBSENSE Open Science & Repositories in Africa',
    dateLabel: 'Jan 2026',
    image: '/services/hosting.jpg',
    href: 'https://video.wacren.net',
    external: true,
  },
];

export default async function VideosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const res = await list('videos', locale, { limit: 12 }).catch(() => ({
    data: [],
    meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
  }));

  const items: VideoShowcaseItem[] =
    res.data.length > 0
      ? res.data.map((v) => ({
          id: String(v.id),
          title: v.title ?? '',
          dateLabel: v.publishedAt ? fmtDate(v.publishedAt, locale) : '',
          image: v.coverImage?.url ?? v.thumbnail?.url ?? '/hero/slide-1.jpg',
          href: hrefFor('videos', locale, v),
          external: false,
        }))
      : FALLBACK_VIDEOS;

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            WACREN {d.nav.videos}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Conference recaps, technical sessions, and community stories from across West and Central Africa.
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
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((v) => {
              const card = (
                <>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line/80 bg-navy">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.image}
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-[#002642]/30 transition group-hover:bg-[#002642]/20"
                    />
                    <span
                      aria-hidden
                      className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-navy shadow-lg transition duration-300 group-hover:scale-110 group-hover:bg-white"
                    >
                      <Play aria-hidden className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>
                  {v.dateLabel && (
                    <p className="mt-4 font-mono text-xs font-semibold text-brand-text">
                      {v.dateLabel}
                    </p>
                  )}
                  <h2 className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-navy transition-colors group-hover:text-brand-text">
                    {v.title}
                  </h2>
                </>
              );

              return v.external ? (
                <a
                  key={v.id}
                  href={v.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block focus:outline-none"
                >
                  {card}
                </a>
              ) : (
                <Link
                  key={v.id}
                  href={v.href}
                  className="group block focus:outline-none"
                >
                  {card}
                </Link>
              );
            })}
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 sm:flex-row">
            <p className="text-sm text-muted">
              Looking for full conference recordings and archived sessions?
            </p>
            <a
              href="https://video.wacren.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
            >
              <span>Visit video.wacren.net</span>
              <ExternalLink aria-hidden className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
