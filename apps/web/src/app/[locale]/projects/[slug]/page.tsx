import { Detail } from '@/components/Detail';
import { detailMetadata, loadDetail } from '@/lib/detail';
import { lp } from '@/lib/i18n';

export const generateMetadata = detailMetadata('projects');

export default async function Item({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { e, locale, d } = await loadDetail('projects', params);
  return (
    <Detail e={e} locale={locale} d={d} title={e.title} cover={false} hero={e.coverImage}
      crumbs={[{ label: d.nav.projects, href: lp(locale, '/projects') }, { label: e.title }]} />
  );
}
