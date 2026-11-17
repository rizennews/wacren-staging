import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchField } from '@/components/SearchSuggest';
import { Container, Empty, PageHero } from '@/components/ui';
import { search } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { str, type SP } from '@/lib/params';
import { hrefFor, SEARCH_TYPE_ROUTE } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).search.results, path: '/search', noindex: true });
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const q = (str((await searchParams).q) ?? '').trim();
  const res = q.length >= 2 ? await search(q, locale) : null;
  const groups = new Map<string, NonNullable<typeof res>['results']>();
  for (const r of res?.results ?? []) groups.set(r.type, [...(groups.get(r.type) ?? []), r]);
  return (
    <>
      <PageHero title={d.search.results} locale={locale} d={d} crumbs={[{ label: d.nav.search }]} />
      <Container narrow className="py-10">
        <SearchField locale={locale} action={lp(locale, '/search')} variant="page" defaultValue={q} autoFocus={!q} label={d.nav.search} placeholder={d.common.searchPlaceholder} buttonLabel={d.nav.search} labels={{ empty: d.search.empty, resultsFor: d.search.for, types: d.search.types }} />
        {q.length > 0 && q.length < 2 && <p className="text-muted">{d.search.minChars}</p>}
        {res && !res.results.length && <Empty>{d.search.empty}</Empty>}
        {[...groups.entries()].map(([type, items]) => (
          <section key={type} className="mb-8">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-brand-text">{(d.search.types as Record<string, string>)[type] ?? type}</h2>
            <ul className="divide-y divide-line rounded-xl border border-line bg-white">
              {items.map((r, i) => <li key={i}><Link href={hrefFor(SEARCH_TYPE_ROUTE[type] ?? 'pages', locale, r)} className="block px-4 py-3 font-medium text-navy hover:bg-sky hover:text-brand-text">{r.title}</Link></li>)}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
