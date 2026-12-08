import type { Metadata } from 'next';
import { CareersDirectory, type CareerListingItem } from '@/components/CareersDirectory';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { fmtDate, getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
import { readScrapedJobs } from '@/lib/scrapedJobs';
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
    title: getDict(l).nav.careers,
    path: '/about-us/careers',
  });
}

export default async function CareersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const emptyList = { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 1 } };
  const [openRes, allRes] = await Promise.all([
    list('jobs', locale, { open: 'true', limit: 50 }).catch(() => emptyList),
    list('jobs', locale, { limit: 50 }).catch(() => emptyList),
  ]);

  const openIds = new Set(openRes.data.map((j) => j.id));

  const jobs: CareerListingItem[] =
    allRes.data.length > 0
      ? allRes.data.map((j) => ({
          id: String(j.id),
          title: j.title ?? '',
          team: j.department ?? j.category?.names?.[locale] ?? j.category?.names?.en ?? 'Secretariat',
          location: j.location ?? 'Accra, Ghana / Remote',
          open: openIds.has(j.id),
          closesLabel: j.closesAt ? fmtDate(j.closesAt, locale) : undefined,
          href: hrefFor('jobs', locale, j),
        }))
      : readScrapedJobs().map((j) => ({
          id: j.slug,
          title: j.title,
          team: j.team,
          location: j.location,
          open: j.open,
          closesLabel: j.closesAt ? fmtDate(j.closesAt, locale) : undefined,
          href: lp(locale, `/about-us/careers/${j.slug}`),
        }));

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {d.nav.careers}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Join the WACREN Secretariat and help build research and education infrastructure across West and Central Africa.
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
        <CareersDirectory jobs={jobs} />
      </Container>
    </>
  );
}
