import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Grid, NewsCard } from '@/components/cards';
import { Container, Empty, PageHero, Pager } from '@/components/ui';
import { apiGet, list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

type P = { params: Promise<{ locale: string; slug: string[] }>; searchParams: SP };

async function resolve(slug: string[]) {
  const year = Number(slug[0]);
  if (!Number.isInteger(year) || slug.length > 2) return null;
  const q = slug[1] ? /^(\d{4})-q([1-4])$/.exec(slug[1]) : null;
  if (slug[1] && (!q || Number(q[1]) !== year)) return null;
  const issues = await apiGet<{ data: { id: string; year: number; month: number | null; label: string }[] }>(`/newsletter-issues?year=${year}&limit=50`, ['newsletter-issues']);
  if (q) {
    const issue = issues?.data.find((i) => i.month === (Number(q[2]) - 1) * 3 + 1);
    return issue ? { year, label: issue.label, issueId: issue.id } : null;
  }
  return { year, label: String(year), issueId: undefined };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  const r = await resolve(slug);
  return r ? buildMetadata({ locale: l, title: `${getDict(l).nav.newsletters} ${r.label}`, path: `/newsletters/issue/${slug.join('/')}` }) : {};
}

export default async function IssuePage({ params, searchParams }: P) {
  const { locale: raw, slug } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const r = await resolve(slug);
  if (!r) notFound();
  const page = pageNum((await searchParams).page);
  const items = await list('newsletters', locale, { page, limit: 12, ...(r.issueId ? { issue: r.issueId } : { year: r.year }) });
  const base = lp(locale, `/newsletters/issue/${slug.join('/')}`);
  return (
    <>
      <PageHero title={`${d.nav.newsletters} · ${r.label}`} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.newsletters, href: lp(locale, '/newsletters') }, { label: r.label }]} />
      <Container className="py-10">
        {items.data.length ? <Grid>{items.data.map((n) => <NewsCard key={n.id} e={n} locale={locale} resource="newsletters" />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
        <Pager page={items.meta.page} totalPages={items.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { page: p })} />
      </Container>
    </>
  );
}
