import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { ShareLinks } from '@/components/Detail';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet, list, SITE_URL, textOf } from '@/lib/api';
import { fmtDate, getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

interface ScrapedNewsletter {
  slug: string;
  rawSlug: string;
  title: string;
  body: string;
  image: string | null;
  publishedAt: string | null;
  issueLabel: string;
}

function cleanNewsletterSlug(rawSlug: string, title: string): string {
  const s = rawSlug.trim();
  if (s && !/^\d+$/.test(s)) return s;
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function readAllScrapedNewsletters(): ScrapedNewsletter[] {
  const candidates = [
    path.resolve(process.cwd(), '../../migration/data/import-preview/newsletters.json'),
    path.resolve(process.cwd(), 'migration/data/import-preview/newsletters.json'),
  ];
  const file = candidates.find((f) => fs.existsSync(f));
  if (!file) return [];

  try {
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(rows)) return [];
    return rows.map((r) => {
      const issueMatch = String(r.issueId ?? '').match(/(\d{4})-q([1-4])/i);
      const issueLabel = issueMatch
        ? `Q${issueMatch[2]} ${issueMatch[1]}`
        : 'Newsletter';
      const image =
        typeof r.coverImageId === 'string' && r.coverImageId.startsWith('dry:')
          ? `https://wacren.net/wp-content/uploads/${r.coverImageId.slice(4)}`
          : null;
      const title = String(r.title ?? '');
      const rawSlug = String(r.slug ?? '');
      return {
        slug: cleanNewsletterSlug(rawSlug, title),
        rawSlug,
        title,
        body: String(r.body ?? ''),
        image,
        publishedAt: r.publishedAt ? String(r.publishedAt) : null,
        issueLabel,
      };
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/newsletters/${encodeURIComponent(slug)}?locale=${l}`, ['newsletters']).catch(() => null);
  const fallback = readAllScrapedNewsletters().find(
    (n) => n.slug === slug.toLowerCase() || n.rawSlug === slug.toLowerCase(),
  );
  const title = cms?.title ?? fallback?.title ?? getDict(l).nav.newsletters;
  return buildMetadata({ locale: l, title, path: `/newsletter/${slug}` });
}

export default async function NewsletterDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/newsletters/${encodeURIComponent(slug)}?locale=${locale}`, ['newsletters']).catch(() => null);
  const all = readAllScrapedNewsletters();
  const idx = all.findIndex(
    (n) => n.slug === slug.toLowerCase() || n.rawSlug === slug.toLowerCase(),
  );
  const fallback = idx >= 0 ? all[idx] : undefined;

  if (!cms && !fallback) notFound();

  const title = cms?.title ?? fallback!.title;
  const image = cms?.coverImage?.url ?? fallback?.image ?? null;
  const dateLabel = cms?.publishedAt
    ? fmtDate(cms.publishedAt, locale)
    : fallback?.publishedAt
      ? fmtDate(fallback.publishedAt, locale)
      : '';
  const issueLabel = cms?.issue?.label ?? fallback?.issueLabel ?? 'Newsletter';
  const body =
    typeof cms?.body === 'string' && textOf(cms.body).trim().length > 0
      ? cms.body
      : fallback?.body;

  const cmsList = await list('newsletters', locale, { limit: 500 }).catch(() => ({ data: [] }));
  const useCmsNav = cmsList.data.length > 0;
  const navList = useCmsNav
    ? cmsList.data.map((n) => ({ slug: n.slug, title: n.title }))
    : all.map((n) => ({ slug: n.slug, title: n.title }));
  const navIdx = navList.findIndex((n) => n.slug === slug.toLowerCase());
  const prev = useCmsNav ? (navIdx > 0 ? navList[navIdx - 1] : null) : idx > 0 ? all[idx - 1] : null;
  const next = useCmsNav
    ? navIdx >= 0 && navIdx < navList.length - 1
      ? navList[navIdx + 1]
      : null
    : idx >= 0 && idx < all.length - 1
      ? all[idx + 1]
      : null;

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">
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
                <dt className="font-medium text-muted">Issue</dt>
                <dd className="font-mono font-semibold text-brand-text">{issueLabel}</dd>
              </div>
            </dl>

            {body && (
              <div
                className="text-base leading-relaxed text-muted [&_a]:font-semibold [&_a]:text-brand-text [&_a]:underline [&_a]:underline-offset-2 [&_div]:mb-3 [&_h3]:mb-2.5 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-navy [&_img]:my-6 [&_img]:rounded-xl [&_p]:mb-4 [&_strong]:font-semibold [&_strong]:text-navy [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            )}

            <div className="mt-10 border-t border-line pt-6">
              <ShareLinks
                url={`${SITE_URL}${lp(locale, `/newsletter/${slug}`)}`}
                title={title}
                d={d}
              />
            </div>
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.newsletters}
              </h2>
              <nav aria-label="Recent newsletters" className="mt-3 space-y-1">
                {navList.slice(0, 6).map((n) => {
                  const active = n.slug === slug.toLowerCase();
                  return (
                    <Link
                      key={n.slug}
                      href={lp(locale, `/newsletter/${n.slug}`)}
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
                <p className="text-sm font-semibold text-navy">Subscribe</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Receive quarterly WACREN updates directly in your inbox.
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
          aria-label="Newsletter navigation"
          className="mt-16 flex items-center justify-between border-t border-line pt-8"
        >
          {prev ? (
            <Link
              href={lp(locale, `/newsletter/${prev.slug}`)}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="line-clamp-1 max-w-[14rem]">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href={lp(locale, '/newsletters')}
            aria-label="All newsletters"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" />
          </Link>

          {next ? (
            <Link
              href={lp(locale, `/newsletter/${next.slug}`)}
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
