import { Detail } from '@/components/Detail';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('programmes');

export default async function Item({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('programmes', params);
  return (
    <Detail e={e} locale={locale} d={d} title={e.title} cover={false} hero={e.coverImage}
      crumbs={[{ label: d.nav.programmes, href: lp(locale, '/programmes') }, { label: e.title }]} />
  );
}
