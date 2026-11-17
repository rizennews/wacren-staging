import Link from 'next/link';
import { LatestNews, LatestVideos } from '@/components/aside';
import { Detail, PublishedOn, ShareLinks } from '@/components/Detail';
import { SITE_URL } from '@/lib/api';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';

export const generateMetadata = detailMetadata('news', true);

export default async function NewsDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('news', params);
  return (
    <Detail e={e} locale={locale} d={d} title={e.title} aside={<><LatestNews locale={locale} d={d} exclude={e.id} /><LatestVideos locale={locale} d={d} /></>}
      crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.news, href: lp(locale, '/media-centre/news') }, { label: e.title }]}
      meta={<><PublishedOn e={e} locale={locale} d={d} />{e.tags?.map((t) => <Link key={t.slug} href={`${lp(locale, '/media-centre/news')}?tag=${t.slug}`} className="rounded-full bg-sky px-2.5 py-0.5 text-xs font-medium text-navy hover:bg-brand hover:text-white">{t.name}</Link>)}</>}>
      <ShareLinks url={`${SITE_URL}${hrefFor('news', locale, e)}`} title={e.title} label={d.common.share} />
    </Detail>
  );
}
