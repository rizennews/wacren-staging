import type { Metadata } from 'next';
import { NewsDirectory } from '@/components/NewsDirectory';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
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
    title: getDict(l).nav.news,
    path: '/media-centre/news',
  });
}

export default async function NewsList({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const sp = await searchParams;
  const tagParam = Array.isArray(sp?.tag) ? sp.tag[0] : sp?.tag;
  const tag = tagParam?.trim() ? tagParam.trim() : undefined;

  const res = await list('news', locale, { limit: 100, ...(tag ? { tag } : {}) }).catch(() => ({
    data: [],
    meta: { page: 1, limit: 100, total: 0, totalPages: 1 },
  }));
  // With a tag filter active, an empty CMS result must stay empty — never fall back to the unfiltered seed list.
  const items = tag && res.data.length === 0 ? [] : mergeCmsNews(res.data, locale);

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            WACREN {d.nav.news}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Announcements, infrastructure milestones, and stories from research and education networks across West and Central Africa.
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
        <NewsDirectory items={items} activeTag={tag} clearHref={lp(locale, '/media-centre/news')} />
      </Container>
    </>
  );
}
