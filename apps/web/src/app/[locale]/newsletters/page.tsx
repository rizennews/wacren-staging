import type { Metadata } from 'next';
import Link from 'next/link';
import { Grid, NewsCard } from '@/components/cards';
import { Container, Empty, PageHero, Pager } from '@/components/ui';
import { apiGet, list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.newsletters, path: '/newsletters' });
}

type Issue = { id: string; year: number; month: number | null; label: string };

export default async function Newsletters({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const page = pageNum((await searchParams).page);
  const [issues, r] = await Promise.all([
    apiGet<{ data: Issue[] }>('/newsletter-issues?limit=200', ['newsletter-issues']),
    list('newsletters', locale, { page, limit: 12 }),
  ]);
  const byYear = new Map<number, Issue[]>();
  for (const i of issues?.data ?? []) byYear.set(i.year, [...(byYear.get(i.year) ?? []), i]);
  const base = lp(locale, '/newsletters');
  return (
    <>
      <PageHero title={d.nav.newsletters} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.newsletters }]} />
      <Container className="py-10">
        {byYear.size > 0 && (
          <section aria-label={d.newsletters.issues} className="mb-12 rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-xl font-bold text-navy">{d.newsletters.issues}</h2>
            <dl className="space-y-3">
              {[...byYear.entries()].sort((a, b) => b[0] - a[0]).map(([year, qs]) => (
                <div key={year} className="flex flex-wrap items-center gap-2">
                  <dt><Link href={lp(locale, `/newsletters/issue/${year}`)} className="mr-2 text-lg font-bold text-brand-text hover:underline">{year}</Link></dt>
                  {qs.sort((a, b) => (a.month ?? 0) - (b.month ?? 0)).map((i) => (
                    <dd key={i.id}><Link href={lp(locale, `/newsletters/issue/${year}/${year}-q${Math.floor(((i.month ?? 1) - 1) / 3) + 1}`)} className="rounded-full border border-line px-3 py-1 text-sm font-medium hover:border-brand hover:text-brand-text">Q{Math.floor(((i.month ?? 1) - 1) / 3) + 1}</Link></dd>
                  ))}
                </div>
              ))}
            </dl>
          </section>
        )}
        {r.data.length ? <Grid>{r.data.map((n) => <NewsCard key={n.id} e={n} locale={locale} resource="newsletters" />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
        <Pager page={r.meta.page} totalPages={r.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { page: p })} />
      </Container>
    </>
  );
}
