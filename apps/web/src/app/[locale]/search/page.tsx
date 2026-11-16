import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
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
        <form action={lp(locale, '/search')} method="get" role="search" className="mb-10 flex gap-2">
          <label className="relative flex-1"><span className="sr-only">{d.nav.search}</span>
            <input name="q" defaultValue={q} type="search" autoFocus={!q} placeholder={d.common.searchPlaceholder} className="w-full rounded-lg border border-line py-3 pl-11 pr-3 text-lg" />
            <Search aria-hidden className="absolute left-3.5 top-4 h-5 w-5 text-muted" /></label>
          <button className="rounded-lg bg-brand px-6 font-semibold text-white hover:bg-brand-dark">{d.nav.search}</button>
        </form>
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
