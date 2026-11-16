import Link from 'next/link';
import { Detail, PublishedOn, ShareLinks } from '@/components/Detail';
import { SITE_URL } from '@/lib/api';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';

export const generateMetadata = detailMetadata('newsletters', true);

export default async function NewsletterDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('newsletters', params);
  const q = e.issue?.month ? Math.floor((e.issue.month - 1) / 3) + 1 : null;
  return (
    <Detail e={e} locale={locale} d={d} title={e.title}
      crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.newsletters, href: lp(locale, '/newsletters') }, { label: e.title }]}
      meta={<><PublishedOn e={e} locale={locale} d={d} />{e.issue && q && <Link href={lp(locale, `/newsletters/issue/${e.issue.year}/${e.issue.year}-q${q}`)} className="rounded-full bg-sky px-2.5 py-0.5 text-xs font-medium text-navy hover:bg-brand hover:text-white">{e.issue.label}</Link>}</>}>
      <ShareLinks url={`${SITE_URL}${hrefFor('newsletters', locale, e)}`} title={e.title} label={d.common.share} />
    </Detail>
  );
}
