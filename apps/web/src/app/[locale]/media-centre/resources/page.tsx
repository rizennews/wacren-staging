import type { Metadata } from 'next';
import { ResourceRow } from '@/components/cards';
import { Chips, Container, Empty, PageHero, Pager } from '@/components/ui';
import { apiGet, list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, str, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.resources, path: '/media-centre/resources' });
}

export default async function ResourcesList({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const sp = await searchParams; const page = pageNum(sp.page); const category = str(sp.category);
  const [r, cats] = await Promise.all([
    list('resources', locale, { page, limit: 20, category }),
    apiGet<{ data: { slug: string; names: Record<string, string> }[] }>('/resource-categories?limit=100', ['resource-categories']),
  ]);
  const base = lp(locale, '/media-centre/resources');
  return (
    <>
      <PageHero title={d.nav.resources} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.resources }]} />
      <Container className="py-10">
        <Chips allLabel={d.common.all} allHref={base} active={category} hrefOf={(k) => withQuery(base, { category: k })}
          items={(cats?.data ?? []).map((c) => ({ key: c.slug, label: c.names[locale] || c.names.en || c.slug }))} />
        {r.data.length ? <ul className="space-y-3">{r.data.map((e) => <ResourceRow key={e.id} e={e} locale={locale} d={d} />)}</ul> : <Empty>{d.common.noResults}</Empty>}
        <Pager page={r.meta.page} totalPages={r.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { category, page: p })} />
      </Container>
    </>
  );
}
