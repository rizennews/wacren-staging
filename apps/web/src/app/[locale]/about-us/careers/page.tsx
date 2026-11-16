import type { Metadata } from 'next';
import { JobRow } from '@/components/cards';
import { Container, Empty, PageHero, Pager } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.careers, path: '/about-us/careers' });
}

export default async function Careers({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const page = pageNum((await searchParams).page);
  const [open, all] = await Promise.all([list('jobs', locale, { open: 'true', limit: 50 }), list('jobs', locale, { page, limit: 15 })]);
  const openIds = new Set(open.data.map((j) => j.id));
  const past = all.data.filter((j) => !openIds.has(j.id));
  const base = lp(locale, '/about-us/careers');
  return (
    <>
      <PageHero title={d.nav.careers} locale={locale} d={d} crumbs={[{ label: d.nav.about, href: lp(locale, '/about-us') }, { label: d.nav.careers }]} />
      <Container className="py-10">
        <h2 className="mb-5 text-2xl font-bold text-navy">{d.careers.open}</h2>
        {open.data.length ? <ul className="space-y-3">{open.data.map((j) => <JobRow key={j.id} e={j} locale={locale} d={d} />)}</ul> : <Empty>{d.careers.none}</Empty>}
        {past.length > 0 && (<>
          <h2 className="mb-5 mt-14 text-2xl font-bold text-navy">{d.careers.closed}</h2>
          <ul className="space-y-3">{past.map((j) => <JobRow key={j.id} e={j} locale={locale} d={d} />)}</ul>
          <Pager page={all.meta.page} totalPages={all.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { page: p })} />
        </>)}
      </Container>
    </>
  );
}
