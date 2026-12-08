import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SearchField } from '@/components/SearchSuggest';
import { Container } from '@/components/ui';
import { search } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { str, type SP } from '@/lib/params';
import { hrefFor, SEARCH_TYPE_ROUTE } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

const TOP_TOPICS = ['AfricaConnect4', 'eduroam', 'LIBSENSE', 'Cybersecurity', 'NREN', 'Hosting', 'Governance', 'Careers'];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).search.results, path: '/search', noindex: true });
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const q = (str((await searchParams).q) ?? '').trim();
  const res = q.length >= 2 ? await search(q, locale).catch(() => ({ query: q, results: [] })) : null;
  const groups = new Map<string, NonNullable<typeof res>['results']>();
  for (const r of res?.results ?? []) groups.set(r.type, [...(groups.get(r.type) ?? []), r]);

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          {/* Main search & results column */}
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">{d.search.results}</h1>

            <div className="mt-6">
              <SearchField locale={locale} action={lp(locale, '/search')} variant="page" defaultValue={q} autoFocus={!q} label={d.nav.search} placeholder={d.common.searchPlaceholder} buttonLabel={d.nav.search} labels={{ empty: d.search.empty, resultsFor: d.search.for, types: d.search.types }} />
            </div>

            {q.length > 0 && q.length < 2 && <p className="mt-3 text-sm text-muted">{d.search.minChars}</p>}

            {/* Calm Anthropic-inspired empty / no-results state */}
            {(!res || !res.results.length) && (
              <div className="mt-8 py-6">
                <h2 className="text-lg font-semibold text-navy">{res ? d.search.empty : d.search.hint}</h2>
                {res && q && <p className="mt-1.5 text-sm text-muted">{d.search.for} “{q}”</p>}
              </div>
            )}

            {/* Grouped editorial results */}
            <div className="mt-8 space-y-10">
              {[...groups.entries()].map(([type, items]) => (
                <section key={type}>
                  <div className="mb-3 flex items-center gap-2.5 border-b border-line pb-2.5">
                    <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-text">{(d.search.types as Record<string, string>)[type] ?? type}</h2>
                    <span className="rounded-full bg-sky px-2 py-0.5 font-mono text-[11px] font-medium text-navy">{items.length}</span>
                  </div>
                  <ul className="divide-y divide-line">
                    {items.map((r) => {
                      const route = SEARCH_TYPE_ROUTE[r.type];
                      const href = route ? hrefFor(route, r.locale, r) : lp(locale, r.path ?? '/');
                      return (
                        <li key={href}>
                          <Link href={href} className="group flex items-center justify-between gap-4 py-3.5 text-base font-medium text-navy transition hover:text-brand-text">
                            <span className="min-w-0 truncate">{r.title}</span>
                            <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          {/* Right sidebar: Top searches (Anthropic-style topic pills) */}
          <aside className="lg:sticky lg:top-28 lg:border-l lg:border-line lg:pl-10">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">{d.search.quick}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {TOP_TOPICS.map((topic) => (
                <li key={topic}>
                  <Link href={`${lp(locale, '/search')}?q=${encodeURIComponent(topic)}`}
                    className="inline-flex items-center rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy transition hover:border-brand hover:bg-sky hover:text-brand-text dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10">
                    {topic}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Container>
    </section>
  );
}
