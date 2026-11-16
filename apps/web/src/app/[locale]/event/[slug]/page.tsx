import { Calendar, MapPin } from 'lucide-react';
import { LatestNews } from '@/components/aside';
import { Detail, ShareLinks } from '@/components/Detail';
import { ButtonLink } from '@/components/ui';
import { SITE_URL } from '@/lib/api';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { fmtDate, lp } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';

export const generateMetadata = detailMetadata('events', true);

export default async function EventDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('events', params);
  return (
    <Detail e={e} locale={locale} d={d} title={e.title} aside={<LatestNews locale={locale} d={d} />}
      crumbs={[{ label: d.nav.media, href: lp(locale, '/media-centre') }, { label: d.nav.events, href: lp(locale, '/media-centre/events') }, { label: e.title }]}
      meta={<>
        {e.startsAt && <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /><time dateTime={e.startsAt}>{fmtDate(e.startsAt, locale)}{e.endsAt ? ` – ${fmtDate(e.endsAt, locale)}` : ''}</time></span>}
        {e.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{e.location}</span>}
      </>}>
      {e.registrationUrl && <div className="mt-8"><ButtonLink href={e.registrationUrl}>{d.nav.events} →</ButtonLink></div>}
      <ShareLinks url={`${SITE_URL}${hrefFor('events', locale, e)}`} title={e.title} label={d.common.share} />
    </Detail>
  );
}
