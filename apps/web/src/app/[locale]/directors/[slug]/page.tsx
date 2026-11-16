import { Detail } from '@/components/Detail';
import { Cover } from '@/components/ui';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('directors');

export default async function PersonDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('directors', params);
  const kind: string = 'directors';
  const isTeam = kind === 'team';
  const past = isTeam && e.group === 'GOVERNANCE';
  return (
    <Detail e={e} locale={locale} d={d} title={e.name ?? e.title} cover={false}
      crumbs={[{ label: isTeam && !past ? d.nav.secretariat : d.nav.governance, href: lp(locale, isTeam && !past ? '/about-us/secretariat' : '/governance') }, { label: e.name ?? '' }]}
      aside={e.photo ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="aspect-square bg-sky"><Cover media={e.photo} className="object-top" /></div>
          <div className="p-4"><p className="font-semibold text-navy">{e.name}</p>{e.position && <p className="text-sm text-muted">{e.position}</p>}</div>
        </div>
      ) : undefined}>
      {!e.photo && e.position && <p className="mb-4 text-lg font-medium text-brand-text">{e.position}</p>}
    </Detail>
  );
}
