import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { LatestVideos } from '@/components/aside';
import { NewsCard } from '@/components/cards';
import { Container, Empty, PageHero, Pager, YearTabs } from '@/components/ui';
import { listByYear } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, str, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.news, path: '/media-centre/news' });
}

export default async function NewsList({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const sp = await searchParams; const page = pageNum(sp.page); const q = str(sp.q); const tag = str(sp.tag);
  const yearParam = str(sp.year);
  const { result: r, year } = await listByYear('news', locale, yearParam, { page, limit: 12, q, tag }, !!(q || tag));
  const base = lp(locale, '/media-centre/news');
  return (
    <>
      <PageHero title={d.nav.news} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.news }]} />
      <Container className="py-10">
        <form action={base} method="get" role="search" className="mb-8 flex max-w-xl gap-2">
          <label className="relative flex-1"><span className="sr-only">{d.nav.search}</span>
            <input name="q" defaultValue={q} type="search" placeholder={d.common.searchPlaceholder} className="w-full rounded-lg border border-line py-2.5 pl-10 pr-3" />
            <Search aria-hidden className="absolute left-3 top-3 h-4.5 w-4.5 text-muted" /></label>
          <button className="rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark">{d.nav.search}</button>
        </form>
        {tag && <p className="mb-6 text-sm">{d.common.tags}: <strong>{tag}</strong> · <Link className="text-brand-text underline" href={base}>{d.common.all}</Link></p>}
        <YearTabs years={r.meta.years ?? []} active={year} allLabel={d.common.all} label={d.nav.news} hrefOf={(y) => withQuery(base, { q, tag, year: y })} />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            {r.data.length ? <div className="grid gap-6 sm:grid-cols-2">{r.data.map((n, i) => <NewsCard key={n.id} e={n} locale={locale} featured={i === 0 && page === 1 && !q && !tag} />)}</div> : <Empty>{d.common.noResults}</Empty>}
            <Pager page={r.meta.page} totalPages={r.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { q, tag, year: yearParam ?? year, page: p })} />
          </div>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start"><LatestVideos locale={locale} d={d} /></aside>
        </div>
      </Container>
    </>
  );
}
