import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HomeNewsAndEvents } from '@/components/HomeNewsAndEvents';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { mergeCmsEvents } from '@/lib/eventsData';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { mergeCmsNews } from '@/lib/newsData';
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
    title: getDict(l).nav.media,
    path: '/media-centre',
  });
}

export default async function MediaCentrePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const emptyList = { data: [], meta: { page: 1, limit: 4, total: 0, totalPages: 1 } };
  const [newsRes, eventsRes] = await Promise.all([
    list('news', locale, { limit: 4 }).catch(() => emptyList),
    list('events', locale, { limit: 4 }).catch(() => emptyList),
  ]);

  const newsItems = mergeCmsNews(newsRes.data, locale).slice(0, 3);
  const eventItems = mergeCmsEvents(eventsRes.data, locale).slice(0, 3);

  const channels = [
    {
      title: d.nav.news,
      description: 'Announcements, infrastructure milestones, and stories from member NRENs.',
      href: lp(locale, '/media-centre/news'),
    },
    {
      title: d.nav.events,
      description: 'Conferences, technical workshops, webinars, and training sessions.',
      href: lp(locale, '/media-centre/events'),
    },
    {
      title: d.nav.videos,
      description: 'Conference recaps and talks, plus the full archive on video.wacren.net.',
      href: lp(locale, '/media-centre/videos'),
    },
    {
      title: d.nav.photos,
      description: 'Event galleries and community highlights from photos.wacren.net.',
      href: lp(locale, '/media-centre/photos'),
    },
    {
      title: d.nav.resources,
      description: 'Policy documents, technical guides, reports, and presentations.',
      href: lp(locale, '/media-centre/resources'),
    },
    {
      title: d.nav.newsletters,
      description: 'Monthly and quarterly WACREN community newsletter editions.',
      href: lp(locale, '/newsletters'),
    },
  ];

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {d.nav.media}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            News, events, videos, photo galleries, publications, and newsletters from the WACREN community.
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
          <div className="grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {channels.map((c, idx) => (
              <Link
                key={c.href}
                href={c.href}
                className="group block py-7 transition sm:border-b sm:border-line sm:px-6 lg:px-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-brand-text">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-text"
                  />
                </div>
                <h2 className="mt-3 text-xl font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text">
                  {c.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {c.description}
                </p>
              </Link>
            ))}
          </div>
        </Reveal>
      </Container>

      <HomeNewsAndEvents
        newsTitle={d.nav.news}
        newsAllLabel={d.common.all}
        newsAllHref={lp(locale, '/media-centre/news')}
        newsItems={newsItems.map((n) => ({
          id: n.id,
          title: n.title,
          excerpt: n.excerpt,
          date: n.dateLabel,
          href: n.href,
          image: n.image,
        }))}
        eventsTitle={d.nav.events}
        eventsAllLabel={d.common.all}
        eventsAllHref={lp(locale, '/media-centre/events')}
        eventItems={eventItems.map((e) => ({
          id: e.id,
          title: e.title,
          dateLabel: e.dateLabel,
          location: e.location,
          href: e.href,
          image: e.image,
        }))}
      />
    </>
  );
}
