import { Detail, PublishedOn } from '@/components/Detail';
import { ButtonLink } from '@/components/ui';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { fmtDate, lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('jobs', true);

export default async function JobDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('jobs', params);
  return (
    <Detail e={e} locale={locale} d={d} title={e.title}
      crumbs={[{ label: d.nav.about, href: lp(locale, '/about-us') }, { label: d.nav.careers, href: lp(locale, '/about-us/careers') }, { label: e.title }]}
      meta={<><PublishedOn e={e} locale={locale} d={d} />{e.closesAt && <span>{d.careers.closes} {fmtDate(e.closesAt, locale)}</span>}</>}>
      {e.applyUrl && <div className="mt-8"><ButtonLink href={e.applyUrl}>{d.careers.open} →</ButtonLink></div>}
    </Detail>
  );
}
