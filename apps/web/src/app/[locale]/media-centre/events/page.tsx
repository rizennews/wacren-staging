import type { Metadata } from 'next';
import { EventCard } from '@/components/cards';
import { Chips, Container, Empty, PageHero, Pager } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, str, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.events, path: '/media-centre/events' });
}

export default async function EventsList({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const sp = await searchParams; const page = pageNum(sp.page); const when = str(sp.when);
  const r = await list('events', locale, { page, limit: 12, when: when === 'upcoming' || when === 'past' ? when : undefined });
  const base = lp(locale, '/media-centre/events');
  return (
    <>
      <PageHero title={d.nav.events} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.events }]} />
      <Container className="py-10">
        <Chips allLabel={d.common.all} allHref={base} active={when} hrefOf={(k) => withQuery(base, { when: k })} items={[{ key: 'upcoming', label: d.common.upcoming }, { key: 'past', label: d.common.past }]} />
        {r.data.length ? <div className="grid gap-5 md:grid-cols-2">{r.data.map((e) => <EventCard key={e.id} e={e} locale={locale} />)}</div> : <Empty>{d.common.noResults}</Empty>}
        <Pager page={r.meta.page} totalPages={r.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { when, page: p })} />
      </Container>
    </>
  );
}
