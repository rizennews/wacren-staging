import { ExternalLink } from 'lucide-react';
import { Fact, InfoCard } from '@/components/aside';
import { Detail } from '@/components/Detail';
import { Cover } from '@/components/ui';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('members');

export default async function MemberDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('members', params);
  const partners = e.kind === 'PARTNER';
  return (
    <Detail e={e} locale={locale} d={d} title={e.name ?? e.title} cover={false}
      crumbs={[{ label: d.nav.community, href: lp(locale, '/community') }, { label: partners ? d.nav.partners : d.nav.members, href: lp(locale, partners ? '/community/partners' : '/community/members') }, { label: e.name ?? '' }]}
      aside={
        <InfoCard>
          {e.logo && <div className="mb-4 flex aspect-[3/2] items-center justify-center rounded-lg bg-white"><Cover media={e.logo} contain /></div>}
          <dl>
            <Fact label={d.common.category}>{d.members.kind[e.kind ?? 'MEMBER']}</Fact>
            {e.country && <Fact label={d.common.country}>{e.country}</Fact>}
            {e.websiteUrl && <Fact label={d.common.website}><a href={e.websiteUrl} data-link-preview target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-text underline">{new URL(e.websiteUrl).hostname}<ExternalLink className="h-3.5 w-3.5" /></a></Fact>}
          </dl>
        </InfoCard>
      } />
  );
}
