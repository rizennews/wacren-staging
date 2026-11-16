import { Detail, PublishedOn } from '@/components/Detail';
import { ButtonLink } from '@/components/ui';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';
import { embedUrl } from '@/lib/routes';

export const generateMetadata = detailMetadata('videos');

export default async function VideoDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('videos', params);
  const embed = embedUrl(e.videoUrl);
  return (
    <Detail e={{ ...e, body: e.description ? `<p>${e.description}</p>` : '' }} locale={locale} d={d} title={e.title} cover={false}
      crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.videos, href: lp(locale, '/media-centre/videos') }, { label: e.title }]}
      meta={<PublishedOn e={e} locale={locale} d={d} />}>
      <div className="mt-6">
        {embed ? <div className="aspect-video overflow-hidden rounded-xl bg-navy"><iframe src={embed} title={e.title} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" /></div>
          : e.videoUrl && e.videoUrl !== 'about:blank' ? <ButtonLink href={e.videoUrl}>{e.title} →</ButtonLink> : null}
      </div>
    </Detail>
  );
}
