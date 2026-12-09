import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, LayoutGrid } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet, textOf } from '@/lib/api';
import { fmtDate, getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { getScrapedJobBySlug } from '@/lib/scrapedJobs';
import { buildMetadata } from '@/lib/seo';

const FALLBACK_JOBS: Record<
  string,
  {
    title: string;
    location: string;
    status: 'Open' | 'Closed';
    closesLabel: string;
    summary: string;
    paragraphs: string[];
  }
> = {
  'regional-noc-engineer': {
    title: 'Regional Network Operations (NOC) Engineer',
    location: 'Dakar, Senegal / Hybrid',
    status: 'Open',
    closesLabel: 'Open until filled',
    summary:
      'Support the day-to-day monitoring, routing, and incident response of WACREN’s regional research and education backbone.',
    paragraphs: [
      'As a Regional NOC Engineer, you will work with member NRENs across West and Central Africa to maintain high-availability BGP/MPLS circuits, perfSONAR measurement nodes, and federated trust services.',
      'Candidates should have hands-on experience with multi-vendor routing platforms, Linux systems administration, and network telemetry.',
    ],
  },
  'open-science-specialist': {
    title: 'Open Science & Repository Specialist',
    location: 'Accra, Ghana',
    status: 'Closed',
    closesLabel: 'Closed',
    summary:
      'Coordinate LIBSENSE open science workshops, institutional repository deployments, and FAIR data training across member universities.',
    paragraphs: [
      'This role supported West and Central African universities in adopting open access repositories and national open science policies.',
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/jobs/${encodeURIComponent(slug)}?locale=${l}`, ['jobs']).catch(() => null);
  const fallback = getScrapedJobBySlug(slug);
  const title = cms?.title ?? fallback?.title ?? getDict(l).nav.careers;
  return buildMetadata({ locale: l, title, path: `/about-us/careers/${slug}` });
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/jobs/${encodeURIComponent(slug)}?locale=${locale}`, ['jobs']).catch(() => null);
  const fallback = getScrapedJobBySlug(slug);

  if (!cms && !fallback) notFound();

  const title = cms?.title ?? fallback!.title;
  const location = cms?.location ?? fallback?.location ?? 'Accra, Ghana';
  const closesLabel = cms?.closesAt
    ? fmtDate(cms.closesAt, locale)
    : fallback?.closesAt
      ? fmtDate(fallback.closesAt, locale)
      : undefined;
  const status = cms?.closesAt
    ? new Date(cms.closesAt).getTime() >= Date.now()
      ? 'Open'
      : 'Closed'
    : fallback?.open
      ? 'Open'
      : 'Closed';
  const applyUrl = cms?.applyUrl;
  const body =
    typeof cms?.body === 'string' && textOf(cms.body).trim().length > 0
      ? cms.body
      : fallback?.body;

  const sidebarLinks = [
    { label: d.nav.about, href: lp(locale, '/about-us'), active: false },
    { label: d.nav.corporate, href: lp(locale, '/about-us/corporate-information'), active: false },
    { label: d.nav.governance, href: lp(locale, '/governance'), active: false },
    { label: d.nav.secretariat, href: lp(locale, '/about-us/secretariat'), active: false },
    { label: d.nav.careers, href: lp(locale, '/about-us/careers'), active: true },
    { label: d.nav.contact, href: lp(locale, '/contact'), active: false },
  ];

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h1>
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
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
          <Reveal className="min-w-0">
            <dl className="mb-10 divide-y divide-line border-y border-line text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Status</dt>
                <dd className="font-semibold text-brand-text">{status}</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Location</dt>
                <dd className="font-semibold text-navy">{location}</dd>
              </div>
              {closesLabel && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">{d.careers.closes}</dt>
                  <dd className="font-mono text-navy">{closesLabel}</dd>
                </div>
              )}
            </dl>

            {body && (
              <div
                className="text-base leading-relaxed text-muted [&_a]:font-semibold [&_a]:text-brand-text [&_a]:underline [&_a]:underline-offset-2 [&_b]:font-semibold [&_b]:text-navy [&_h3]:mb-2.5 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:tracking-tight [&_h3]:text-navy [&_h4]:mb-2 [&_h4]:mt-7 [&_h4]:text-lg [&_h4]:font-bold [&_h4]:tracking-tight [&_h4]:text-navy [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_p]:mb-4 [&_p]:leading-relaxed [&_strong]:font-semibold [&_strong]:text-navy [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            )}

            {applyUrl && (
              <div className="mt-8">
                <a
                  href={applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-dark"
                >
                  <span>Apply now</span>
                  <ExternalLink aria-hidden className="h-4 w-4" />
                </a>
              </div>
            )}
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.about}
              </h2>
              <nav aria-label={d.nav.about} className="mt-3 space-y-1">
                {sidebarLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.active ? 'page' : undefined}
                    className={
                      item.active
                        ? 'block rounded-xl bg-navy px-3.5 py-2.5 text-sm font-semibold text-white'
                        : 'block rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition hover:bg-ice hover:text-navy'
                    }
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </Reveal>
          </aside>
        </div>

        <div className="mt-16 flex justify-center border-t border-line pt-8">
          <Link
            href={lp(locale, '/about-us/careers')}
            aria-label="All careers"
            title="All careers"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </>
  );
}
