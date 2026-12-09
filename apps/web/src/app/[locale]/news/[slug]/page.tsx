import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { ShareLinks } from '@/components/Detail';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet, list, SITE_URL, textOf } from '@/lib/api';
import { fmtDate, getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { getNewsBySlug, mergeCmsNews } from '@/lib/newsData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const fallback = getNewsBySlug(slug, l);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/news/${encodeURIComponent(slug)}?locale=${l}`, ['news']).catch(() => null);
  const title = cms?.title ?? fallback?.title ?? getDict(l).nav.news;
  const description = textOf(cms?.excerpt ?? cms?.summary) || fallback?.excerpt;
  return buildMetadata({ locale: l, title, description, path: `/news/${slug}` });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/news/${encodeURIComponent(slug)}?locale=${locale}`, ['news']).catch(() => null);
  const fallback = getNewsBySlug(slug, locale);

  if (!cms && !fallback) notFound();

  const title = cms?.title ?? fallback!.title;
  const excerpt = textOf(cms?.excerpt ?? cms?.summary) || fallback?.excerpt || '';
  const image = cms?.coverImage?.url ?? fallback?.image ?? null;
  const dateLabel = cms?.publishedAt
    ? fmtDate(cms.publishedAt, locale)
    : fallback?.dateLabel ?? '';
  const category = cms?.tags?.[0]?.name ?? cms?.category?.name ?? fallback?.category ?? 'News';
  const author =
    cms?.author?.name ??
    (typeof cms?.author === 'string' ? cms.author : undefined) ??
    fallback?.author;
  const body =
    typeof cms?.body === 'string' && textOf(cms.body).trim().length > 0
      ? cms.body
      : undefined;
  const content = fallback?.content ?? [];

  const cmsList = await list('news', locale, { limit: 100 }).catch(() => ({ data: [] }));
  const allNews = mergeCmsNews(cmsList.data, locale);
  const idx = allNews.findIndex((n) => n.slug === slug.toLowerCase());
  const prev = idx > 0 ? allNews[idx - 1] : null;
  const next = idx >= 0 && idx < allNews.length - 1 ? allNews[idx + 1] : null;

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
            <div className="mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-line/80 bg-white">
              {image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={image}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-sky/70 p-8 dark:bg-[#0f1d2b]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/wacren-logo.png"
                    alt={title}
                    className="h-20 w-auto object-contain sm:h-24"
                  />
                </div>
              )}
            </div>

            <dl className="mb-10 divide-y divide-line border-y border-line text-sm">
              {dateLabel && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Published</dt>
                  <dd className="font-mono text-navy">{dateLabel}</dd>
                </div>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Category</dt>
                <dd className="font-semibold text-brand-text">{category}</dd>
              </div>
              {author && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Author</dt>
                  <dd className="font-medium text-navy">{author}</dd>
                </div>
              )}
            </dl>

            {excerpt && (
              <p className="text-lg font-medium leading-relaxed text-navy sm:text-xl">
                {excerpt}
              </p>
            )}

            {body ? (
              <div
                className="prose prose-slate mt-6 max-w-none overflow-x-auto text-muted [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border-b [&_td]:border-line [&_td]:px-4 [&_td]:py-3 [&_th]:border-b [&_th]:border-line [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:font-semibold [&_th]:text-navy [&_thead]:bg-ice"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            ) : (
              content.length > 0 && (
                <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
                  {content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )
            )}

            <div className="mt-10 border-t border-line pt-6">
              <ShareLinks
                url={`${SITE_URL}${lp(locale, `/news/${slug}`)}`}
                title={title}
                d={d}
              />
            </div>
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.news}
              </h2>
              <nav aria-label="Latest news" className="mt-3 space-y-1">
                {allNews.slice(0, 6).map((n) => {
                  const active = n.slug === slug.toLowerCase();
                  return (
                    <Link
                      key={n.id}
                      href={n.href}
                      className={
                        active
                          ? 'block rounded-xl bg-navy px-3.5 py-2.5 text-sm font-semibold text-white'
                          : 'block rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition hover:bg-ice hover:text-navy'
                      }
                    >
                      {n.title}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 border-t border-line pt-6">
                <p className="text-sm font-semibold text-navy">Media inquiries</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Contact the WACREN communications team for press or media requests.
                </p>
                <Link
                  href={lp(locale, '/contact')}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
                >
                  <span>{d.footer.getInTouch}</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </aside>
        </div>

        <nav
          aria-label="News navigation"
          className="mt-16 flex items-center justify-between border-t border-line pt-8"
        >
          {prev ? (
            <Link
              href={prev.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="line-clamp-1 max-w-[14rem]">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href={lp(locale, '/media-centre/news')}
            aria-label="All news"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" />
          </Link>

          {next ? (
            <Link
              href={next.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <span className="line-clamp-1 max-w-[14rem]">{next.title}</span>
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </Container>
    </>
  );
}
