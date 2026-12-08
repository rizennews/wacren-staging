import type { Metadata } from 'next';
import { EventsDirectory } from '@/components/EventsDirectory';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { mergeCmsEvents } from '@/lib/eventsData';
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
    title: getDict(l).nav.events,
    path: '/media-centre/events',
  });
}

export default async function EventsList({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const res = await list('events', locale, { limit: 100 }).catch(() => ({
    data: [],
    meta: { page: 1, limit: 100, total: 0, totalPages: 1 },
  }));
  const items = mergeCmsEvents(res.data, locale);

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            WACREN {d.nav.events}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Discover upcoming conferences, technical workshops, and training sessions across West and Central Africa.
          </p>
          <div className="mt-8">
            <a
              href="#events-list"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-7 py-2.5 text-sm font-semibold text-navy transition hover:bg-sky"
            >
              Browse all events
            </a>
          </div>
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

      <div id="events-list">
        <Container className="py-12 sm:py-16">
          <EventsDirectory items={items} />
        </Container>
      </div>
    </>
  );
}
