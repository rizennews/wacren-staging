import type { Metadata } from 'next';
import { Grid, VideoCard } from '@/components/cards';
import { Container, Empty, PageHero, Pager } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { pageNum, withQuery, type SP } from '@/lib/params';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.videos, path: '/media-centre/videos' });
}

export default async function VideosList({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SP }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const page = pageNum((await searchParams).page);
  const r = await list('videos', locale, { page, limit: 12 });
  const base = lp(locale, '/media-centre/videos');
  return (
    <>
      <PageHero title={d.nav.videos} locale={locale} d={d} crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.videos }]} />
      <Container className="py-10">
        {r.data.length ? <Grid>{r.data.map((v) => <VideoCard key={v.id} e={v} locale={locale} />)}</Grid> : <Empty>{d.common.noResults}</Empty>}
        <Pager page={r.meta.page} totalPages={r.meta.totalPages} d={d} hrefOf={(p) => withQuery(base, { page: p })} />
      </Container>
    </>
  );
}
